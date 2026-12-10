const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Efek mengetik di Home =====
const roles = ["Web Developer", "Mahasiswa Program Studi Sistem Informasi", "Pembelajar Teknologi"];
const typedEl = document.getElementById("typed");
let roleIndex = 0, charIndex = 0, deleting = false;
function type() {
  const word = roles[roleIndex];
  charIndex += deleting ? -1 : 1;
  typedEl.textContent = word.slice(0, charIndex);
  let delay = deleting ? 45 : 90;
  if (!deleting && charIndex === word.length) { deleting = true; delay = 1500; }
  else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
  setTimeout(type, delay);
}
if (reduceMotion) typedEl.textContent = roles[0]; else setTimeout(type, 900);

// ===== Navbar, progress bar, dan tombol ke atas saat scroll =====
const nav = document.querySelector(".site-nav");
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");
let ticking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
  nav.classList.toggle("scrolled", window.scrollY > 20);
  toTop.classList.toggle("show", window.scrollY > 600);
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

// ===== Muncul saat scroll, bar skill, dan angka hitung =====
function countUp(el) {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target; return; }
  const start = performance.now(), dur = 1400;
  (function step(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  })(start);
}
document.querySelectorAll(".skill").forEach((s) => s.style.setProperty("--w", s.dataset.level / 100));

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    const skill = entry.target.querySelector(".skill");
    if (skill) skill.classList.add("filled");
    io.unobserve(entry.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

const statsIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.querySelectorAll("[data-count]").forEach(countUp); statsIo.unobserve(e.target); }
  });
}, { threshold: 0.5 });
statsIo.observe(document.querySelector(".stats"));

// ===== Filter proyek dengan transisi halus =====
const chips = document.querySelectorAll(".chip");
const projects = document.querySelectorAll(".project");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    const filter = chip.dataset.filter;
    projects.forEach((p) => {
      const show = filter === "all" || p.dataset.cat === filter;
      if (show && p.classList.contains("gone")) {
        p.classList.remove("gone");
        requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove("fade")));
      } else if (!show && !p.classList.contains("gone")) {
        p.classList.add("fade");
        setTimeout(() => { if (p.classList.contains("fade")) p.classList.add("gone"); }, 350);
      }
    });
  });
});

// ===== Tutup menu mobile setelah link diklik =====
const navMenu = document.getElementById("navMenu");
document.querySelectorAll("#navMenu .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (navMenu.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
  });
});

// ===== Validasi form kontak =====
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  statusEl.textContent = "";
  statusEl.classList.remove("ok");
  let valid = true;
  form.querySelectorAll(".form-control").forEach((f) => {
    const ok = f.checkValidity() && f.value.trim() !== "";
    f.classList.toggle("is-invalid", !ok);
    if (!ok) valid = false;
  });
  if (valid) {
    // Demo: belum terhubung ke server. Ganti dengan Formspree/EmailJS jika perlu.
    statusEl.textContent = "Pesan terkirim. Terima kasih!";
    statusEl.classList.add("ok");
    form.reset();
  }
});

// ===== Tahun otomatis di footer =====
document.getElementById("year").textContent = new Date().getFullYear();
