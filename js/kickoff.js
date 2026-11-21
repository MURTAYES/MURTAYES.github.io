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

    // 1. Header Sticky Scroll State
    const header = page.querySelector(".rv-header");
    function updateHeader() {
      if (!header) return;
      const st = scrollContainer.scrollTop || window.scrollY || 0;
      if (st > 24) {
        header.classList.add("rv-is-scrolled");
      } else {
        header.classList.remove("rv-is-scrolled");
      }
    }

    // 2. Ink Word Reveal Animation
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

    // 3. Hero Reel FLIP Scroll Morph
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

    // 4. Pinned Horizontal Insights Scroll
    const pinSpacer = page.querySelector(".rv-pin-spacer");
    const insightsTrack = page.querySelector(".rv-insights-track");

    function updateInsightsScroll() {
      if (!pinSpacer || !insightsTrack || isReduced) return;
      const pRect = pinSpacer.getBoundingClientRect();
      const cRect = scrollContainer.getBoundingClientRect();
      const relativeTop = pRect.top - cRect.top;
      const maxScroll = pRect.height - cRect.height;

      if (maxScroll <= 0) return;

      const progress = clamp(-relativeTop / maxScroll, 0, 1);
      const trackWidth = insightsTrack.scrollWidth;
      const viewportWidth = cRect.width;
      const travel = Math.max(0, trackWidth - viewportWidth + 60);

      const tx = -progress * travel;
      insightsTrack.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
    }

    // 5. 4-Step Process Timeline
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

    // 6. Cover Image Parallax Expand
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
        updateHeader();
        updateInkWords();
        updateReelMorph();
        updateInsightsScroll();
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
