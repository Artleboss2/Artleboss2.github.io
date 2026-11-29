// Vérifie que chaque href/src interne pointe vers un fichier présent.
const fs = require("fs");
const path = require("path");

const root = process.argv[2];
const dirs = ["", "en", "projets", "en/projects"];
const pages = [];

for (const dir of dirs) {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    if (name.endsWith(".html")) pages.push(path.join(dir, name));
  }
}

let problems = 0;
const seen = new Map();

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);

  for (const url of urls) {
    if (/^(https?:|mailto:|data:|#)/.test(url)) continue;
    const clean = url.split("#")[0].split("?")[0];
    if (!clean) continue;
    const rel = decodeURIComponent(clean).replace(/^\//, "");
    const target = path.join(root, rel);
    if (!fs.existsSync(target)) {
      console.log("cassé  " + page + " → " + url);
      problems++;
    } else {
      seen.set(rel, (seen.get(rel) || 0) + 1);
    }
  }
}

console.log("pages vérifiées : " + pages.length);
console.log("problèmes : " + problems);
