<script lang="ts">
  // Counterpart of P:pages/ObservabilityPage.tsx: a date range and the usage summary it loads.
  import type { Snippet } from "svelte";
  import { locale } from "../../../shared/i18n/locale.svelte";
  import SkeletonPage from "../../../shared/ui/SkeletonPage.svelte";
  import { createObservability } from "../application/observability.svelte";
  import "../../../shared/ui/styles/admin.css";

  let { children }: { children?: Snippet } = $props();

  const page = createObservability();
  const t = locale.t;
  const ui = locale.ui;
  const lc = $derived(locale.lang === "id" ? "id-ID" : "en-US");
  const fmt = (value: number, options?: Intl.NumberFormatOptions) => value.toLocaleString(lc, options);
  const whole = { minimumFractionDigits: 0, maximumFractionDigits: 0 };
</script>

<section class="admin-page">
  <h1>{t("observability.title")}</h1>
  <p class="admin-page-sub">{t("observability.subtitle")}</p>
  {#if page.error}<div class="admin-error" role="alert">{locale.feedback(page.error)}</div>{/if}

  <div class="admin-inline-form">
    <label>
      {t("observability.from")}
      <input type="datetime-local" bind:value={page.from} />
    </label>
    <label>
      {t("observability.to")}
      <input type="datetime-local" bind:value={page.to} />
    </label>
    <button class="admin-button" onclick={() => page.load()} disabled={page.loading}>
      {page.loading ? t("common.loading") : t("observability.load")}
    </button>
  </div>

  {#if page.summary?.available === false}<p class="admin-page-sub">{ui("Usage statistics will appear here once requests are logged.")}</p>{/if}
  {#if page.loading && !page.summary}<SkeletonPage kind="cards" />{/if}
  {#if page.summary}
    {@const s = page.summary}
    <div class="admin-summary-grid">
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Requests")}</div>
        <div class="admin-summary-card-value">{fmt(s.request_volume)}</div>
      </div>
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Input tokens")}</div>
        <div class="admin-summary-card-value">{fmt(s.token_usage.input)}</div>
      </div>
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Output tokens")}</div>
        <div class="admin-summary-card-value">{fmt(s.token_usage.output)}</div>
      </div>
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Cost (USD)")}</div>
        <div class="admin-summary-card-value">{fmt(s.cost_usd, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      </div>
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Latency p50 / p95 / p99 (ms)")}</div>
        <div class="admin-summary-card-value">
          {fmt(s.latency_ms.p50, whole)} / {fmt(s.latency_ms.p95, whole)} / {fmt(s.latency_ms.p99, whole)}
        </div>
      </div>
      <div class="admin-summary-card">
        <div class="admin-summary-card-label">{ui("Throughput (tokens/s)")}</div>
        <div class="admin-summary-card-value">{fmt(s.throughput_tokens_per_second, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</div>
      </div>
    </div>
  {/if}
</section>
{@render children?.()}
