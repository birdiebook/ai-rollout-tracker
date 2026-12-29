<!-- Start page: the one answer. A plain generated sentence, then the branches grouped by what their pace does. Groups
     come in a fixed order (never by "good" or "bad"). Codes, indices and rules live further in (RecordNotes, the
     branch pages); a reconstructed month still says so here (R-W3). -->
<script lang="ts">
  import { resolve } from '$app/paths';
  import { StatusBadge, Term, dateLabel, periodLabel, stateStyle } from '$lib/design';
  import { NO_STATE, plainSentence, type BranchView, type StartData, type State } from './model';

  let { start }: { start: StartData } = $props();
  const h = $derived(start.headline);
  const recon = $derived(start.record.status !== 'live');
  const WORD: [State, string][] = [
    ['accelererar', 'Ökar takten'],
    ['stabil', 'Oförändrad takt'],
    ['bromsar in', 'Bromsar in']
  ];
  const groups = $derived(WORD.map(([s, word]) => ({ s, word, items: start.branches.filter((b) => b.state === s) })).filter((g) => g.items.length));
  const unknown = $derived(start.branches.filter((b) => NO_STATE.includes(b.state)));
  const isNew = (b: BranchView) => h.changes.some((c) => c.code === b.code);
</script>

<header class="hero">
  <p class="kicker">
    {#if recon}
      <!-- R-W3: a reconstructed month must not read as a live one; the status is the kicker itself, not a grey tag -->
      <StatusBadge status="recon" prominent label="Rekonstruerat läge {periodLabel(start.record.month, true)}" />
      {#if start.record.first_live_date}<span>skarpt från {dateLabel(start.record.first_live_date)}</span>{/if}
    {:else}
      <span>Läget {periodLabel(start.record.month, true)}</span>
    {/if}
  </p>
  <h1 data-testid="headline">{plainSentence(h.counts)}</h1>
  {#if recon}
    <p class="recon" data-testid="recon-note">
      Räknat i efterhand med dagens kod på data som var kända vid månadsslutet, inte sparat då. En rekonstruktion kan se
      säkrare ut än det som gick att se i realtid. <Term id="rekonstruerad">Mer om rekonstruerade månader</Term>
    </p>
  {/if}

  {#if groups.length}
    <dl class="groups">
      {#each groups as g (g.s)}
        {@const st = stateStyle(g.s)}
        <div data-state={st.key}>
          <dt><span class="g" aria-hidden="true" style:color={st.color}>{st.glyph}</span> {g.word}</dt>
          {#each g.items as b (b.code)}
            <dd><a href={resolve('/gren/[id]', { id: b.code })}>{b.name}</a>{#if isNew(b)}<span class="new">nytt</span>{/if}</dd>
          {/each}
        </div>
      {/each}
    </dl>
  {/if}
  {#if unknown.length}
    <p class="unknown">
      För lite data för att säga: {#each unknown as b, i (b.code)}{#if i}{i === unknown.length - 1 ? ' och ' : ', '}{/if}<a href={resolve('/gren/[id]', { id: b.code })}>{b.name.charAt(0).toLowerCase() + b.name.slice(1)}</a>{/each}.
    </p>
  {/if}
</header>

<style>
  .hero {
    padding: 22px 0 4px;
  }
  .kicker {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    align-items: center;
    margin: 0;
  }
  h1 {
    max-width: 24ch;
    margin: 8px 0 26px;
  }
  .recon {
    margin: -10px 0 24px;
    max-width: 70ch;
    font-size: var(--fs-small);
    color: var(--c-ink-2);
    border-left: 2px dashed var(--c-ink-2);
    padding-left: 10px;
  }
  .groups {
    margin: 0;
    display: grid;
    gap: 20px 32px;
  }
  @media (min-width: 700px) {
    .groups {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  dt {
    font-size: var(--fs-small);
    color: var(--c-ink-2);
    margin-bottom: 2px;
  }
  .g {
    display: inline-block;
    width: 18px;
  }
  dd {
    margin: 0 0 0 21px;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.25;
  }
  .groups a {
    text-decoration: none;
  }
  .groups a:hover {
    text-decoration: underline;
  }
  .new {
    font-size: 12px;
    font-weight: 500;
    color: var(--c-ink-2);
    border: 1px solid var(--c-axis);
    border-radius: var(--radius-pill);
    padding: 1px 8px;
  }
  .unknown {
    margin: 22px 0 0;
    max-width: 60ch;
    font-size: var(--fs-small);
    line-height: 1.7;
    color: var(--c-ink-2);
  }
  .unknown a {
    color: inherit;
  }
  @media (forced-colors: active) {
    .g {
      color: CanvasText !important;
    }
  }
</style>
