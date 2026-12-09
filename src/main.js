import "./styles.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { person, projects } from "./data.js";
import dims from "./dims.json";
import arrowUpRight from "@phosphor-icons/core/assets/regular/arrow-up-right.svg?raw";
import arrowRight from "@phosphor-icons/core/assets/regular/arrow-right.svg?raw";
import arrowLeft from "@phosphor-icons/core/assets/regular/arrow-left.svg?raw";
import caretDown from "@phosphor-icons/core/assets/regular/caret-down.svg?raw";
import x from "@phosphor-icons/core/assets/regular/x.svg?raw";
import download from "@phosphor-icons/core/assets/regular/download-simple.svg?raw";
import sun from "@phosphor-icons/core/assets/regular/sun.svg?raw";
import moon from "@phosphor-icons/core/assets/regular/moon.svg?raw";

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add("js");

export { gsap, ScrollTrigger };
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icons = { arrowUpRight, arrowRight, arrowLeft, caretDown, x, download, sun, moon };
export const icon = (n, cls = "") => icons[n].replace("<svg", `<svg aria-hidden="true" fill="currentColor" class="${cls}"`);

export const root = document.body.dataset.root || "";
export const page = document.body.dataset.page;
export const projectUrl = (p) => `${root}projects/${p.slug}.html`;
export const imgCount = (p) => p.sections.reduce((n, s) => n + s.imgs.length, 0) + p.credits.length;
const q = (s) => String(s).replace(/"/g, "&quot;");

/** <img> with intrinsic size so nothing shifts. size "sm" is <=960px, "lg" <=2400px. b_pNN ids are full portfolio boards. */
export function img(id, { size = "lg", alt = "", cls = "", eager = false } = {}) {
  const board = id.startsWith("b_");
  const [w, h] = dims[id] || [1600, 1000];
  const src = `${root}${board ? "boards" : "img"}/${size === "sm" ? "sm/" : ""}${board ? id.slice(2) : id}.webp`;
  const r = size === "sm" ? Math.min(1, 960 / Math.max(w, h)) : 1;
  return `<img src="${src}" width="${Math.round(w * r)}" height="${Math.round(h * r)}" alt="${q(alt)}"${cls ? ` class="${cls}"` : ""} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
export const ratio = (id) => { const [w, h] = dims[id] || [16, 10]; return w / h; };
export const lbAttrs = (id, cap) => `data-lb="${root}${id.startsWith("b_") ? `boards/${id.slice(2)}` : `img/${id}`}.webp" data-cap="${q(cap)}"`;

export function projectCard(p, wide = false) {
  return `<a class="pcard${wide ? " pcard--wide" : ""}" href="${projectUrl(p)}" data-sector="${p.sector}" data-reveal>
    <div class="pcard__media">${img(p.cover, { size: wide ? "lg" : "sm", alt: p.title })}<span class="pcard__tag">${p.sector}</span><span class="pcard__count">${imgCount(p)} images</span></div>
    <div class="pcard__body"><h3>${p.title}</h3><p>${p.role}</p><span class="pcard__go">${icon("arrowUpRight")}</span></div>
  </a>`;
}

export function filtersHTML() {
  const sectors = [...new Set(projects.map((p) => p.sector))];
  const btn = (s, n) => `<button aria-pressed="${s === "All"}" data-filter="${s}">${s}<sup>${n}</sup></button>`;
  return `<div class="filters" role="group" aria-label="Filter projects by sector">${btn("All", projects.length)}${sectors.map((s) => btn(s, projects.filter((p) => p.sector === s).length)).join("")}</div>`;
}
export function bindFilters(scope) {
  const buttons = scope.querySelectorAll("[data-filter]");
  buttons.forEach((b) => b.addEventListener("click", () => {
    buttons.forEach((o) => o.setAttribute("aria-pressed", o === b));
    const f = b.dataset.filter;
    scope.querySelectorAll(".pcard").forEach((c) => {
      const show = f === "All" || c.dataset.sector === f;
      c.classList.toggle("is-hidden", !show);
      if (show) gsap.fromTo(c, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
    });
    ScrollTrigger.refresh();
  }));
}

/* ---------------- Chrome: nav, mega menu, mobile menu, contact, lightbox ---------------- */
function navHTML() {
  const cur = (p) => (page === p ? ' aria-current="page"' : "");
  return `
  <header class="nav" id="nav">
    <div class="wrap nav__in">
      <a class="brand" href="${root}index.html" aria-label="${person.name}, home"><span class="brand__mark">AJ</span><span>${person.name}<small>${person.title}</small></span></a>
      <nav class="nav__links" aria-label="Main">
        <a href="${root}index.html"${cur("home")}>Home</a>
        <div class="nav__drop" id="drop">
          <button aria-expanded="false" aria-controls="mega"${page === "projects" || page === "project" ? ' aria-current="page"' : ""}>Projects ${icon("caretDown")}</button>
          <div class="mega" id="mega">
            <div class="mega__list">${projects.map((p, i) => `<a href="${projectUrl(p)}" data-i="${i}"><strong>${p.title}</strong><span>${p.sector}, ${p.location}</span></a>`).join("")}</div>
            <div class="mega__preview">${img(projects[0].cover, { size: "sm", alt: "" })}<p><strong>${projects[0].title}</strong>${projects[0].role}</p></div>
            <div class="mega__all"><span class="label">${projects.length} selected projects</span><a class="link" href="${root}projects.html">All projects ${icon("arrowRight")}</a></div>
          </div>
        </div>
        <a href="${root}index.html#experience">Experience</a>
        <a href="${root}about.html"${cur("about")}>About</a>
      </nav>
      <div class="nav__right">
        <button class="theme-btn" id="themeBtn" aria-label="Switch colour theme">${icon("moon", "i-moon")}${icon("sun", "i-sun")}</button>
        <a class="btn btn--primary" href="#contact">Contact</a>
        <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mmenu"><span></span><span></span></button>
      </div>
    </div>
  </header>
  <div class="mmenu" id="mmenu">
    <div class="mmenu__big"><a href="${root}index.html">Home</a><a href="${root}projects.html">Projects</a><a href="${root}index.html#experience">Experience</a><a href="${root}about.html">About</a></div>
    <div class="mmenu__projects">${projects.map((p) => `<a href="${projectUrl(p)}">${p.title}<span>${p.sector}</span></a>`).join("")}</div>
    <a class="btn btn--primary" href="#contact">Contact</a>
  </div>`;
}

function contactHTML() {
  return `
  <footer class="contact section" id="contact">
    <div class="contact__bg">${img("p03_03", { size: "sm", alt: "" })}</div>
    <div class="wrap contact__in">
      <p class="label" data-reveal>Contact</p>
      <h2 data-reveal style="margin-top:1rem">Let's build the next one together.</h2>
      <p class="lead" data-reveal>Happy to talk through any of the projects here, how a BIM team is set up, or what a standards roll-out looks like in practice.</p>
      <div class="contact__grid">
        <div><p class="label">Email</p><a href="mailto:${person.email}">${person.email}</a></div>
        <div><p class="label">Phone</p><a href="tel:${person.phone.replace(/\s/g, "")}">${person.phone}</a></div>
        <div><p class="label">LinkedIn</p><a href="${person.linkedin}" target="_blank" rel="noopener">${person.linkedinLabel}</a></div>
        <a class="btn btn--primary" href="${root}${person.cv}" download>${icon("download")} Download CV</a>
      </div>
      <div class="foot">
        <span>© ${new Date().getFullYear()} ${person.name}</span>
        <nav aria-label="Footer"><a href="${root}index.html">Home</a><a href="${root}projects.html">Projects</a><a href="${root}about.html">About</a></nav>
      </div>
    </div>
  </footer>
  <dialog class="lb" id="lb" aria-label="Image viewer">
    <div class="lb__top"><span id="lbCount"></span><button class="icon-btn" id="lbClose" aria-label="Close">${icon("x")}</button></div>
    <div class="lb__stage"><img id="lbImg" alt=""></div>
    <div class="lb__bottom"><button class="icon-btn" id="lbPrev" aria-label="Previous image">${icon("arrowLeft")}</button><p id="lbCap"></p><button class="icon-btn" id="lbNext" aria-label="Next image">${icon("arrowRight")}</button></div>
  </dialog>`;
}

document.body.insertAdjacentHTML("afterbegin", navHTML());
document.body.insertAdjacentHTML("beforeend", contactHTML());

/* ---------------- Theme ---------------- */
document.getElementById("themeBtn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
  dispatchEvent(new CustomEvent("themechange", { detail: next }));
});
export const theme = () => document.documentElement.dataset.theme || "light";

/* ---------------- Smooth scroll ---------------- */
export const lenis = reduced ? null : new Lenis({ lerp: 0.09 });
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const nav = document.getElementById("nav");
const drop = document.getElementById("drop");
const mmenu = document.getElementById("mmenu");
const burger = document.getElementById("burger");

function setMega(open) {
  drop.classList.toggle("is-open", open);
  drop.querySelector("button").setAttribute("aria-expanded", open);
}
function setMobile(open) {
  mmenu.classList.toggle("is-open", open);
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
  open ? lenis?.stop() : lenis?.start();
}
const closeMenus = () => { setMega(false); setMobile(false); };

document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href*='#']");
  if (a) {
    const [path, hash] = a.getAttribute("href").split("#");
    const here = !path || location.pathname.endsWith(path.replace(root, "").split("/").pop() || "index.html");
    if (hash && here && document.getElementById(hash)) {
      e.preventDefault();
      closeMenus();
      lenis ? lenis.scrollTo(`#${hash}`, { offset: -20, duration: 1.4 }) : document.getElementById(hash).scrollIntoView();
      return;
    }
  }
  if (!e.target.closest("#drop")) setMega(false);
});
drop.querySelector("button").addEventListener("click", () => setMega(!drop.classList.contains("is-open")));
drop.addEventListener("mouseenter", () => matchMedia("(hover: hover)").matches && setMega(true));
drop.addEventListener("mouseleave", () => matchMedia("(hover: hover)").matches && setMega(false));
burger.addEventListener("click", () => setMobile(!mmenu.classList.contains("is-open")));
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenus());

// mega preview follows the hovered project
const prevImg = drop.querySelector(".mega__preview img");
const prevText = drop.querySelector(".mega__preview p");
drop.querySelectorAll(".mega__list a").forEach((a) => a.addEventListener("mouseenter", () => {
  const p = projects[a.dataset.i];
  prevImg.src = `${root}img/sm/${p.cover}.webp`;
  prevText.innerHTML = `<strong>${p.title}</strong>${p.role}`;
}));

// solid nav after the top, hidden while scrolling down
let lastY = 0;
const onScroll = (y) => {
  nav.classList.toggle("is-solid", y > 40);
  nav.classList.toggle("is-hidden", y > lastY && y > 400 && !drop.classList.contains("is-open"));
  lastY = y;
};
lenis ? lenis.on("scroll", (l) => onScroll(l.scroll)) : addEventListener("scroll", () => onScroll(scrollY), { passive: true });

/* ---------------- Reveal on scroll ---------------- */
export function reveals(scope = document) {
  const els = scope.querySelectorAll("[data-reveal]");
  if (reduced) return gsap.set(els, { opacity: 1, y: 0 });
  ScrollTrigger.batch(els, {
    start: "top 90%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.07, overwrite: true }),
  });
}

/* ---------------- Lightbox: every [data-lb] on the page is one sequence ---------------- */
const lb = document.getElementById("lb");
const lbImg = document.getElementById("lbImg");
let lbList = [], lbIdx = 0;
function lbShow(i) {
  lbIdx = (i + lbList.length) % lbList.length;
  const it = lbList[lbIdx];
  lbImg.src = it.src;
  lbImg.alt = it.cap;
  document.getElementById("lbCap").textContent = it.cap;
  document.getElementById("lbCount").textContent = `${lbIdx + 1} / ${lbList.length}`;
  gsap.fromTo(lbImg, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.45, ease: "expo.out" });
}
export function bindLightbox() {
  const items = [...document.querySelectorAll("[data-lb]")];
  lbList = items.map((el) => ({ src: el.dataset.lb, cap: el.dataset.cap }));
  items.forEach((el, i) => el.addEventListener("click", () => { lb.showModal(); lenis?.stop(); lbShow(i); }));
}
lb.addEventListener("close", () => lenis?.start());
document.getElementById("lbClose").onclick = () => lb.close();
document.getElementById("lbPrev").onclick = () => lbShow(lbIdx - 1);
document.getElementById("lbNext").onclick = () => lbShow(lbIdx + 1);
lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbShow(lbIdx - 1); if (e.key === "ArrowRight") lbShow(lbIdx + 1); });
lb.addEventListener("click", (e) => e.target.classList.contains("lb__stage") && lb.close());

/* ---------------- Boot ---------------- */
const modules = {
  home: () => import("./pages/home.js"),
  projects: () => import("./pages/projects.js"),
  project: () => import("./pages/project.js"),
  about: () => import("./pages/about.js"),
};
modules[page]?.().then((m) => {
  m.default(document.getElementById("main"));
  reveals();
  bindLightbox();
  if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 300);
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
});
