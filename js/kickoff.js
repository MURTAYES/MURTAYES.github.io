/**
 * KickOff Arena — Digital Revo Architecture Interaction Engine
 * Pure Vanilla JavaScript · 60fps GPU Hardware Accelerated
 * Zero External Dependencies · Offline Capable
 */
(function () {
  "use strict";

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function initKickoff() {
    const page = document.getElementById("project-kickoff");
    if (!page) return;

    const scrollContainer = page.closest(".cs-article") || page;
    const isReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Ink Word Reveal Animation
    const inkWords = Array.from(page.querySelectorAll("[data-ink-word]"));
    const statementSec = page.querySelector(".rv-statement");

    function updateInkWords() {
      if (!statementSec || !inkWords.length || isReduced) {
        inkWords.forEach((w) => (w.style.opacity = "1"));
        return;
      }
      const sRect = statementSec.getBoundingClientRect();
      const cRect = scrollContainer.getBoundingClientRect();
      const relativeTop = sRect.top - cRect.top;
      const vh = cRect.height || window.innerHeight;

      // Reveal progress 0 to 1
      const progress = clamp((vh * 0.85 - relativeTop) / (vh * 0.5), 0, 1);
      const totalWords = inkWords.length;

      inkWords.forEach((word, idx) => {
        const threshold = idx / totalWords;
        if (progress >= threshold) {
          word.style.opacity = "1";
        } else {
          word.style.opacity = "0.16";
        }
      });
    }

    // 2. Hero Reel FLIP Scroll Morph
    const heroReelSlot = page.querySelector(".rv-hero-reel-slot");
    const wideMedia = page.querySelector(".rv-wide-media");
    const reelFrame = page.querySelector(".rv-reel-frame");

    let slotRect = null;
    let wideRect = null;

    function measureReel() {
      if (!heroReelSlot || !wideMedia || !reelFrame) return;
      slotRect = heroReelSlot.getBoundingClientRect();
      wideRect = wideMedia.getBoundingClientRect();
    }

    function updateReelMorph() {
      if (!heroReelSlot || !wideMedia || !reelFrame || isReduced) return;
      if (window.innerWidth < 960) {
        reelFrame.style.transform = "none";
        reelFrame.style.width = "100%";
        reelFrame.style.height = "auto";
        return;
      }

      const cRect = scrollContainer.getBoundingClientRect();
      const reelStage = page.querySelector(".rv-reel-stage");
      if (!reelStage) return;

      const stageRect = reelStage.getBoundingClientRect();
      const relativeTop = stageRect.top - cRect.top;
      const stageHeight = stageRect.height;

      // Scroll progress from 0 (nestled in hero slot) to 1 (full width in wide-media)
      const scrollProgress = clamp(-relativeTop / (stageHeight * 0.55), 0, 1);

      if (slotRect && wideRect) {
        const deltaX = (slotRect.left - wideRect.left) * (1 - scrollProgress);
        const deltaY = (slotRect.top - wideRect.top) * (1 - scrollProgress);
        const scaleX = 1 - (1 - slotRect.width / wideRect.width) * (1 - scrollProgress);

        reelFrame.style.transform = `translate3d(${deltaX.toFixed(1)}px, ${deltaY.toFixed(1)}px, 0px) scale(${scaleX.toFixed(3)})`;
        reelFrame.style.transformOrigin = "top left";
      }
    }

    // 3. Scroll Effect for Featured Showcase Cards
    const showcaseCards = Array.from(page.querySelectorAll(".js-showcase-card"));

    function updateShowcaseCards() {
      if (!showcaseCards.length || isReduced) return;
      const cRect = scrollContainer.getBoundingClientRect();
      const vh = cRect.height || window.innerHeight;

      showcaseCards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        const relativeTop = rect.top - cRect.top;

        // Progress from when card enters viewport bottom to when it leaves top (0 to 1)
        const progress = clamp((vh - relativeTop) / (vh + rect.height), 0, 1);

        // Subtle staggered parallax shift: outer cards shift slightly relative to center
        const shifts = [-16, 0, 16];
        const yShift = (progress - 0.5) * shifts[idx];

        // Kinetic elevation curve
        const scale = 0.97 + Math.sin(progress * Math.PI) * 0.03;

        // Parallax depth on inner image
        const img = card.querySelector(".rv-project-media img");
        if (img) {
          const imgY = (progress - 0.5) * -20;
          img.style.transform = `scale(1.06) translateY(${imgY.toFixed(1)}px)`;
        }

        card.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      });
    }

    // 4. 4-Step Process Timeline
    const processSec = page.querySelector(".rv-process");
    const stepNodes = Array.from(page.querySelectorAll(".rv-step-node"));

    function updateProcessTimeline() {
      if (!processSec || !stepNodes.length) return;
      const pRect = processSec.getBoundingClientRect();
      const cRect = scrollContainer.getBoundingClientRect();
      const relativeTop = pRect.top - cRect.top;
      const vh = cRect.height || window.innerHeight;

      const progress = clamp((vh * 0.7 - relativeTop) / (pRect.height * 0.7), 0, 1);
      const activeIdx = Math.min(3, Math.floor(progress * 4));

      stepNodes.forEach((node, idx) => {
        if (idx <= activeIdx) {
          node.classList.add("active");
        } else {
          node.classList.remove("active");
        }
      });
    }

    // 5. Cover Image Parallax Expand
    const coverImage = page.querySelector(".rv-cover-image img");
    function updateCoverParallax() {
      if (!coverImage || isReduced) return;
      const cRect = scrollContainer.getBoundingClientRect();
      const imgRect = coverImage.getBoundingClientRect();
      const relativeTop = imgRect.top - cRect.top;
      const vh = cRect.height || window.innerHeight;

      const progress = clamp(1 - relativeTop / vh, 0, 1);
      const scale = 1 + progress * 0.06;
      coverImage.style.transform = `scale(${scale.toFixed(3)})`;
    }

    // Single Animation Frame Tick
    let isTicking = false;
    function onScroll() {
      if (isTicking) return;
      isTicking = true;
      requestAnimationFrame(() => {
        updateInkWords();
        updateReelMorph();
        updateShowcaseCards();
        updateProcessTimeline();
        updateCoverParallax();
        isTicking = false;
      });
    }

    // Event Listeners
    scrollContainer.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      measureReel();
      onScroll();
    });

    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        measureReel();
        onScroll();
      }).observe(page);
    }

    // Initial pass
    setTimeout(() => {
      measureReel();
      onScroll();
    }, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initKickoff);
  } else {
    initKickoff();
  }
})();
