const path = require("path");
const sass = require("sass");
const browserslist = require("browserslist");
const { transform, browserslistToTargets } = require("lightningcss");

module.exports = function (eleventyConfig) {
  // eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addTemplateFormats("scss");

  // compile scss and optimize css
  eleventyConfig.addExtension("scss", {
    outputFileExtension: "css",
    compile: async function (inputContent, inputPath) {
      // Skip files like _fileName.scss
      let parsed = path.parse(inputPath);
      if (parsed.name.startsWith("_")) {
        return;
      }

      // Run file content through Sass
      let result = sass.compileString(inputContent, {
        loadPaths: [parsed.dir || "."],
        sourceMap: false, // or true, your choice!
      });

      // Allow included files from @use or @import to
      // trigger rebuilds when using --incremental
      this.addDependencies(inputPath, result.loadedUrls);

      // return async () => {
      //   return result.css;
      // };

      // Optimize the CSS with LightningCSS
      const { code } = transform({
        filename: inputPath,
        code: Buffer.from(result.css || ""),
        minify: true,
        targets: browserslistToTargets(browserslist('>= 0.25%')),
      });

      return async () => code;
    },
  });

  return {
    dir: {
      input: "src",
      output: "public",
    }
  }
}