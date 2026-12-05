const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { transformSync, version: esbuildVersion } = require("esbuild");

const transformerSource = readFileSync(__filename, "utf8");

module.exports = {
  getCacheKey(sourceText, sourcePath, { configString, instrument }) {
    return createHash("sha256")
      .update(
        JSON.stringify([
          transformerSource,
          esbuildVersion,
          configString,
          instrument,
          sourcePath,
          sourceText,
        ]),
      )
      .digest("hex");
  },

  process(sourceText, sourcePath) {
    // Fail early if a test may rely on Jest hoisting its mocks before imports.
    const hoistedCall =
      /\bjest\.(mock|unmock|deepUnmock|enableAutomock|disableAutomock)\s*(?:<[^>]+>\s*)?\(/.exec(
        sourceText,
      );
    if (hoistedCall) {
      throw new Error(
        `${sourcePath}: The esbuild transformer does not hoist jest.${hoistedCall[1]}(). ` +
          "See Testing Guidelines in AGENTS.md.",
      );
    }

    const { code, map } = transformSync(sourceText, {
      loader: sourcePath.endsWith(".tsx") ? "tsx" : "ts",
      format: "cjs",
      target: "es2018",
      sourcefile: sourcePath,
      sourcemap: "external",
    });

    // Istanbul needs a source map object to remap coverage to TypeScript lines.
    return { code, map: JSON.parse(map) };
  },
};
