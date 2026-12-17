// Active la couche d'animations (si JS absent, tout reste visible)
document.documentElement.classList.add("js");

/* ---- Éléments à révéler au défilement ---- */
const SELECTOR =
  ".title, .about-text, .card, .rings, .project-card, .center, .cv-box";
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

// Anneaux de progression (compétences)
function animateRings(container) {
  const CIRC = 326.7; // 2π·52
  container.querySelectorAll(".ring").forEach((ring) => {
    const target = Number(ring.dataset.value) || 0;
    const fg = ring.querySelector(".ring-fg");
    const num = ring.querySelector(".ring-num");
    if (fg) fg.style.strokeDashoffset = CIRC * (1 - target / 100);
    if (!num) return;
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      num.textContent = Math.round(target * eased) + "%";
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
        if (entry.target.classList.contains("rings")) {
          animateRings(entry.target);
        }
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );
  animated.forEach((el) => io.observe(el));
} else {
  animated.forEach((el) => el.classList.add("in-view"));
  document.querySelectorAll(".rings").forEach(animateRings);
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

/* ---- Inclinaison 3D des cartes au survol ---- */
if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  const TILT = 8;
  document.querySelectorAll(".card, .project-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        "perspective(700px) rotateY(" +
        px * TILT +
        "deg) rotateX(" +
        -py * TILT +
        "deg) translateY(-6px)";
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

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
