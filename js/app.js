// Active la couche d'animations (si JS absent, tout reste visible)
document.documentElement.classList.add("js");

/* ---- Éléments à révéler au défilement ---- */
const SELECTOR =
  ".title, .about-text, .card, .card-skills, .project-card, .center, .form, .form-sub, form .element";
const animated = Array.from(document.querySelectorAll(SELECTOR));

// Marque + léger décalage (stagger) entre voisins
const counters = new Map();
animated.forEach((el) => {
  el.setAttribute("data-animate", "");
  const parent = el.parentElement;
  const i = counters.get(parent) || 0;
  el.style.transitionDelay = i * 0.09 + "s";
  counters.set(parent, i + 1);
});

function animateSkills(container) {
  container.querySelectorAll(".card-element").forEach((row) => {
    const bar = row.querySelector("progress");
    const span = row.querySelector("span");
    if (!bar) return;
    const target = Number(bar.getAttribute("value")) || 0;
    const duration = 1200;
    const start = performance.now();
    bar.value = 0;
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(target * eased);
      bar.value = val;
      if (span) span.textContent = val + "%";
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

if ("IntersectionObserver" in window && animated.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        if (entry.target.classList.contains("card-skills")) {
          animateSkills(entry.target);
        }
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );
  animated.forEach((el) => io.observe(el));
} else {
  animated.forEach((el) => el.classList.add("in-view"));
  document.querySelectorAll(".card-skills").forEach(animateSkills);
}

/* ---- Header compact + scroll-spy + retour en haut + parallax ---- */
const header = document.querySelector(".header");
const imgWrap = document.querySelector(".img-font");
const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const spyLinks = Array.from(
  document.querySelectorAll('.nav-links a[href^="#"]')
);
const spySections = spyLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

const toTop = document.createElement("button");
toTop.className = "to-top";
toTop.setAttribute("aria-label", "Revenir en haut");
toTop.innerHTML = "&#8593;";
document.body.appendChild(toTop);
toTop.addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
);

function onScroll() {
  const y = window.scrollY;
  if (header) header.classList.toggle("scrolled", y > 20);
  toTop.classList.toggle("show", y > 400);

  if (imgWrap && !reduceMotion && y < 700) {
    imgWrap.style.transform = "translateY(" + y * 0.12 + "px)";
  }

  let current = "";
  spySections.forEach((sec) => {
    if (y >= sec.offsetTop - 120) current = "#" + sec.id;
  });
  spyLinks.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === current)
  );
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---- Menu hamburger (mobile) ---- */
const hamburger = document.getElementById("hamburger");
const navLinks = document.querySelector(".nav-links");

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
    });
  });
}
