import { gsap, ScrollTrigger, reduced, img, icon, projectCard, filtersHTML, bindFilters, theme } from "../main.js";
import { person, intro, summary, stats, logos, logoGroups, projects, experience, competencies, software } from "../data.js";
import { createModel } from "../model3d.js";

const steps = [
  ["Model", "Architecture, structure and MEP authored to the agreed level of detail."],
  ["Standardise", "Templates, families, naming and classification fixed before work starts."],
  ["Coordinate", "Services, structure and fit-out checked together in Navisworks and Revizto."],
  ["Resolve", "Clashes tracked, assigned and closed before anything reaches site."],
];

// resume project names that have a page of their own
const pageFor = (name) => projects.find((p) => name.toLowerCase().startsWith(p.title.toLowerCase().slice(0, 12)) || (name.includes("Mobility") && p.slug.includes("mobility")) || (name.includes("Guggenheim") && p.slug.includes("guggenheim")) || (name.includes("Kuwait") && p.slug.includes("kuwait")));

// columns (4-7) that leave the fullest last row
const cols = (n) => [5, 6, 7, 4].reduce((b, c) => ((n % c || c) > (n % b || b) ? c : b));

export default function home(main) {
  main.innerHTML = `
  <section class="hero" id="top" aria-label="Introduction">
    <div class="hero__canvas"><canvas id="model" aria-hidden="true"></canvas></div>
    <div class="hero__fade"></div>
    <div class="wrap hero__in">
      <h1 class="hero__name"><span>${person.first}</span><span class="accent">${person.last}</span></h1>
      <p class="hero__title">${person.title}</p>
      <div class="hero__row">
        <div class="hero__years"><b>${person.years}</b><span>years in BIM management</span></div>
        <p class="hero__intro">${intro}</p>
      </div>
      <div class="hero__cta">
        <a class="btn btn--primary" href="projects.html">View projects ${icon("arrowRight")}</a>
        <a class="btn btn--ghost" href="${person.cv}" download>${icon("download")} Download CV</a>
      </div>
    </div>
    <div class="hero__steps" aria-hidden="true">${steps.map(([t, d], i) => `<div class="hero__step${i ? "" : " is-on"}"><span class="label">0${i + 1}</span><b>${t}</b><p>${d}</p><i></i></div>`).join("")}</div>
    <div class="hero__scroll label" aria-hidden="true"><i></i>Scroll</div>
  </section>

  <section class="section" id="profile" aria-labelledby="profileTitle">
    <div class="wrap">
      <div class="profile">
        <div class="profile__portrait" data-reveal>${img(person.portrait, { size: "sm", alt: person.name })}</div>
        <div class="profile__text">
          <h2 class="label" id="profileTitle" style="margin-bottom:1.5rem">Profile</h2>
          ${summary.map((s, i) => `<p${i ? "" : ' class="big"'} data-reveal>${s}</p>`).join("")}
          <a class="link" href="about.html" style="margin-top:2rem" data-reveal>Full experience and CV ${icon("arrowRight")}</a>
        </div>
      </div>
      <div class="figures">${stats.map((s) => `<div class="figure" data-reveal><b data-count="${s.value}" data-suffix="${s.suffix}">${s.value}${s.suffix}</b><span>${s.label}</span></div>`).join("")}</div>
    </div>
  </section>

  <section class="section" id="work" aria-labelledby="workTitle">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h-lg" id="workTitle" data-reveal>Projects</h2>
        <p class="lead" data-reveal>Selected projects across workplace, culture, aviation, hospitality and exhibition. Each has its own page with the drawings, models, project team and my role.</p>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:2rem">${filtersHTML()}<a class="link" href="projects.html">Project index ${icon("arrowRight")}</a></div>
      <div class="pgrid">${projects.map((p, i) => projectCard(p, i % 5 === 0)).join("")}</div>
    </div>
  </section>

  <section class="section" id="experience" aria-labelledby="expTitle" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h-lg" id="expTitle" data-reveal>Experience</h2>
        <p class="lead" data-reveal>Five roles over ${person.years} years, from MEP modelling and teaching to facade systems, interior fit-out and company-wide BIM transformation.</p>
      </div>
      <div class="exp">
        <aside class="exp__panel" aria-hidden="true">
          <span class="label" style="color:#8a99a6">Career</span>
          <div class="exp__now">${experience.map((r, i) => `<div${i ? "" : ' class="is-on"'}><div class="exp__years">${r.from}<small>${r.to === "Present" ? "to present" : `to ${r.to}`}</small></div><h3>${r.title}</h3><p>${r.company}</p></div>`).join("")}</div>
          <div class="exp__rail">${experience.map(() => "<i></i>").join("")}</div>
        </aside>
        <div class="exp__list">${experience.map((r, i) => `
          <article class="role${i ? "" : " is-on"}">
            <div class="role__head"><b>${r.from} to ${r.to}</b><h3>${r.title}</h3><p>${r.company}</p></div>
            <p class="lead">${r.summary}</p>
            <h4>Responsibilities</h4>
            <ul class="ticks">${r.duties.map((d) => `<li>${d}</li>`).join("")}</ul>
            ${r.wins.length ? `<h4>Highlights</h4><ul class="ticks">${r.wins.map((d) => `<li>${d}</li>`).join("")}</ul>` : ""}
            <h4>Projects</h4>
            <div class="chips">${r.projects.map((name) => {
              const p = pageFor(name);
              return p ? `<a class="chip chip--link" href="projects/${p.slug}.html">${name} ${icon("arrowUpRight")}</a>` : `<span class="chip">${name}</span>`;
            }).join("")}</div>
            <p class="label" style="margin-top:1.5rem">${r.dates}</p>
          </article>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="expertise" aria-labelledby="skillsTitle" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h-lg" id="skillsTitle" data-reveal>Core expertise</h2>
        <p class="lead" data-reveal>The work I take ownership of on every project.</p>
      </div>
      <div class="skills" data-reveal>${competencies.map((c) => `<div class="skill"><div class="skill__img">${img(c.img, { size: "sm", alt: "" })}</div><h3>${c.title}</h3><p>${c.text}</p></div>`).join("")}</div>
      <div class="tools" data-reveal>
        <p class="label">Software</p>
        <div class="tools__list">${software.map((s) => `<span class="chip">${s}</span>`).join("")}</div>
      </div>
    </div>
  </section>

  <section class="section clients" id="clients" aria-labelledby="clientsTitle">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h-lg" id="clientsTitle" data-reveal>Clients, consultants and contractors</h2>
        <p class="lead" data-reveal>The organisations behind the projects I have modelled, detailed and coordinated.</p>
      </div>
      ${logoGroups.map((g) => `<div class="logo-row">
        <div class="logo-row__head" data-reveal><h3>${g.title}</h3><p class="label">${g.keys.length} logos</p>${g.also.length ? `<p class="logo-row__also">Also worked with: ${g.also.join(", ")}</p>` : ""}</div>
        <div class="logo-grid" style="--cols:${cols(g.keys.length)}">${g.keys.map((k) => `<div class="logo-card" data-reveal><img src="${logos[k].src}" alt="${logos[k].name}" loading="lazy"><span>${logos[k].name}</span></div>`).join("")}</div>
      </div>`).join("")}
    </div>
  </section>`;

  heroModel();
  bindFilters(main.querySelector("#work"));
  experienceScroll(main);
  counters(main);
}

/* ---------- Hero: the model builds on load, then scroll moves the camera through four steps ---------- */
function heroModel() {
  const canvas = document.getElementById("model");
  let m;
  try { m = createModel(canvas, theme()); } catch { canvas.remove(); return; }
  const { state, cam, render, setTheme } = m;
  addEventListener("themechange", (e) => setTheme(e.detail));

  // only draw while the (pinned) hero is on screen
  let pin = null;
  gsap.ticker.add((t) => scrollY < (pin ? pin.end : innerHeight) + 20 && render(t));

  if (reduced) return Object.assign(state, { grow: 1, mep: 1, mepGrow: 1, clash: 1 });

  // intro: tower builds floor by floor while the camera dollies in from far out
  gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 })
    .from(".hero__name span", { yPercent: 60, opacity: 0, duration: 1.3, stagger: 0.1 })
    .from(".hero__title, .hero__row, .hero__cta", { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.35)
    .from(".hero__step", { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.06, clearProps: "all" }, 0.6);
  gsap.to(state, { grow: 1, duration: 3, ease: "power3.inOut", delay: 0.2 });
  gsap.from(cam, { px: 40, py: 2, pz: 52, ty: 3, duration: 3.6, ease: "expo.out" });

  const keys = [
    { px: -12, py: 5, pz: 26, tx: 0, ty: 7.4, tz: 0 }, // standardise: low along the facade
    { px: -24, py: 15, pz: -6, tx: 0, ty: 8, tz: 0 }, // coordinate: side on, services visible
    { px: 10, py: 26, pz: -16, tx: 0, ty: 7, tz: 0 }, // resolve: high three-quarter over the clashes
  ];
  const stepEls = gsap.utils.toArray(".hero__step");
  const tl = gsap.timeline({
    defaults: { ease: "power1.inOut", duration: 1 },
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: () => `+=${innerHeight * (innerWidth < 900 ? 1.8 : 2.6)}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: (s) => {
        const pos = s.progress * 3;
        const on = Math.min(3, Math.round(pos));
        stepEls.forEach((el, i) => {
          el.classList.toggle("is-on", i === on);
          el.style.setProperty("--p", gsap.utils.clamp(0, 1, pos - i + 1));
        });
      },
    },
  })
    .to(cam, keys[0], 0)
    .to(state, { fins: 1.8, cols: 1.1 }, 0)
    .to(".hero__scroll", { opacity: 0, duration: 0.3 }, 0)
    .to(cam, keys[1], 1)
    .to(state, { mep: 1, mepGrow: 1, fins: 0.15, slab: 0.4, cols: 0.55, core: 0.6 }, 1)
    .to(cam, keys[2], 2)
    .to(state, { clash: 1, duration: 0.5, ease: "back.out(2)" }, 2.2);
  pin = tl.scrollTrigger;
}

/* ---------- Experience: sticky panel follows whichever role is in the middle of the screen ---------- */
function experienceScroll(main) {
  const roles = [...main.querySelectorAll(".role")];
  const now = [...main.querySelectorAll(".exp__now > div")];
  const rail = [...main.querySelectorAll(".exp__rail i")];
  const set = (i) => {
    roles.forEach((r, k) => r.classList.toggle("is-on", k === i));
    now.forEach((n, k) => n.classList.toggle("is-on", k === i));
  };
  roles.forEach((r, i) => ScrollTrigger.create({
    trigger: r,
    start: "top 55%",
    end: "bottom 55%",
    onToggle: (s) => s.isActive && set(i),
    onUpdate: (s) => rail[i].style.setProperty("--p", s.progress),
  }));
}

function counters(main) {
  if (reduced) return;
  main.querySelectorAll("[data-count]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.count, duration: 1.6, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => (el.textContent = Math.round(o.v) + el.dataset.suffix),
    });
  });
}
