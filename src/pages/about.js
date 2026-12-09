import { img, icon } from "../main.js";
import { person, summary, specialties, experience, competencies, software, strengths, education, languages, personal } from "../data.js";

export default function about(main) {
  main.innerHTML = `
  <section class="phead wrap">
    <div class="crumbs label"><a href="index.html">Home</a><span>/</span><span>About</span></div>
    <div class="profile">
      <div class="profile__portrait" data-reveal>${img(person.portrait, { size: "sm", alt: person.name, eager: true })}</div>
      <div class="profile__text">
        <h1 class="h-xl" data-reveal>${person.name}</h1>
        <p class="hero__title" data-reveal style="margin:1rem 0 2rem">${person.title}, ${person.years} years</p>
        ${summary.map((s, i) => `<p${i ? "" : ' class="big"'} data-reveal>${s}</p>`).join("")}
        <div class="hero__cta" data-reveal>
          <a class="btn btn--primary" href="${person.cv}" download>${icon("download")} Download CV</a>
          <a class="btn btn--ghost" href="mailto:${person.email}">Email me</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap" aria-labelledby="cvExp">
    <div class="sec-head"><h2 class="h-lg" id="cvExp" data-reveal>Experience</h2><p class="lead" data-reveal>Five roles, most recent first.</p></div>
    ${experience.map((r) => `
    <div class="chapter cv-role">
      <div class="chapter__text">
        <p class="label">${r.dates}</p>
        <h3 class="h-md">${r.title}</h3>
        <p>${r.company}</p>
      </div>
      <div data-reveal>
        <p class="ov__lede" style="font-size:1.2rem">${r.summary}</p>
        <ul class="ticks" style="margin-top:1.5rem">${r.duties.concat(r.wins).map((d) => `<li>${d}</li>`).join("")}</ul>
        <div class="chips" style="display:flex;flex-wrap:wrap;gap:.45rem;margin-top:1.5rem">${r.projects.map((p) => `<span class="chip">${p}</span>`).join("")}</div>
      </div>
    </div>`).join("")}
  </section>

  <section class="section wrap" style="padding-top:0" aria-labelledby="cvSkills">
    <div class="sec-head"><h2 class="h-lg" id="cvSkills" data-reveal>Skills</h2><p class="lead" data-reveal>Core competencies, software, strengths and specialties.</p></div>
    <div class="about-grid">
      <div class="panel panel--wide" data-reveal><p class="label">Core competencies</p><ul class="ticks">${competencies.map((c) => `<li><strong style="color:var(--text)">${c.title}.</strong> ${c.text}</li>`).join("")}</ul></div>
      <div class="panel" data-reveal><p class="label">Software</p><div class="tools__list">${software.map((s) => `<span class="chip">${s}</span>`).join("")}</div></div>
      <div class="panel" data-reveal><p class="label">Specialties</p><ul class="ticks">${specialties.map((s) => `<li>${s}</li>`).join("")}</ul></div>
      <div class="panel" data-reveal><p class="label">Strengths</p><ul class="ticks">${strengths.map((s) => `<li>${s}</li>`).join("")}</ul></div>
      <div class="panel" data-reveal>
        <p class="label">Education</p>
        <h3>${education.degree}</h3>
        <p style="margin-top:.5rem">${education.school}</p>
        <p style="margin-top:.5rem">${education.years}, ${education.grade}</p>
      </div>
      <div class="panel panel--wide" data-reveal><p class="label">Languages</p><div class="tools__list">${languages.map((l) => `<span class="chip">${l}</span>`).join("")}</div></div>
      <div class="panel" data-reveal><p class="label">Details</p><div class="kv">${personal.map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join("")}</div></div>
    </div>
  </section>`;
}
