<!-- Start page, last fold: how the picture was made. The pipeline's own headline sentence, the chain in words, index v2
     against v1, the record status and the data facts. Everything here is generated. -->
<script lang="ts">
  import { resolve } from '$app/paths';
  import { StatusBadge, Term, dateLabel, fmt } from '$lib/design';
  import type { StartData } from './model';

  let { start }: { start: StartData } = $props();
  const h = $derived(start.headline);
  const recon = $derived(start.record.status !== 'live');
</script>

<div class="notes">
  <p><span data-testid="record-sentence">{h.sentence}</span> <StatusBadge status={recon ? 'recon' : 'live'} /></p>
  <p data-testid="chain-sentence">{h.chainSentence}</p>
  {#if h.v1Sentence}
    <p data-testid="v1-sentence">
      Tillståndet räknas med en röst per <Term id="kallfamilj">källfamilj</Term>; en gren med färre än tre räknade
      familjer har för få källor för ett tillstånd. {h.v1Sentence}
    </p>
  {/if}
  {#if start.facts.n_series !== null}
    <p>
      {fmt(start.facts.n_series)} serier i katalogen, {fmt(start.facts.n_published)} publicerade med värden och
      {fmt(start.facts.n_withheld)} som räknas men hålls inne av licensskäl{#if start.facts.fetched}. Data hämtad till och med {dateLabel(start.facts.fetched)}{/if}.
    </p>
  {/if}
  <p><a href="{resolve('/metod')}#diffusion">Så räknas indexet</a></p>
</div>

<style>
  .notes {
    display: grid;
    gap: 10px;
    max-width: 70ch;
    font-size: 15px;
    color: var(--c-ink-2);
  }
  p {
    margin: 0;
  }
</style>
