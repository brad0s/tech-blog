const path = require("path");
const sass = require("sass");
const browserslist = require("browserslist");
const { transform, browserslistToTargets } = require("lightningcss");
// const { eleventyImageTransformPlugin } = require("@11ty/eleventy-img");
const Image = require("@11ty/eleventy-img");

module.exports = function (eleventyConfig) {
  eleventyConfig.addTemplateFormats("js");
  eleventyConfig.addPassthroughCopy("src/scripts/script.js");

  // eleventyConfig.addNunjucksFilter("getCurrentYear", () => {
  //   return new Date().getFullYear();
  // });

  // image shortcode
  eleventyConfig.addShortcode("image", async function (src, alt, widths = [300, 600], sizes = "") {
    const inputFile = path.join(src);
    return Image(inputFile, {
      widths,
      svgShortCircuit: true,
      formats: ["svg", "webp", "jpeg"],
      outputDir: "./public/img/",
      urlPath: "/img/",
      returnType: "html",    // new in v6.0
      htmlOptions: {         // new in v6.0
        imgAttributes: {
          alt,               // required, though "" works fine
          sizes,             // required with more than one width, optional if single width output
          loading: "lazy",   // optional
          decoding: "async", // optional
        }
      }
    });
  });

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
        targets: browserslistToTargets(browserslist('> 0.2% and not dead')),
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

