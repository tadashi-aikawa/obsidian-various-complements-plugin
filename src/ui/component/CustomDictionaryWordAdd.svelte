<script lang="ts">
  import { setIcon } from "obsidian";
  import { onMount } from "svelte";
  import type { CustomDictionaryWord } from "../../model/Word";
  import ObsidianButton from "./ObsidianButton.svelte";
  import ObsidianIconButton from "./ObsidianIconButton.svelte";

  type Dictionary = {
    id: string;
    path: string;
  };

  interface Props {
    dictionaries: Dictionary[];
    selectedDictionary: Dictionary;
    inputWord?: string;
    useDisplayedWord?: boolean;
    displayedWord?: string;
    description?: string;
    aliases?: string[];
    dividerForDisplay?: string;
    onSubmit: (dictionaryPath: string, word: CustomDictionaryWord) => void;
    onClickFileIcon: (dictionaryPath: string) => void;
  }

  let {
    dictionaries,
    selectedDictionary,
    inputWord = "",
    useDisplayedWord = false,
    displayedWord = "",
    description = "",
    aliases = [],
    dividerForDisplay = "",
    onSubmit,
    onClickFileIcon,
  }: Props = $props();

  let aliasesStr = $derived(aliases.join("\n"));
  let wordRef: HTMLTextAreaElement;
  let displayedWordRef = $state<HTMLTextAreaElement>();
  let enableSubmit = $derived(inputWord.length > 0);
  let firstWordTitle = $derived(useDisplayedWord ? "Inserted word" : "Word");

  $effect(() => {
    if (useDisplayedWord) {
      displayedWordRef?.focus();
    }
  });

  const handleSubmit = () => {
    onSubmit(selectedDictionary.path, {
      value: displayedWord || inputWord,
      description,
      aliases: aliasesStr.split("\n"),
      type: "customDictionary",
      createdPath: selectedDictionary.path,
      insertedText: displayedWord ? inputWord : undefined,
    });
  };

  onMount(() => {
    const timer = setTimeout(() => wordRef.focus(), 50);
    return () => clearTimeout(timer);
  });
</script>

<div>
  <h2>Add a word to a custom dictionary</h2>

  <h3>Dictionary</h3>
  <div style="display: flex; gap: 10px">
    <select bind:value={selectedDictionary} class="dropdown">
      {#each dictionaries as dictionary}
        <option value={dictionary}>
          {dictionary.path}
        </option>
      {/each}
    </select>
    <ObsidianIconButton
      popup="Open the file"
      onclick={() => onClickFileIcon(selectedDictionary.path)}
    >
      <span class="file-icon" {@attach (el) => setIcon(el, "file")}></span>
    </ObsidianIconButton>
  </div>

  <h3>{firstWordTitle}</h3>
  <textarea
    bind:value={inputWord}
    style="width: 100%;"
    rows="3"
    bind:this={wordRef}
  ></textarea>

  {#if dividerForDisplay}
    <label>
      <input type="checkbox" bind:checked={useDisplayedWord} />
      Distinguish between display and insertion
    </label>
  {/if}

  {#if useDisplayedWord}
    <h3>Displayed Word</h3>
    <textarea
      bind:value={displayedWord}
      style="width: 100%;"
      rows="3"
      bind:this={displayedWordRef}
    ></textarea>
  {/if}

  <h3>Description</h3>
  <input type="text" bind:value={description} style="width: 100%;" />

  <h3>Aliases (for each line)</h3>
  <textarea bind:value={aliasesStr} style="width: 100%;" rows="3"></textarea>

  <div style="text-align: center; width: 100%; padding-top: 15px;">
    <ObsidianButton disabled={!enableSubmit} onclick={handleSubmit}
      >Submit</ObsidianButton
    >
  </div>
</div>

<style>
  .file-icon {
    display: contents;
  }
  .file-icon :global(svg.svg-icon) {
    width: 24px;
    height: 24px;
    stroke-width: 2;
    color: inherit;
  }
</style>
