import { gsap, reduced, img, icon, root, lbAttrs, ratio, projectUrl, imgCount } from "../main.js";
import { person, projects, logos, toolLogos } from "../data.js";

const toolUse = { Revit: "BIM authoring, modelling and drawing production", Navisworks: "Federated model review and clash detection", Revizto: "Clash tracking, issue logging and team communication" };

const shot = (id, cap, n, full) => `
  <figure class="shot${full ? " shot--full" : ""}" data-reveal>
    <button ${lbAttrs(id, cap)} aria-label="Enlarge: ${cap.replace(/"/g, "&quot;")}">${img(id, { size: full ? "lg" : "sm", alt: cap })}</button>
    <figcaption><b>${String(n).padStart(2, "0")}</b>${cap}</figcaption>
  </figure>`;

export default function project(main) {
  const i = projects.findIndex((p) => p.slug === document.body.dataset.slug);
  const p = projects[i];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  let n = 0;

  const facts = [["Client", p.client], ["Location", p.location], ["My role", p.role], [p.company ? "Delivered with" : "Year", p.company || p.year], ["Software", p.software.join(", ")]].filter(([, v]) => v);
  const tools = p.software.map((s) => { const [name, ...v] = s.split(" "); return { name, version: v.join(" "), src: toolLogos[name] }; });
  const chapters = p.sections.map((s) => {
    const odd = s.imgs.length % 2 === 1;
    return `
    <div class="chapter">
      <div class="chapter__text">
        <p class="label">${p.title}</p>
        <h3 class="h-md">${s.title}</h3>
        ${s.text ? `<p>${s.text}</p>` : ""}
        <small>${s.imgs.length} ${s.imgs.length === 1 ? "image" : "images"}</small>
      </div>
      <div class="shots">${s.imgs.map(([id, cap], k) => shot(id, cap, ++n, (k === 0 && odd) || ratio(id) > 2.4)).join("")}</div>
    </div>`;
  }).join("");

  main.innerHTML = `
  <section class="ph" aria-labelledby="pTitle">
    <div class="ph__media">${img(p.cover, { alt: "", eager: true })}</div>
    <div class="wrap ph__in">
      <div class="crumbs label"><a href="${root}index.html">Home</a><span>/</span><a href="${root}projects.html">Projects</a><span>/</span><span>${p.sector}</span></div>
      <h1 id="pTitle">${p.title}</h1>
      <p class="ph__sub">${p.subtitle}</p>
      <div class="facts">${facts.map(([k, v]) => `<div><p class="label">${k}</p><p>${v}</p></div>`).join("")}</div>
    </div>
  </section>

  <section class="section wrap" aria-label="Overview">
    <div class="ov">
      <div>
        <p class="ov__lede" data-reveal>${p.lede}</p>
        <div class="ov__story">${p.story.map((s) => `<p data-reveal>${s}</p>`).join("")}</div>
        <div class="panel" style="margin-top:2.5rem" data-reveal>
          <p class="label">Scope of work</p>
          <ul class="ticks scope">${p.scope.map((s) => `<li>${s}</li>`).join("")}</ul>
        </div>
      </div>
      <aside class="ov__side">
        <div class="panel" data-reveal>
          <p class="label">Drawing and model record</p>
          <dl class="records">${p.records.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        </div>
        <div class="panel" data-reveal>
          <p class="label">In this project</p>
          <dl class="records"><div><dt>Images</dt><dd>${imgCount(p)}</dd></div><div><dt>Sections</dt><dd>${p.sections.map((s) => s.title).join(", ")}</dd></div></dl>
        </div>
      </aside>
    </div>
  </section>

  <section class="section wrap" style="padding-top:0" aria-labelledby="teamTitle">
    <div class="sec-head"><h2 class="h-md" id="teamTitle" data-reveal>Project team</h2><p class="lead" data-reveal>Clients, consultants and contractors on the project.</p></div>
    <div class="team">${p.team.map((t) => `
      <div class="member" data-reveal>
        ${t.logo ? `<div class="member__logo"><img src="${root}${logos[t.logo].src}" alt="${logos[t.logo].name}" loading="lazy"></div>` : `<div class="member__logo member__logo--text">${t.name}</div>`}
        <div class="member__body"><p class="label">${t.role}</p><p>${t.name}</p></div>
      </div>`).join("")}
    </div>
  </section>

  ${tools.length ? `<section class="section wrap" style="padding-top:0" aria-labelledby="toolsTitle">
    <div class="sec-head"><h2 class="h-md" id="toolsTitle" data-reveal>Tools used</h2><p class="lead" data-reveal>The software behind the models, drawings and coordination on this project.</p></div>
    <div class="toolset">${tools.map((t) => `
      <div class="toolcard" data-reveal>
        <div class="toolcard__logo">${t.src ? `<img src="${root}${t.src}" alt="${t.name} logo" loading="lazy">` : ""}</div>
        <div class="toolcard__body"><p><strong>${t.name === "Revit" || t.name === "Navisworks" ? "Autodesk " : ""}${t.name}</strong>${t.version ? ` <span class="label">${t.version}</span>` : ""}</p><p>${toolUse[t.name] || ""}</p></div>
      </div>`).join("")}
    </div>
  </section>` : ""}

  <section class="wrap" aria-labelledby="galleryTitle">
    <div class="sec-head"><h2 class="h-lg" id="galleryTitle" data-reveal>Design overview</h2><p class="lead" data-reveal>Renders, models and drawings from the project. Select any image to view it full size.</p></div>
    ${chapters}
  </section>

  ${p.credits.length ? `
  <section class="section wrap" aria-labelledby="creditsTitle">
    <div class="sec-head"><h2 class="h-md" id="creditsTitle" data-reveal>Title blocks and credits</h2><p class="lead" data-reveal>Project information, team and drawing details from the issued drawings.</p></div>
    <div class="credits">${p.credits.map(([id, cap]) => shot(id, cap, ++n, false)).join("")}</div>
  </section>` : ""}

  <section class="section wrap" style="padding-top:${p.credits.length ? 0 : ""}" aria-labelledby="boardsTitle">
    <div class="sec-head"><h2 class="h-md" id="boardsTitle" data-reveal>Presentation boards</h2><p class="lead" data-reveal>The complete presentation ${p.boards.length === 1 ? "board" : "boards"} for this project.</p></div>
    <div class="boards">
      ${p.boards.map((b, k) => shot(`b_p${String(b).padStart(2, "0")}`, `Presentation board ${k + 1} of ${p.boards.length}`, ++n, false)).join("")}
      ${p.contents ? shot(p.contents, `${p.title}, project thumbnail`, ++n, false) : ""}
    </div>
  </section>

  <section class="section wrap" style="padding-top:0" aria-label="More projects">
    <div class="pnext">
      <a href="${projectUrl(prev)}">${img(prev.cover, { size: "sm", alt: "" })}<span>${icon("arrowLeft")} Previous project</span><strong>${prev.title}</strong></a>
      <a href="${projectUrl(next)}">${img(next.cover, { size: "sm", alt: "" })}<span>Next project ${icon("arrowRight")}</span><strong>${next.title}</strong></a>
    </div>
    <p style="margin-top:2rem;text-align:center"><a class="link" href="${root}projects.html">All projects ${icon("arrowRight")}</a></p>
  </section>`;

  if (!reduced) {
    gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 })
      .from(".ph__media img", { scale: 1.15, duration: 2.2, ease: "power3.out" })
      .from(".ph h1, .ph__sub", { y: 40, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.2)
      .from(".facts > div", { y: 20, opacity: 0, duration: 1, stagger: 0.06 }, 0.5);
    gsap.to(".ph__media img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".ph", start: "top top", end: "bottom top", scrub: true } });
  }
  document.title = `${p.title} | ${person.name}`;
}
