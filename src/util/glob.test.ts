import { describe, expect, test } from "@jest/globals";
import { isMatchedGlobPatterns } from "./glob";

describe("isMatchedGlobPatterns", () => {
  test("should return false for empty patterns", () => {
    const result = isMatchedGlobPatterns("path/to/file.md", []);
    expect(result).toBe(false);
  });

  test("should match attachments folders", () => {
    const patterns = ["**/attachments/**"];
    expect(
      isMatchedGlobPatterns(
        "Database/Entertainment/Books/attachments/image.png",
        patterns,
      ),
    ).toBe(true);
    expect(
      isMatchedGlobPatterns(
        "Education/University/CS300/attachments/doc.pdf",
        patterns,
      ),
    ).toBe(true);
    expect(
      isMatchedGlobPatterns("Journal/2020/attachments/photo.jpg", patterns),
    ).toBe(true);
    expect(
      isMatchedGlobPatterns("Database/Entertainment/Books/notes.md", patterns),
    ).toBe(false);
  });

  test("should match files by extension", () => {
    const patterns = ["**/*.{png,jpg,gif}"];
    expect(isMatchedGlobPatterns("path/to/image.png", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("path/to/photo.jpg", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("path/to/animation.gif", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("path/to/document.pdf", patterns)).toBe(false);
    expect(isMatchedGlobPatterns("path/to/notes.md", patterns)).toBe(false);
  });

  test("should match specific directory patterns", () => {
    const patterns = ["Private/**"];
    expect(isMatchedGlobPatterns("Private/secrets.md", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("Private/folder/document.txt", patterns)).toBe(
      true,
    );
    expect(isMatchedGlobPatterns("Public/document.md", patterns)).toBe(false);
  });

  test("should match multiple patterns (OR logic)", () => {
    const patterns = ["**/attachments/**", "**/*.tmp", "Private/**"];
    expect(isMatchedGlobPatterns("folder/attachments/file.png", patterns)).toBe(
      true,
    );
    expect(isMatchedGlobPatterns("folder/temp.tmp", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("Private/secret.md", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("Public/document.md", patterns)).toBe(false);
  });

  test("should handle exact folder name matches", () => {
    const patterns = ["**/attachments"];
    expect(isMatchedGlobPatterns("Database/attachments", patterns)).toBe(true);
    expect(
      isMatchedGlobPatterns("folder/subfolder/attachments", patterns),
    ).toBe(true);
    expect(isMatchedGlobPatterns("attachments", patterns)).toBe(true);
    expect(isMatchedGlobPatterns("Database/attachments-backup", patterns)).toBe(
      false,
    );
    expect(
      isMatchedGlobPatterns("Database/attachments/file.png", patterns),
    ).toBe(false);
  });

  test("should handle invalid patterns gracefully", () => {
    const patterns = ["[invalid"];
    const result = isMatchedGlobPatterns("any/path.md", patterns);
    expect(result).toBe(false);
  });

  test("should handle mixed valid and invalid patterns", () => {
    const patterns = ["**/*.md", "[invalid", "**/attachments"];
    const result = isMatchedGlobPatterns("folder/document.md", patterns);
    expect(result).toBe(true);
  });

  test.each([
    [
      "matches attachments through a globstar",
      "Journal/2020/attachments/photo.jpg",
      "Journal/**/attachments/*.jpg",
      true,
    ],
    [
      "matches archives through multiple globstars",
      "Journal/2020/attachments/figures/Archive/photo.jpg",
      "**/attachments/**/Archive/**",
      true,
    ],
    [
      "requires the literal Archive segment",
      "Journal/2020/attachments/figures/photo.jpg",
      "**/attachments/**/Archive/**",
      false,
    ],
    [
      "expands nested folder alternatives",
      "Journal/2020/Drafts/notes.md",
      "**/{Archive,{Drafts,Private}}/**",
      true,
    ],
    [
      "rejects a year outside the numeric brace range",
      "Journal/2023/notes.md",
      "Journal/{2020..2022}/**",
      false,
    ],
    [
      "matches a digit in a character class",
      "Journal/2020/attachments/photo1.jpg",
      "**/photo[0-9].jpg",
      true,
    ],
    [
      "rejects a letter in a digit class",
      "Journal/2020/attachments/photoa.jpg",
      "**/photo[0-9].jpg",
      false,
    ],
    [
      "matches an optional extglob suffix",
      "draft-old.md",
      "**/draft?(-old).md",
      true,
    ],
    [
      "rejects a filename named in a negated extglob",
      "Journal/notes.md",
      "**/!(draft|notes).md",
      false,
    ],
    [
      "matches a filename outside a negated extglob",
      "Public/document.md",
      "**/!(draft|notes).md",
      true,
    ],
    [
      "rejects a matching path when a leading ! negates the pattern",
      "Private/secrets.md",
      "!Private/**",
      false,
    ],
    [
      "matches a path outside a pattern negated by a leading !",
      "Public/document.md",
      "!Private/**",
      true,
    ],
    ["treats a leading # as a comment", "#README.md", "#README.md", false],
    [
      "matches an escaped leading # literally",
      "#README.md",
      "\\#README.md",
      true,
    ],
    [
      "matches a Japanese folder name",
      "日本語/写真 フォルダー/📎メモ.md",
      "日本語/**",
      true,
    ],
    [
      "matches spaces literally",
      "日本語/Meeting Notes.md",
      "**/Meeting Notes.md",
      true,
    ],
    [
      "skips hidden folders by default",
      "Journal/.hidden/notes.md",
      "**/*.md",
      false,
    ],
    [
      "matches an explicitly named hidden folder",
      "Journal/.hidden/notes.md",
      "Journal/**/.hidden/**",
      true,
    ],
    [
      "rejects a file inside a directory-only pattern",
      "Journal/2020/attachments/photo.jpg",
      "**/attachments/",
      false,
    ],
    [
      "treats an unclosed character class literally",
      "[invalid",
      "[invalid",
      true,
    ],
  ])("%s", (_description, path, pattern, expected) => {
    expect(isMatchedGlobPatterns(path, [pattern])).toBe(expected);
  });

  describe("matching changes in minimatch 11", () => {
    test.each([
      [
        "matches zero levels in the leading and middle globstars",
        "Journal/2020/attachments/Archive/notes.md",
        "**/Journal/2020/attachments/**/Archive/**",
        true,
      ],
      [
        "matches a prefixed path with a zero-level middle globstar",
        "Archive/Journal/2020/attachments/Archive/notes.md",
        "**/Journal/2020/attachments/**/Archive/**",
        true,
      ],
      [
        "matches a Markdown file directly under Archive with a zero-level final globstar",
        "Journal/2020/attachments/Archive/notes.md",
        "**/Journal/2020/attachments/**/Archive/**/*.md",
        true,
      ],
      [
        "matches an emoji as one code point with ?",
        "日本語/emoji-📎.md",
        "**/emoji-?.md",
        true,
      ],
      [
        "matches a name starting with the negated word when * follows the negated extglob",
        "Daily/Keep-notes.md",
        "Daily/!(Keep)*",
        true,
      ],
      [
        "matches a name starting with the negated word when * and a literal extension follow the negated extglob",
        "Projects/Daily/Keep-notes.md",
        "**/!(Keep)*.md",
        true,
      ],
    ])("%s", (_description, path, pattern, expected) => {
      expect(isMatchedGlobPatterns(path, [pattern])).toBe(expected);
    });
  });
});
