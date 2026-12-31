// ═══════════════════════════════════════════════════════════════════════════
// HADER (حاضر) — Hardened, Glitch-Free Interactions & Animations
// Zero innerHTML, safe clipboard/share fallbacks, reduced-motion aware
// ═══════════════════════════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  // 1. Scroll Progress Bar & Active Nav Link
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");

  function updateScrollUI() {
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 220) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Downward Morphing Lines -> Reveal Latest News & Share Site Dropdown
  const shareWrap = document.getElementById("shareMorphWrap");
  const morphBtn = document.getElementById("morphLinesBtn");
  const openNewsBtn = document.getElementById("openNewsBtn");
  const newsModal = document.getElementById("newsModal");
  const newsCloseBtn = document.getElementById("newsCloseBtn");
  const shareSiteBtn = document.getElementById("shareSiteBtn");
  const shareSiteLabel = document.getElementById("shareSiteLabel");
  let shareResetTimer = null;

  function closeShareDrawer() {
    if (!shareWrap || !morphBtn) return;
    shareWrap.classList.remove("expanded");
    morphBtn.setAttribute("aria-expanded", "false");
  }

  function openNewsModal() {
    if (!newsModal) return;
    closeShareDrawer();
    newsModal.classList.add("open");
    newsModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeNewsModal() {
    if (!newsModal) return;
    newsModal.classList.remove("open");
    newsModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (openNewsBtn) {
    openNewsBtn.addEventListener("click", openNewsModal);
  }
  if (newsCloseBtn) {
    newsCloseBtn.addEventListener("click", closeNewsModal);
  }
  if (newsModal) {
    newsModal.addEventListener("click", (e) => {
      if (e.target === newsModal) closeNewsModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && newsModal.classList.contains("open")) {
        closeNewsModal();
      }
    });
  }

  if (shareWrap && morphBtn) {
    morphBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = shareWrap.classList.toggle("expanded");
      morphBtn.setAttribute("aria-expanded", String(isExpanded));
    });

    document.addEventListener("click", (e) => {
      if (!shareWrap.contains(e.target) && shareWrap.classList.contains("expanded")) {
        closeShareDrawer();
      }
    });
  }

  function flashShareLabel(text) {
    if (!shareSiteLabel) return;
    if (shareResetTimer) clearTimeout(shareResetTimer);
    shareSiteLabel.textContent = text;
    shareResetTimer = setTimeout(() => {
      shareSiteLabel.textContent = "مشاركة الموقع";
    }, 2000);
  }

  function copyFallback(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  if (shareSiteBtn && shareSiteLabel) {
    shareSiteBtn.addEventListener("click", async () => {
      const url = window.location.href;
      const shareData = {
        title: "حاضر — Hader | منظومة الأستاذ الجامعي الذكية",
        text: "تعرّف على تطبيق حاضر (Hader) لإدارة حضور الطلبة والإنذارات وتصدير سجلات القسم.",
        url,
      };
      try {
        if (navigator.share && url.startsWith("http")) {
          await navigator.share(shareData);
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          flashShareLabel("تم نسخ الرابط ✓");
          return;
        }
        if (copyFallback(url)) {
          flashShareLabel("تم نسخ الرابط ✓");
        }
      } catch (err) {
        if (err && err.name === "AbortError") return; // User cancelled native share
        if (copyFallback(url)) {
          flashShareLabel("تم نسخ الرابط ✓");
        }
      }
    });
  }

  // 3. Scroll Reveal Observer (with safe fallback if unsupported)
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 4. Animated Stat Counters
  const statNums = document.querySelectorAll(".stat-num");
  function showFinalStat(el) {
    const target = parseInt(el.dataset.target || "0", 10);
    const suffix = el.dataset.suffix || "";
    el.textContent = `${target}${suffix}`;
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const statObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.target || "0", 10);
          const suffix = el.dataset.suffix || "";
          const duration = 850;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          statObs.unobserve(el);
        });
      },
      { threshold: 0.45 }
    );
    statNums.forEach((el) => statObs.observe(el));
  } else {
    statNums.forEach(showFinalStat);
  }

  // 5. Mouse-Tracking Glass Specular Spotlight (desktop pointer only)
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x}%`);
        card.style.setProperty("--my", `${y}%`);
      });
    });

    // 6. Subtle 3D Tilt on Phone Mockups
    document.querySelectorAll("[data-tilt]").forEach((phone) => {
      phone.addEventListener("mousemove", (e) => {
        const rect = phone.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        phone.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      phone.addEventListener("mouseleave", () => {
        phone.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0px)";
      });
    });
  }

  // 7. Hero Phone Interactive Screen Switcher (race-condition safe)
  const heroImg = document.getElementById("heroPhoneImg");
  const switchBtns = document.querySelectorAll(".switch-btn");
  let switchTimer = null;

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextSrc = btn.dataset.img;
      if (!heroImg || !nextSrc) return;
      if (switchTimer) clearTimeout(switchTimer);
      switchBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      heroImg.style.opacity = "0.25";
      switchTimer = setTimeout(() => {
        heroImg.src = nextSrc;
        heroImg.style.opacity = "1";
        const heroPhone = heroImg.closest(".zoomable-phone");
        if (heroPhone && btn.dataset.caption) {
          heroPhone.dataset.lightboxCaption = btn.dataset.caption;
        }
      }, 150);
    });
  });

  // 8. Fullscreen Glass Lightbox for Phone Screenshots
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".zoomable-phone").forEach((phone) => {
    phone.addEventListener("click", () => {
      phone.style.transform = "";
      const img = phone.querySelector("img");
      if (img && img.src) {
        openLightbox(img.src, phone.dataset.lightboxCaption || img.alt);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeShareDrawer();
    }
  });

  // 9. Slide-Level Interactive Screen Switchers (Attendance/Review, Penalties/Stats)
  document.querySelectorAll(".slide-screen-switcher").forEach((switcher) => {
    const targetId = switcher.dataset.targetImg;
    const targetImg = targetId ? document.getElementById(targetId) : null;
    const pinsId = switcher.dataset.targetPins;
    const targetPins = pinsId ? document.getElementById(pinsId) : null;
    const btns = switcher.querySelectorAll(".slide-switch-btn");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!targetImg || !btn.dataset.img) return;
        btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        targetImg.style.opacity = "0.25";
        setTimeout(() => {
          targetImg.src = btn.dataset.img;
          targetImg.style.opacity = "1";
          const phone = targetImg.closest(".zoomable-phone");
          if (phone && btn.dataset.caption) {
            phone.dataset.lightboxCaption = btn.dataset.caption;
          }
          if (targetPins) {
            targetPins.style.opacity = btn.dataset.hidePins === "true" ? "0" : "1";
          }
        }, 140);
      });
    });
  });

  // 10. Presentation Slide Deck Mode (Prev/Next + Arrow Keys + Fullscreen)
  const slideList = Array.from(document.querySelectorAll("main section[id]"));
  const presPrevBtn = document.getElementById("presPrevBtn");
  const presNextBtn = document.getElementById("presNextBtn");
  const presCounter = document.getElementById("presCounter");
  const presFullscreenBtn = document.getElementById("presFullscreenBtn");

  function getCurrentSlideIndex() {
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    );
    if (slideList.length > 0 && scrollTop + window.innerHeight >= docHeight - 60) {
      return slideList.length - 1;
    }
    let idx = 0;
    const triggerY = scrollTop + Math.min(280, window.innerHeight * 0.35);
    slideList.forEach((sec, i) => {
      if (triggerY >= sec.offsetTop) idx = i;
    });
    return idx;
  }

  function updatePresCounter() {
    if (!presCounter || slideList.length === 0) return;
    const idx = getCurrentSlideIndex();
    presCounter.textContent = `${idx + 1} / ${slideList.length}`;
  }

  function goToSlide(index) {
    if (slideList.length === 0) return;
    const clamped = Math.max(0, Math.min(slideList.length - 1, index));
    slideList[clamped].scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  window.addEventListener("scroll", updatePresCounter, { passive: true });
  updatePresCounter();

  if (presPrevBtn) presPrevBtn.addEventListener("click", () => goToSlide(getCurrentSlideIndex() - 1));
  if (presNextBtn) presNextBtn.addEventListener("click", () => goToSlide(getCurrentSlideIndex() + 1));

  if (presFullscreenBtn) {
    presFullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    const modalOpen =
      (newsModal && newsModal.classList.contains("open")) ||
      (lightbox && lightbox.classList.contains("open"));
    if (modalOpen) return;
    if (e.target && ["INPUT", "TEXTAREA", "BUTTON"].includes(e.target.tagName)) return;

    if (e.key === "PageDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(getCurrentSlideIndex() + 1);
    } else if (e.key === "PageUp" || e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(getCurrentSlideIndex() - 1);
    }
  });

  // 11. Smooth FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
});
