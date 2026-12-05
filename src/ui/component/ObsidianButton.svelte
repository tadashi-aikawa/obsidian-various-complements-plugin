<script lang="ts">
  import type { Snippet } from "svelte";

  let { popup = "", disabled = false, onclick, children }: {
    popup?: string;
    disabled?: boolean;
    onclick: () => void;
    children: Snippet;
  } = $props();
</script>

<button
  aria-label={popup}
  class:mod-cta={!disabled}
  {disabled}
  {onclick}
>
  {@render children()}
</button>
