// Sidebar state of P:layout/AppLayout.tsx: which submenus are open and whether the sidebar is
// collapsed, kept in the prototype's storage keys. Blocked storage only loses persistence.
import { readStorage, writeStorage } from "../../../shared/data/storage";
import { defaultExpanded } from "../navigation";

const EXPANDED_KEY = "ai_gateway_sidebar_expanded";
const COLLAPSED_KEY = "ai_gateway_sidebar_collapsed";

function loadExpanded(): Record<string, boolean> {
  try {
    const raw = readStorage("local", EXPANDED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    // Only a plain object is a usable map ("null", arrays and numbers are dropped).
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function createSidebar() {
  let expanded = $state<Record<string, boolean>>(loadExpanded());
  let collapsed = $state(readStorage("local", COLLAPSED_KEY) === "1");

  function setExpanded(next: Record<string, boolean>): void {
    expanded = next;
    writeStorage("local", EXPANDED_KEY, JSON.stringify(next));
  }

  function setCollapsed(value: boolean): void {
    collapsed = value;
    writeStorage("local", COLLAPSED_KEY, value ? "1" : "0");
  }

  function isExpanded(slug: string, pathname: string): boolean {
    if (slug in expanded) return expanded[slug];
    return defaultExpanded(slug, pathname);
  }

  // A collapsed sidebar opens on the section instead of toggling it (toggleExpanded).
  function toggle(slug: string, pathname: string): void {
    if (collapsed) {
      setCollapsed(false);
      setExpanded({ ...expanded, [slug]: true });
      return;
    }
    setExpanded({ ...expanded, [slug]: !isExpanded(slug, pathname) });
  }

  return {
    get collapsed() { return collapsed; },
    isExpanded,
    toggle,
    setCollapsed,
  };
}

export const sidebar = createSidebar();
