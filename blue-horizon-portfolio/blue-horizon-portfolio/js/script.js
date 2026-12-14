"use strict";
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initNav() {
    const btn = document.querySelector(".burger"), nav = document.getElementById("nav");
    if (!btn || !nav) return;
    const set = open => { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", () => set(!nav.classList.contains("open")));
    nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }

  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) return items.forEach(i => i.classList.add("in"));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    items.forEach(i => io.observe(i));
  }

  function initTilt() {
    if (reduce || window.matchMedia("(hover: none)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach(el => {
      const base = el.classList.contains("frame") ? " rotate(4deg)" : "";
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(800px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)${base}`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  function initTransitions() {
    requestAnimationFrame(() => document.body.classList.add("ready"));
    window.addEventListener("pageshow", e => { if (e.persisted) document.body.classList.add("ready"); document.body.classList.remove("leave"); });
    if (reduce) return;
    document.querySelectorAll("a[href]").forEach(a => {
      const h = a.getAttribute("href");
      if (!h || !/^[\w-]+\.html$/.test(h) || a.target === "_blank") return;
      a.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); document.body.classList.add("leave");
        setTimeout(() => { window.location.href = h; }, 250);
      });
    });
  }

  function initParallax() {
    if (reduce) return;
    const orbs = document.querySelectorAll(".orb");
    window.addEventListener("mousemove", e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      orbs.forEach((o, i) => { o.style.translate = `${x * 30 * (i + 1)}px ${y * 30 * (i + 1)}px`; });
    }, { passive: true });
  }

  function initForm() {
    const form = document.getElementById("cform");
    if (!form) return;
    const status = document.getElementById("status");
    const rules = {
      n: v => v.trim().length < 2 ? "Please enter your name (min 2 characters)." : "",
      e: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address.",
      m: v => v.trim().length < 10 ? "Message must be at least 10 characters." : ""
    };
    const check = id => {
      const f = document.getElementById(id), msg = rules[id](f.value);
      form.querySelector(`[data-for="${id}"]`).textContent = msg;
      f.classList.toggle("bad", !!msg); f.setAttribute("aria-invalid", String(!!msg));
      return !msg;
    };
    Object.keys(rules).forEach(id => document.getElementById(id).addEventListener("blur", () => check(id)));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const ok = Object.keys(rules).map(check).every(Boolean);
      if (!ok) { status.textContent = "Please fix the highlighted fields."; return; }
      const subject = encodeURIComponent("Portfolio message from " + form.name.value.trim());
      const body = encodeURIComponent(form.message.value.trim() + "\n\nFrom: " + form.email.value.trim());
      status.textContent = "Form is valid. This demo does not send messages itself - opening your email app instead.";
      window.location.href = `mailto:your.email@example.com?subject=${subject}&body=${body}`;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNav(); initReveal(); initTilt(); initTransitions(); initParallax(); initForm();
  });
})();
