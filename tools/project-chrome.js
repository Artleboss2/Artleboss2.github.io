const fs = require("fs");
const path = require("path");

const root = process.argv[2];
const pages = [
  ["404.html", null],
  ["projets/glyphi.html", "glyphi-logo.webp"],
  ["projets/veyra.html", "veyra-logo.webp"],
  ["projets/frython.html", "frython-logo.svg"],
  ["en/projects/glyphi.html", "glyphi-logo.webp"],
  ["en/projects/veyra.html", "veyra-logo.webp"],
  ["en/projects/frython.html", "frython-logo.svg"],
];

for (const [rel, logo] of pages) {
  const file = path.join(root, rel);
  let html = fs.readFileSync(file, "utf8");

  const before = html;
  html = html
    .split("\n")
    .filter((line) => !line.includes("api.fontshare.com"))
    .join("\n");

  if (!html.includes('rel="preload" href="/assets/fonts/allo-variable.woff2"')) {
    html = html.replace(
      /<\/head>/i,
      '    <link rel="preload" href="/assets/fonts/allo-variable.woff2" as="font" type="font/woff2" crossorigin />\n  </head>'
    );
  }

  if (logo && !html.includes("case-logo")) {
    html = html.replace(
      /(<div class="case-hero">\s*)<span class="eyebrow">/,
      '$1<img class="case-logo" src="/assets/img/' +
        logo +
        '" alt="" width="320" height="320" />\n        <span class="eyebrow">'
    );
  }

  fs.writeFileSync(file, html);
  console.log((html === before ? "inchangé " : "ok ") + rel);
}
