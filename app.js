(() => {
  const WA = "6281125063456";
  let lang = "en";
  let selectedPack = "Single Drop-In";

  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke sculptural Pilates motion (SCULPT: breath-paced serif SplitText + opposing dual-portrait parallax)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    if (window.CustomEase) plugins.push(window.CustomEase);
    window.gsap.registerPlugin(...plugins);
    const breathEase = window.CustomEase ? window.CustomEase.create("sculptBreath", "0.16, 1, 0.3, 1") : "power3.out";
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: breathEase } });
    tl.from(".hero .eyebrow", { y: 12, opacity: 0, duration: 0.6, clearProps: "transform,opacity" }, 0);
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 108, duration: 0.95, stagger: 0.06, clearProps: "transform" }, 0.12);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.95, clearProps: "transform" }, 0.12);
    }
    tl.from(".hero-lead", { y: 18, opacity: 0, duration: 0.65, clearProps: "transform,opacity" }, 0.38)
      .from(".hero-cta > *", { y: 14, opacity: 0, duration: 0.55, stagger: 0.09, clearProps: "transform,opacity" }, 0.48)
      .from(".portrait-main", { y: 28, opacity: 0, duration: 0.95, clearProps: "transform,opacity" }, 0.18)
      .from(".portrait-side", { y: 42, opacity: 0, duration: 0.95, clearProps: "transform,opacity" }, 0.32);

    // Subtle opposing vertical drift on hero portraits during scroll
    window.gsap.to(".portrait-side", {
      y: -26, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.8 }
    });

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.85, ease: breathEase, clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".class-card", {
      y: 26, opacity: 0, duration: 0.7, stagger: 0.1, ease: breathEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".class-grid", start: "top 85%", once: true }
    });

    window.gsap.from(".studio-photos img", {
      y: 30, opacity: 0, duration: 0.75, stagger: 0.14, ease: breathEase, clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".studio-photos", start: "top 85%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  const menuBtn = document.getElementById("menuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  menuBtn?.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  });
  mobileDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileDrawer.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
    mobileDrawer.setAttribute("aria-hidden", "true");
  }));

  // Pack pills
  document.querySelectorAll(".pack-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPack = btn.dataset.pack || "Single Drop-In";
      document.querySelectorAll(".pack-btn").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // Class card shortcuts
  const sClass = document.getElementById("sClass");
  document.querySelectorAll(".select-class").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (sClass && btn.dataset.class) sClass.value = btn.dataset.class;
      document.getElementById("reserve")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  const dict = window.SITE_I18N || {};

  document.getElementById("sculptForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const cls = sClass?.value || "Foundations Reformer";
    const day = document.getElementById("sDay")?.value || "Monday";
    const slot = document.getElementById("sSlot")?.value || "Morning";
    const name = document.getElementById("sName")?.value.trim();
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, cls, selectedPack, day, slot) : [
      "Hi SCULPT Pilates Studio Canggu,",
      name ? `My name is ${name}. I'd like to book a reformer spot:` : "I'd like to book a reformer spot:",
      `Session: ${cls}`, `Pass: ${selectedPack}`, `Preferred time: ${day}, ${slot}`,
      "Could you confirm open spots and pricing? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}
})();
