// Writes one static HTML shell per page (home, projects, about, and one per project) from src/data.js.
// Runs before dev and build, so adding a project to data.js is all it takes to get its page.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { person, projects } from "../src/data.js";

const site = resolve(import.meta.dirname, "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function shell({ page, title, description, image, root = "", slug = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${root}img/${image}.webp">
  <meta name="theme-color" content="#0a7462">
  <link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
  <script>try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}</script>
</head>
<body data-page="${page}" data-root="${root}"${slug ? ` data-slug="${slug}"` : ""}>
  <main id="main"></main>
  <script type="module" src="${root}src/main.js"></script>
</body>
</html>
`;
}

const name = `${person.name} | ${person.title}`;
writeFileSync(resolve(site, "index.html"), shell({ page: "home", title: name, description: `${person.name}, ${person.title}. ${person.years} years of BIM standards, model coordination and delivery on projects including DEWA's Al Sheraa HQ, Bee'ah HQ, Guggenheim Abu Dhabi and Expo 2020.`, image: "p04_01" }));
writeFileSync(resolve(site, "projects.html"), shell({ page: "projects", title: `Projects | ${person.name}`, description: `${projects.length} selected projects by ${person.name}: renders, BIM models, shop drawings and coordination work.`, image: "p16_01" }));
writeFileSync(resolve(site, "about.html"), shell({ page: "about", title: `About and CV | ${person.name}`, description: `Experience, skills, software and education of ${person.name}, ${person.title}.`, image: "p03_04" }));

rmSync(resolve(site, "projects"), { recursive: true, force: true });
mkdirSync(resolve(site, "projects"));
for (const p of projects) {
  writeFileSync(resolve(site, "projects", `${p.slug}.html`), shell({ page: "project", slug: p.slug, root: "../", title: `${p.title} | ${person.name}`, description: p.lede, image: p.cover }));
}
console.log(`pages: 3 + ${projects.length} projects`);
