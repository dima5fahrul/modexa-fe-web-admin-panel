<script lang="ts">
  // Admin shell, the admin branch of P:layout/AppLayout.tsx: sidebar (menu with submenus, user
  // dashboard link, log out), topbar (breadcrumb, language, theme), page area and footer.
  import type { Snippet } from "svelte";
  import modexaLogoDark from "../../../assets/modexa-ai-logo-dark.svg";
  import modexaLogoLight from "../../../assets/modexa-ai-logo.svg";
  import modexaMark from "../../../assets/modexa-ai-mark.svg";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { route } from "../../../shared/routing/router";
  import { theme } from "../../../shared/theme/theme.svelte";
  import Icon from "../../../shared/ui/Icon.svelte";
  import { createMeConfig } from "../../../shared/application/meConfig.svelte";
  import { reloadWhenSessionChangesElsewhere, signOut, userDashboardUrl } from "../application/shell.svelte";
  import { sidebar } from "../application/sidebar.svelte";
  import { adminNav, pageNameFor } from "../navigation";
  import { trapMenuFocus } from "./menuFocus";
  import NavLink from "./NavLink.svelte";
  import "./AppLayout.css";

  let { children }: { children: Snippet } = $props();

  const { t, ui } = locale;
  let menuOpen = $state(false);
  let sidebarEl = $state<HTMLElement>();
  let menuButton = $state<HTMLButtonElement>();
  let mainContent = $state<HTMLElement>();

  const config = createMeConfig();
  const nav = $derived(adminNav(config.data?.smart_routing_module ?? false));
  const pageName = $derived.by(() => {
    const name = pageNameFor(route.pathname);
    return "key" in name ? t(name.key) : ui(name.label);
  });
  const portalUrl = userDashboardUrl();
  const collapsed = $derived(sidebar.collapsed);
  const year = new Date().getFullYear();

  $effect(() => reloadWhenSessionChangesElsewhere());

  // Every navigation closes the mobile menu and moves focus to the page.
  $effect(() => {
    void route.pathname;
    menuOpen = false;
    mainContent?.focus({ preventScroll: true });
  });

  $effect(() => {
    if (!menuOpen || !sidebarEl) return;
    return trapMenuFocus(sidebarEl, () => (menuOpen = false), () => menuButton?.focus());
  });

  const closeMenu = () => (menuOpen = false);
  const linkClass = ({ isActive }: { isActive: boolean }) => `app-nav-link${isActive ? " active" : ""}`;
</script>

<div class="app-layout{collapsed ? ' sidebar-is-collapsed' : ''}">
  <a class="app-skip-link" href="#main-content">{t("a11y.skip")}</a>
  {#if menuOpen}
    <button type="button" class="app-sidebar-backdrop" aria-label={t("nav.menu.close")} onclick={closeMenu}></button>
  {/if}

  <aside bind:this={sidebarEl} id="app-sidebar" class="app-sidebar{collapsed ? ' collapsed' : ''}{menuOpen ? ' open' : ''}">
    <div class="app-brand">
      <img class="app-brand-logo" src={theme.value === "dark" ? modexaLogoDark : modexaLogoLight} alt="Modexa AI" width={292} height={56} decoding="async" fetchpriority="high" />
      <img class="app-brand-mark" src={modexaMark} alt="" aria-hidden="true" width={48} height={48} loading="lazy" decoding="async" />
      <button
        type="button"
        class="app-brand-collapse"
        onclick={() => sidebar.setCollapsed(!collapsed)}
        aria-label={t(collapsed ? "nav.sidebar.expand" : "nav.sidebar.collapse")}
        aria-expanded={!collapsed}
        title={t(collapsed ? "nav.sidebar.expand" : "nav.sidebar.collapse")}
      >
        <Icon name={collapsed ? "expand" : "collapse"} size={17} />
      </button>
      <button type="button" class="app-sidebar-close" onclick={closeMenu} aria-label={t("nav.menu.close")}>
        <Icon name="close" size={19} />
      </button>
    </div>

    <nav class="app-nav" aria-label={t("nav.primary")}>
      {#each nav as group (group.title)}
        <section class="app-nav-section">
          <h2 class="app-nav-heading">{t(group.title)}</h2>
          {#each group.items as item (item.slug)}
            {@const title = item.title === "home" ? t("nav.overview") : ui(item.title)}
            {#if !item.sublinks}
              <NavLink to={item.to} end={item.slug === "home"} title={collapsed ? title : undefined} onclick={closeMenu} class={linkClass}>
                <Icon name={item.icon} />
                <span class="app-nav-label">{title}</span>
              </NavLink>
            {:else}
              {@const open = sidebar.isExpanded(item.slug, route.pathname)}
              {@const sectionActive = route.pathname.startsWith(`/${item.slug}/`)}
              <div class="app-nav-parent">
                <button
                  type="button"
                  title={collapsed ? title : undefined}
                  class="app-nav-link app-nav-toggle{sectionActive ? ' active' : ''}"
                  onclick={() => sidebar.toggle(item.slug, route.pathname)}
                  aria-expanded={open}
                  aria-controls="submenu-{item.slug}"
                >
                  <Icon name={item.icon} />
                  <span class="app-nav-label">{title}</span>
                  <Icon name="chevron" size={15} className={open ? "app-nav-chevron open" : "app-nav-chevron"} />
                </button>
                {#if open}
                  <div class="app-nav-submenu" id="submenu-{item.slug}">
                    {#each item.sublinks as sub (sub.to)}
                      <NavLink to={sub.to} onclick={closeMenu} class={({ isActive }) => `app-nav-sublink${isActive ? " active" : ""}`}>
                        <span class="app-nav-subdot" aria-hidden="true"></span>
                        {ui(sub.label)}
                      </NavLink>
                    {/each}
                  </div>
                {/if}
              </div>
            {/if}
          {/each}
        </section>
      {/each}
    </nav>

    <div class="app-sidebar-footer">
      {#if portalUrl}
        <a href={portalUrl} class="app-collapse-toggle" title={collapsed ? ui("Open user dashboard (preview)") : undefined}>
          <Icon name="home" size={17} />
          <span class="app-nav-label">{ui("Open user dashboard (preview)")}</span>
        </a>
      {/if}
      <button class="app-logout-button" title={collapsed ? t("nav.logout") : undefined} onclick={signOut}>
        <Icon name="logout" size={17} />
        <span class="app-nav-label">{t("nav.logout")}</span>
      </button>
    </div>
  </aside>

  <div class="app-main">
    <header class="app-topbar">
      <div class="app-topbar-leading">
        <button
          type="button"
          bind:this={menuButton}
          class="app-menu-toggle"
          onclick={() => (menuOpen = true)}
          aria-label={t("nav.menu.open")}
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
        >
          <Icon name="menu" size={19} />
        </button>
        <nav class="app-breadcrumb" aria-label={t("nav.breadcrumb")}>
          <span>{t("nav.workspace")}</span>
          <Icon name="chevronRight" size={14} />
          <strong>{pageName}</strong>
        </nav>
      </div>
      <div class="app-topbar-actions">
        <div class="app-lang-toggle" role="group" aria-label={t("nav.language")}>
          <button type="button" class={locale.lang === "id" ? "app-lang-option active" : "app-lang-option"} aria-pressed={locale.lang === "id"} onclick={() => locale.setLang("id")}>ID</button>
          <button type="button" class={locale.lang === "en" ? "app-lang-option active" : "app-lang-option"} aria-pressed={locale.lang === "en"} onclick={() => locale.setLang("en")}>EN</button>
        </div>
        <button
          type="button"
          class="app-theme-toggle"
          onclick={() => theme.set(theme.value === "dark" ? "light" : "dark")}
          aria-label={t(theme.value === "dark" ? "nav.theme.light" : "nav.theme.dark")}
          title={theme.value === "dark" ? t("nav.theme.light") : t("nav.theme.dark")}
        >
          <Icon name={theme.value === "dark" ? "sun" : "moon"} size={18} />
        </button>
      </div>
    </header>
    <main bind:this={mainContent} id="main-content" class="app-content" tabindex="-1">
      {@render children()}
    </main>
    <footer class="app-footer">
      <span>© {year} Modexa AI. {ui("A Linkit product.")}</span>
      <nav class="app-footer-links" aria-label={ui("Footer")}>
        <NavLink to="/observability">{ui("Observability")}</NavLink>
        <NavLink to="/settings">{ui("Settings")}</NavLink>
      </nav>
    </footer>
  </div>
</div>
