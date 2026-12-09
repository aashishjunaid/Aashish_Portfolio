import { icon, projectCard, filtersHTML, bindFilters, imgCount, projectUrl } from "../main.js";
import { projects, experience } from "../data.js";

export default function projectsPage(main) {
  const total = projects.reduce((n, p) => n + imgCount(p), 0);
  // career projects without a page of their own
  const others = experience.map((r) => ({ ...r, list: r.projects.filter((n) => !/Al Sheraa|Bee'ah|Kuwait|Mobility|Guggenheim/.test(n)) })).filter((r) => r.list.length);

  main.innerHTML = `
  <section class="phead wrap">
    <div class="crumbs label"><a href="index.html">Home</a><span>/</span><span>Projects</span></div>
    <h1 class="h-xl" data-reveal>Projects</h1>
    <p class="lead" data-reveal>${projects.length} selected projects and ${total} renders, models and drawings, from shop drawings and details to schedules and clash reports.</p>
  </section>

  <section class="wrap" id="work" style="padding-bottom:clamp(4rem,8vw,7rem)">
    <div style="margin-bottom:2rem">${filtersHTML()}</div>
    <div class="pgrid">${projects.map((p, i) => projectCard(p, i % 5 === 0)).join("")}</div>
  </section>

  <section class="section wrap" style="padding-top:0" aria-labelledby="indexTitle">
    <div class="sec-head"><h2 class="h-md" id="indexTitle" data-reveal>Project index</h2><p class="lead" data-reveal>Client, role and drawing record for each project at a glance.</p></div>
    <div class="panel" style="padding:0;overflow-x:auto" data-reveal>
      <table class="ptable">
        <thead><tr><th>Project</th><th>Client</th><th>Role</th><th>Sector</th><th>Year</th><th>Images</th></tr></thead>
        <tbody>${projects.map((p) => `<tr><td><a href="${projectUrl(p)}">${p.title} ${icon("arrowUpRight")}</a></td><td>${p.client}</td><td>${p.role}</td><td>${p.sector}</td><td>${p.year}</td><td>${imgCount(p)}</td></tr>`).join("")}</tbody>
      </table>
    </div>
  </section>

  <section class="section wrap" style="padding-top:0" aria-labelledby="otherTitle">
    <div class="sec-head"><h2 class="h-md" id="otherTitle" data-reveal>More projects from my career</h2><p class="lead" data-reveal>Further projects I have delivered or supported.</p></div>
    <div class="others">${others.map((r) => `<div class="panel" data-reveal><h3>${r.company}</h3><p>${r.title}, ${r.dates}</p><ul class="ticks">${r.list.map((n) => `<li>${n}</li>`).join("")}</ul></div>`).join("")}</div>
  </section>`;

  bindFilters(main.querySelector("#work"));
}
