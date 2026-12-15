<script lang="ts">
  // Counterpart of P:pages/HomePage.tsx: usage of the period, latency and the inventory shortcuts.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import { p } from "../../../shared/routing/router";
  import Icon from "../../../shared/ui/Icon.svelte";
  import type { IconName } from "../../../shared/ui/icons";
  import { createHome } from "../application/home.svelte";
  import { formatNumber, PERIODS, type InventoryKey } from "../domain/home";
  import "../../../shared/ui/styles/admin.css";
  import "../../../shared/ui/styles/HomePage.css";

  let { children }: { children?: Snippet } = $props();

  const home = createHome();
  const t = locale.t;
  const lc = $derived(locale.lang === "id" ? "id-ID" : "en-US");
  const summary = $derived(home.summary);
  const summaryError = $derived(home.summaryError);
  const loading = $derived(home.loading);
  const totalTokens = $derived((summary?.token_usage.input ?? 0) + (summary?.token_usage.output ?? 0));
  const inputShare = $derived(summary && totalTokens > 0 ? (summary.token_usage.input / totalTokens) * 100 : 0);
  const currency = $derived(new Intl.NumberFormat(lc, { style: "currency", currency: "USD", maximumFractionDigits: 2 }));
  const fmt = (value: number, digits = 0) => formatNumber(value, lc, digits);

  const metrics = $derived.by(() => {
    const s = summary;
    const unavailable = t("home.metrics.unavailable");
    const failed = s ? `${fmt(s.error_count)} ${t("home.metrics.failedRequests")}` : t("home.metrics.periodTotal");
    const list: { key: string; label: string; value: string; note: string; icon: IconName; tone: string }[] = [
      { key: "requests", label: t("home.metrics.requests"), value: s ? fmt(s.request_volume) : summaryError ? unavailable : "0", note: failed, icon: "activity", tone: "green" },
      { key: "cost", label: t("home.metrics.cost"), value: s ? currency.format(s.cost_usd) : summaryError ? unavailable : currency.format(0), note: t("home.metrics.providerCost"), icon: "layers", tone: "lime" },
      {
        key: "tokens", label: t("home.metrics.tokens"), value: s ? fmt(totalTokens) : summaryError ? unavailable : "0",
        note: s ? `${t("home.metrics.input")} ${fmt(s.token_usage.input)} · ${t("home.metrics.output")} ${fmt(s.token_usage.output)}` : t("home.metrics.periodTotal"),
        icon: "network", tone: "teal",
      },
      { key: "errors", label: t("home.metrics.errorRate"), value: s ? `${fmt(s.error_rate_percent, 2)}%` : summaryError ? unavailable : "0%", note: failed, icon: "shieldCheck", tone: s?.error_rate_percent ? "amber" : "green" },
    ];
    return list;
  });

  const inventoryCards = $derived.by(() => {
    const list: { key: InventoryKey; label: string; path: string; icon: IconName; noun: string }[] = [
      { key: "providers", label: t("home.inventory.providers"), path: p("/models/providers"), icon: "layers", noun: t("home.inventory.active") },
      { key: "models", label: t("home.inventory.models"), path: p("/models/catalog"), icon: "sparkles", noun: t("home.inventory.active") },
      { key: "budgets", label: t("home.inventory.budgets"), path: p("/models/budgets-limits"), icon: "activity", noun: t("home.inventory.configured") },
    ];
    return list;
  });
</script>

{#snippet detail(value: string | null, unit?: string)}
  {#if value !== null}{value}{#if unit}<small> {unit}</small>{/if}{:else if loading}<span class="overview-skeleton overview-skeleton-small"></span>{:else}{t("home.metrics.unavailable")}{/if}
{/snippet}

<section class="admin-page home-page">
  <header class="overview-heading">
    <div>
      <span class="overview-eyebrow">{t("home.overview.eyebrow")}</span>
      <h1>{t("home.overview.title")}</h1>
      <p>{t("home.overview.subtitle")}</p>
    </div>
    <div class="overview-period-wrap">
      <div class="overview-period" role="group" aria-label={t("home.period.label")}>
        {#each PERIODS as item (item.key)}
          <button type="button" class={home.period === item.key ? "active" : ""} aria-pressed={home.period === item.key} onclick={() => home.changePeriod(item.key)}>
            {t(item.translation)}
          </button>
        {/each}
      </div>
      <button type="button" class="overview-refresh" onclick={() => home.refresh()} disabled={loading}>
        <Icon name="activity" size={16} />{loading ? t("common.loading") : t("home.metrics.refresh")}
      </button>
    </div>
  </header>

  <section class="overview-section" aria-labelledby="overview-usage-title">
    <div class="overview-section-heading">
      <div>
        <h2 id="overview-usage-title">{t("home.metrics.usageTitle")}</h2>
        <p>{t("home.metrics.usageSubtitle")}</p>
      </div>
      {#if home.updatedAt}<span class="overview-updated">{t("home.metrics.updated")} {home.updatedAt.toLocaleTimeString(lc, { hour: "2-digit", minute: "2-digit" })}</span>{/if}
    </div>

    {#if summary?.available === false}<p class="admin-page-sub">{locale.ui("Usage statistics will appear here once requests are logged.")}</p>{/if}
    {#if summaryError}
      <div class="overview-error" role="alert">
        <Icon name="activity" size={18} />
        <span>{locale.feedback(summaryError)}</span>
        <a href={p("/observability" as Parameters<typeof p>[0])}>{t("home.metrics.openObservability")}</a>
      </div>
    {/if}

    <div class="overview-kpi-grid" aria-busy={loading}>
      {#each metrics as metric (metric.key)}
        <article class={`overview-kpi-card tone-${metric.tone}`}>
          <div class="overview-kpi-top">
            <span class="overview-kpi-label">{metric.label}</span>
            <span class="overview-kpi-icon"><Icon name={metric.icon} size={18} /></span>
          </div>
          {#if loading && !summary}<span class="overview-skeleton overview-skeleton-value"></span>{:else}<strong class="overview-kpi-value">{metric.value}</strong>{/if}
          <span class="overview-kpi-note">{summaryError ? t("home.metrics.unavailable") : metric.note}</span>
        </article>
      {/each}
    </div>
  </section>

  <div class="overview-detail-grid">
    <section class="overview-panel overview-token-panel" aria-labelledby="overview-token-title">
      <div class="overview-panel-heading">
        <div>
          <span class="overview-panel-eyebrow">{t("home.metrics.breakdown")}</span>
          <h2 id="overview-token-title">{t("home.metrics.tokenMix")}</h2>
        </div>
        <span class="overview-panel-icon"><Icon name="network" size={18} /></span>
      </div>
      <div class="overview-token-total">
        {#if summary}{fmt(totalTokens)}<span>{t("home.metrics.tokensUnit")}</span>{:else if loading}<span class="overview-skeleton overview-skeleton-total"></span>{:else}{t("home.metrics.unavailable")}{/if}
      </div>
      <div class={`overview-token-bar${summary ? "" : " unavailable"}`} role="img" aria-label={summary ? `${t("home.metrics.input")} ${fmt(summary.token_usage.input)}, ${t("home.metrics.output")} ${fmt(summary.token_usage.output)}` : t("home.metrics.unavailable")}>
        {#if summary}
          <span class="overview-token-input" style:width={`${inputShare}%`}></span>
          <span class="overview-token-output" style:width={`${100 - inputShare}%`}></span>
        {/if}
      </div>
      <div class="overview-token-legend">
        <div><span class="overview-legend-dot input"></span><span>{t("home.metrics.input")}</span><strong>{@render detail(summary ? fmt(summary.token_usage.input) : null)}</strong></div>
        <div><span class="overview-legend-dot output"></span><span>{t("home.metrics.output")}</span><strong>{@render detail(summary ? fmt(summary.token_usage.output) : null)}</strong></div>
      </div>
    </section>

    <section class="overview-panel overview-performance-panel" aria-labelledby="overview-performance-title">
      <div class="overview-panel-heading">
        <div>
          <span class="overview-panel-eyebrow">{t("home.metrics.responseTime")}</span>
          <h2 id="overview-performance-title">{t("home.metrics.latency")}</h2>
        </div>
        <span class="overview-panel-icon"><Icon name="activity" size={18} /></span>
      </div>
      <div class="overview-latency-grid">
        {#each ["p50", "p95", "p99"] as const as percentile (percentile)}
          <div class={`overview-latency-item ${percentile === "p95" ? "featured" : ""}`}>
            <span>{percentile.toUpperCase()}</span>
            <strong>{@render detail(summary ? fmt(summary.latency_ms[percentile]) : null, "ms")}</strong>
          </div>
        {/each}
      </div>
      <div class="overview-throughput">
        <span>{t("home.metrics.avgThroughput")}</span>
        <strong>{@render detail(summary ? fmt(summary.throughput_tokens_per_second, 2) : null, t("home.metrics.tokensPerSecond"))}</strong>
      </div>
    </section>
  </div>

  <section class="overview-section overview-inventory-section" aria-labelledby="overview-inventory-title">
    <div class="overview-section-heading">
      <div>
        <h2 id="overview-inventory-title">{t("home.inventory.title")}</h2>
        <p>{t("home.inventory.subtitle")}</p>
      </div>
    </div>
    <div class="overview-inventory-grid">
      {#each inventoryCards as card (card.key)}
        {@const value = home.inventory[card.key]}
        <a href={card.path} class="overview-inventory-card">
          <span class="overview-inventory-icon"><Icon name={card.icon} size={17} /></span>
          <span class="overview-inventory-copy">
            <span class="overview-inventory-label">{card.label}</span>
            {#if value}
              <strong>{fmt(value.active)}{#if card.key !== "budgets"}<span> / {fmt(value.total)}</span>{/if}</strong>
            {:else if loading}
              <strong><span class="overview-skeleton overview-skeleton-small"></span></strong>
            {:else}
              <strong class="overview-inventory-unavailable">{t("home.metrics.unavailable")}</strong>
            {/if}
            <small>{card.noun}</small>
          </span>
          <Icon name="arrowUpRight" size={14} className="overview-inventory-arrow" />
        </a>
      {/each}
    </div>
    <p class="overview-inventory-legend">{t("home.inventory.countLegend")}</p>
  </section>
</section>
{@render children?.()}
