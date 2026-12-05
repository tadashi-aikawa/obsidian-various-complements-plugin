import { App, Modal, Notice } from "obsidian";
import { mount, unmount } from "svelte";
import { AppHelper } from "../app-helper";
import type { CustomDictionaryWord } from "../model/Word";
import CustomDictionaryWordAdd from "./component/CustomDictionaryWordAdd.svelte";

export class CustomDictionaryWordAddModal extends Modal {
  private readonly component;

  constructor(
    app: App,
    dictionaryPaths: string[],
    initialValue: string = "",
    dividerForDisplay: string = "",
    onSubmit: (dictionaryPath: string, word: CustomDictionaryWord) => void,
  ) {
    super(app);
    const appHelper = new AppHelper(app);

    const dictionaries = dictionaryPaths.map((x) => ({ id: x, path: x }));

    const { contentEl } = this;
    this.component = mount(CustomDictionaryWordAdd, {
      target: contentEl,
      props: {
        dictionaries,
        selectedDictionary: dictionaries[0],
        inputWord: initialValue,
        dividerForDisplay,
        onSubmit,
        onClickFileIcon: (dictionaryPath: string) => {
          const markdownFile = appHelper.getMarkdownFileByPath(dictionaryPath);
          if (!markdownFile) {
            // noinspection ObjectAllocationIgnored
            new Notice(`Can't open ${dictionaryPath}`);
            return;
          }

          this.close();
          appHelper.openMarkdownFile(markdownFile, true);
        },
      },
    });
  }

  onClose() {
    super.onClose();
    void unmount(this.component);
  }
}
