<!-- One quiet row on the start page that opens into a layer of detail. Closed by default, so the first view stays one
     answer; the content is in the prerendered HTML. The heading is an h2 so section links (ShareCite) still find it. -->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { id, title, n, answer, children }: { id: string; title: string; n?: number; answer?: Snippet; children: Snippet } = $props();
</script>

<details class="fold" {id} data-question={n}>
  <summary><h2 id="{id}-h">{title}</h2><span class="chev" aria-hidden="true"></span></summary>
  <div class="in">
    {#if answer}<p class="answer">{@render answer()}</p>{/if}
    {@render children()}
  </div>
</details>

<style>
  .fold {
    border-top: 1px solid var(--c-grid);
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 52px;
    padding: 0 4px 0 0;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  h2 {
    font-size: 16px;
    font-weight: 560;
    margin: 0;
  }
  summary:hover h2 {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .chev {
    flex: none;
    width: 8px;
    height: 8px;
    border-right: 1.5px solid var(--c-muted);
    border-bottom: 1.5px solid var(--c-muted);
    transform: rotate(45deg);
    transition: transform var(--motion-fast) var(--easing);
  }
  .fold[open] .chev {
    transform: rotate(225deg);
  }
  .in {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding: 2px 0 26px;
  }
  .answer {
    margin: 0;
    max-width: 70ch;
    font-size: 15px;
    color: var(--c-ink-2);
  }
</style>
