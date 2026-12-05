<script lang="ts">
  import type { Snippet } from "svelte";

  let { popup, disabled = false, onclick, children }: {
    popup: string;
    disabled?: boolean;
    onclick: () => void;
    children: Snippet;
  } = $props();
</script>

<div class="wrapper">
  <button
    aria-label={popup}
    {disabled}
    {onclick}
    class={disabled ? "button-disabled" : "button-enabled"}
    style="background-color: transparent; padding: 0"
  >
    {@render children()}
  </button>
</div>

<style>
  .wrapper {
    display: flex;
    justify-content: center;
    margin: 0;
  }
  .button-enabled:hover {
    /*noinspection CssUnresolvedCustomProperty*/
    color: var(--interactive-accent);
  }
  .button-disabled {
    /*noinspection CssUnresolvedCustomProperty*/
    color: var(--text-muted);
  }
</style>
