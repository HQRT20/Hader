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
        title: "حاضرون أكاديمي — Haderon Academy | منظومة الأستاذ الجامعي الذكية",
        text: "تعرّف على تطبيق حاضرون أكاديمي (Haderon Academy) لإدارة حضور الطلبة والإنذارات وتصدير سجلات القسم.",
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

  // 5. Mouse-Tracking Glass Specular Spotlight (cards, callouts, workflow steps, requirements)
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".glass-card, .callout-box, .workflow-step, .req-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x}%`);
        card.style.setProperty("--my", `${y}%`);
      });
    });

    // 6. Enhanced True 3D Tilt + Dynamic Specular Glass Glare on Phone & Laptop Mockups
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const x = nx - 0.5;
        const y = ny - 0.5;
        el.style.transform = `perspective(1100px) rotateY(${x * 13}deg) rotateX(${-y * 10}deg) translateY(-5px)`;
        el.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "perspective(1100px) rotateY(0deg) rotateX(0deg) translateY(0px)";
      });
    });

    // 6b. 3D Parallax Depth Shift on Hero Floating Badges
    const heroStage = document.getElementById("heroPhoneStage");
    if (heroStage) {
      const badges = heroStage.querySelectorAll(".hero-float-badge");
      heroStage.addEventListener("mousemove", (e) => {
        const rect = heroStage.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
        badges.forEach((b, idx) => {
          const depth = 0.7 + idx * 0.35;
          b.style.setProperty("--px", `${(dx * depth).toFixed(1)}px`);
          b.style.setProperty("--py", `${(dy * depth).toFixed(1)}px`);
        });
      });
      heroStage.addEventListener("mouseleave", () => {
        badges.forEach((b) => {
          b.style.setProperty("--px", "0px");
          b.style.setProperty("--py", "0px");
        });
      });
    }
  }

  // 6c. Interactive 3D Ecosystem Sync Mode Switcher
  const ecoPanel = document.getElementById("eco3dPanel");
  const ecoDesc = document.getElementById("eco3dDesc");
  const ecoBtns = document.querySelectorAll(".eco-mode-btn");
  ecoBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      if (!ecoPanel || !mode) return;
      ecoBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      ecoPanel.setAttribute("data-sync-mode", mode);
      if (ecoDesc && btn.dataset.desc) {
        ecoDesc.textContent = btn.dataset.desc;
      }
    });
  });

  // 6d. Lightweight 3D Perspective Particle Constellation Canvas (zero dependencies, 60fps)
  const canvas3d = document.getElementById("bg3dCanvas");
  if (canvas3d && !prefersReducedMotion) {
    const ctx = canvas3d.getContext("2d");
    if (ctx) {
      let w = 0;
      let h = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const count = isTouchDevice ? 32 : 58;
      const focal = 420;
      const palette = [
        [52, 211, 153],  // emerald
        [96, 165, 250],  // blue
        [251, 191, 36],  // amber
      ];
      const nodes = Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 900,
        z: Math.random() * 800 + 120,
        vz: 0.32 + Math.random() * 0.45,
        c: palette[i % palette.length],
        r: 1.4 + Math.random() * 1.6,
      }));
      let mouseX = 0;
      let mouseY = 0;
      let targetX = 0;
      let targetY = 0;
      let animId = 0;

      function resize3d() {
        w = window.innerWidth;
        h = window.innerHeight;
        canvas3d.width = Math.floor(w * dpr);
        canvas3d.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize3d();
      window.addEventListener("resize", resize3d, { passive: true });

      if (!isTouchDevice) {
        window.addEventListener(
          "mousemove",
          (e) => {
            targetX = (e.clientX / Math.max(1, w) - 0.5) * 90;
            targetY = (e.clientY / Math.max(1, h) - 0.5) * 60;
          },
          { passive: true }
        );
      }

      function render3d() {
        if (document.hidden) {
          animId = requestAnimationFrame(render3d);
          return;
        }
        mouseX += (targetX - mouseX) * 0.04;
        mouseY += (targetY - mouseY) * 0.04;
        ctx.clearRect(0, 0, w, h);

        const projected = [];
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.z -= n.vz;
          if (n.z < 70) {
            n.z = 920;
            n.x = (Math.random() - 0.5) * 1400;
            n.y = (Math.random() - 0.5) * 900;
          }
          const scale = focal / n.z;
          const sx = w * 0.5 + (n.x - mouseX * 1.4) * scale;
          const sy = h * 0.5 + (n.y - mouseY * 1.4) * scale;
          const alpha = Math.max(0, Math.min(0.75, (1 - n.z / 950) * 0.85));
          projected.push({ sx, sy, scale, alpha, c: n.c, r: n.r });
        }

        // Draw subtle depth-faded 3D constellation edges
        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j];
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < 18500) {
              const lineAlpha = (1 - distSq / 18500) * Math.min(a.alpha, b.alpha) * 0.28;
              ctx.strokeStyle = `rgba(${a.c[0]}, ${a.c[1]}, ${a.c[2]}, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.stroke();
            }
          }
        }

        // Draw glowing 3D particles
        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          const rad = Math.max(0.8, p.r * p.scale * 1.15);
          ctx.fillStyle = `rgba(${p.c[0]}, ${p.c[1]}, ${p.c[2]}, ${p.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        animId = requestAnimationFrame(render3d);
      }

      animId = requestAnimationFrame(render3d);
      window.addEventListener("beforeunload", () => cancelAnimationFrame(animId));
    }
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

  // 10. Smooth FAQ Accordion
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
