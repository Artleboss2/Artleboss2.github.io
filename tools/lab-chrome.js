// Insère la feuille partagée et la capsule de retour dans les anciennes pages.
const fs = require("fs");
const path = require("path");

const root = process.argv[2];
const skip = new Set([
  "index.html",
  "404.html",
  "google18bfbd9f9812d965.html",
  "UI/Bro/djf.html",
]);

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
})(root);

const dock =
  '<a class="lab-dock" href="/" aria-label="Retour au portfolio d\'Arthur Godart"><i aria-hidden="true"></i><b>Portfolio</b> <span>Arthur Godart</span></a>';

let changed = 0;
for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (skip.has(rel)) continue;
  if (rel.startsWith("en/") || rel.startsWith("projets/") || rel.startsWith("assets/")) continue;

  let html = fs.readFileSync(file, "utf8");
  if (html.includes("lab-dock")) continue;

  if (!html.includes("/assets/lab.css")) {
    if (/<\/head>/i.test(html)) {
      html = html.replace(/<\/head>/i, '  <link rel="stylesheet" href="/assets/lab.css" />\n</head>');
    } else {
      html = '<link rel="stylesheet" href="/assets/lab.css" />\n' + html;
    }
  }

  const bodyMatch = html.match(/<body[^>]*>/i);
  if (bodyMatch) {
    const at = bodyMatch.index + bodyMatch[0].length;
    html = html.slice(0, at) + "\n" + dock + html.slice(at);
  } else {
    html += "\n" + dock;
  }

  fs.writeFileSync(file, html);
  changed++;
  console.log("ok " + rel);
}

console.log("pages mises à jour : " + changed + " / " + files.length);
