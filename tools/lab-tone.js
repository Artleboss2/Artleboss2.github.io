// Ajoute (une fois) le script de détection de ton avant </body>.
const fs = require("fs");
const path = require("path");

const root = process.argv[2];
const skip = new Set([
  "index.html",
  "404.html",
  "google18bfbd9f9812d965.html",
  "UI/Bro/djf.html",
]);

const tone =
  '<script>/* lab-tone */(function(){var c=getComputedStyle(document.body).backgroundColor;if(!c||c==="rgba(0, 0, 0, 0)"||c==="transparent"){c=getComputedStyle(document.documentElement).backgroundColor;}if(!c||c==="rgba(0, 0, 0, 0)"||c==="transparent"){c="rgb(255,255,255)";}var m=/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/.exec(c);var l=m?(0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255:1;document.documentElement.className+=(l<0.55?" lab-dark":" lab-light");})();</script>';

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "assets") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
})(root);

let changed = 0;
for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (skip.has(rel) || rel.startsWith("en/") || rel.startsWith("projets/")) continue;

  let html = fs.readFileSync(file, "utf8");
  if (html.includes("lab-tone")) continue;

  if (!html.includes("/assets/lab.css")) {
    html = html.replace(/<\/head>/i, '  <link rel="stylesheet" href="/assets/lab.css" />\n</head>');
  }

  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, tone + "\n</body>");
  } else {
    html += "\n" + tone;
  }

  fs.writeFileSync(file, html);
  changed++;
}
console.log("pages avec ton : " + changed);
