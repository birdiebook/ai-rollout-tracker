<!-- Start page /next/ (W5): one answer first, the rest folded (docs/beslutslogg.md 2026-12-29). The hero says which
     branches change pace; the chain, the three questions, the state stripes and the method notes open on demand. Components and the
     view model live in $lib/start/; data comes only through the typed loaders (+page.server.ts). -->
<script lang="ts">
  import { resolve } from '$app/paths';
  import { dataUrl, dateLabel, fmt, periodLabel, setChartData } from '$lib/design';
  import Calibration from '$lib/start/Calibration.svelte';
  import CalendarChart from '$lib/start/CalendarChart.svelte';
  import Chain from '$lib/start/Chain.svelte';
  import Changed from '$lib/start/Changed.svelte';
  import Fold from '$lib/start/Fold.svelte';
  import ForecastDots from '$lib/start/ForecastDots.svelte';
  import Hero from '$lib/start/Hero.svelte';
  import NowDots from '$lib/start/NowDots.svelte';
  import RecordNotes from '$lib/start/RecordNotes.svelte';
  import StateStripes from '$lib/start/StateStripes.svelte';
  import { moveCounts, upcoming } from '$lib/start/model';

  let { data } = $props();
  setChartData(() => dataUrl('overview.json'));
  const s = $derived(data.start);
  const moves = $derived(moveCounts(s.branches));
  const next = $derived(upcoming(s.calendar)[0] ?? null);
  const shifts = $derived(s.regime.blocks.filter((b) => b.shift));
</script>

<svelte:head>
  <title>AI-utrullningen – läget {periodLabel(s.record.month, true)}</title>
  <meta name="description" content={s.headline.sentence} />
</svelte:head>

<Hero start={s} />

<p class="story-entry">
  <a href={resolve('/manad/[manad]', { manad: s.record.month })}>Vad hände i {periodLabel(s.record.month, true).split(' ')[0]}? <span aria-hidden="true">→</span></a>
</p>

<div class="folds">
  <Fold id="chain" title="Hela kedjan, från förmåga till el">
    <Chain start={s} />
  </Fold>

  <Fold n={1} id="q-now" title="Var står vi nu?">
    {#snippet answer()}
      {#if moves.n && s.headline.prevMonth}
        Sedan {periodLabel(s.headline.prevMonth, true)} har {moves.up} {moves.up === 1 ? 'gren' : 'grenar'} fått högre index,
        {moves.down} lägre och {moves.same} samma.
      {:else}
        Grenarnas läge mellan alla serier som minskar takten (0) och alla som ökar den (1).
      {/if}
    {/snippet}
    <NowDots start={s} />
  </Fold>

  <Fold n={2} id="q-ahead" title="Vart är vi på väg?">
    {#snippet answer()}
      {#if s.forecast}
        Senaste skarpa prognos: {s.forecast.label} {fmt(s.forecast.value, s.forecast.decimals)} {s.forecast.unit} för
        {periodLabel(s.forecast.period)}{#if next}. Nästa lämnas {dateLabel(next.date)}{/if}.
      {:else if next}
        Ingen skarp prognos är lämnad ännu. Den första, {next.items.map((c) => c.label).join(' och ')}, lämnas
        {dateLabel(next.date)}, före utfallet.
      {:else}
        Ingen skarp prognos är planerad.
      {/if}
    {/snippet}
    <CalendarChart start={s} />
    {#if s.forecast}<ForecastDots forecast={s.forecast} />{/if}
    {#if s.calibration}<Calibration c={s.calibration} />{/if}
  </Fold>

  <Fold n={3} id="q-changed" title="Har något fundamentalt ändrats?">
    {#snippet answer()}
      {#if s.regime.available}
        {shifts.length === 0
          ? `Inget av ${s.regime.blocks.length} block har ett registrerat regimskifte.`
          : `${shifts.length} av ${s.regime.blocks.length} block har ett registrerat regimskifte: ${shifts.map((b) => `${b.label} (${b.shift})`).join(', ')}.`}
      {:else}
        Regimmodellen väntar på den första skarpa ögonblicksbilden. Avstämningarna visar redan var takten ligger.
      {/if}
    {/snippet}
    <Changed start={s} />
    <p class="more"><a href={resolve('/regim')}>Mer om regimen</a> <a href={resolve('/avstamningar')}>Alla avstämningar</a></p>
  </Fold>

  <Fold id="stripes-sec" title="Hur har det skiftat över tid?">
    {#snippet answer()}Varje ruta är en gren en månad. Färgen säger riktning, inte om det är bra eller dåligt.{/snippet}
    <StateStripes start={s} />
  </Fold>

  <Fold id="notes" title="Så är läget räknat">
    <RecordNotes start={s} />
    {#if data.report}
      <p class="more report-entry">
        <a href={resolve('/kvartal/[kvartal]', { kvartal: data.report.quarter })}>Kvartalsrapporten, {data.report.quarter_sv}{data.report.kind === 'rekonstruerad' ? ' (rekonstruerad)' : ''}</a>
      </p>
    {/if}
  </Fold>
</div>

<style>
  .story-entry {
    margin: 24px 0 32px;
    font-size: 17px;
    font-weight: 600;
  }
  .folds {
    border-bottom: 1px solid var(--c-grid);
  }
  .more {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
    margin: 0;
    font-size: 15px;
  }
</style>
