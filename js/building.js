/**
 * What I'm Building — Danish Architectural Sine-Wave Progression
 * Scroll-Driven Liquid Dasharray & Station Coordinates Scrub Engine
 * Pure Vanilla JavaScript · 60fps GPU Hardware Accelerated
 */
(function () {
  "use strict";

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  let isInitialized = false;

  function initBuildingTimeline() {
    if (isInitialized) return;
    isInitialized = true;

    const section = document.getElementById("building");
    if (!section) return;

    const path = section.querySelector(".js-building-path");
    const nodes = Array.from(section.querySelectorAll(".js-building-node"));
    const stations = Array.from(section.querySelectorAll(".js-building-station"));

    const isReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const STATION_METRICS = [
      { threshold: 0.02, isAbove: true },
      { threshold: 0.398, isAbove: false },
      { threshold: 0.514, isAbove: true },
      { threshold: 0.602, isAbove: false },
      { threshold: 0.660, isAbove: true },
      { threshold: 0.980, isAbove: false }
    ];

    if (isReduced) {
      if (path) path.setAttribute("stroke-dasharray", "1 1");
      nodes.forEach(function (n) {
        n.classList.add("is-active");
      });
      stations.forEach(function (s) {
        const inner = s.querySelector(".station-inner");
        if (inner) {
          inner.style.opacity = "1";
          inner.style.transform = "none";
        }
      });
      return;
    }

    let targetProgress = 0;
    let currentProgress = 0;
    let isTicking = false;

    function calculateProgress() {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const start = viewportHeight * 0.80;
      const distance = rect.height * 0.75 + viewportHeight * 0.35;

      if (distance <= 0) return 0;
      const raw = (start - rect.top) / distance;
      return Math.max(0, Math.min(1, raw));
    }

    function render() {
      // Lerp for 60fps fluid scrubbing
      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }

      // 1. Scrub SVG sine wave path stroke-dasharray
      if (path) {
        path.setAttribute("stroke-dasharray", currentProgress.toFixed(4) + " 1");
      }

      // 2. Scrub station nodes & callout cards
      STATION_METRICS.forEach(function (metric, idx) {
        const node = nodes[idx];
        const station = stations[idx];
        const t = metric.threshold;

        // Circle Node trigger
        if (node) {
          if (currentProgress >= t - 0.015) {
            node.classList.add("is-active");
          } else {
            node.classList.remove("is-active");
          }
        }

        // Station Card opacity & translateY transition
        if (station) {
          const inner = station.querySelector(".station-inner");
          if (inner) {
            const windowSpan = 0.055;
            const cardProgress = Math.max(0, Math.min(1, (currentProgress - (t - 0.015)) / windowSpan));
            inner.style.opacity = cardProgress.toFixed(4);
            const yOffset = (1 - cardProgress) * (metric.isAbove ? 8 : -8);
            inner.style.transform = "translateY(" + yOffset.toFixed(2) + "px)";
          }
        }
      });

      // Continue animation loop if still lerping
      if (Math.abs(targetProgress - currentProgress) > 0.0005) {
        requestAnimationFrame(render);
      } else {
        isTicking = false;
      }
    }

    function onScrollOrResize() {
      targetProgress = calculateProgress();
      updateThemeOnScroll();
      if (!isTicking) {
        isTicking = true;
        requestAnimationFrame(render);
      }
    }

    // Attach passive listeners
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    // Initial calculation
    targetProgress = calculateProgress();
    currentProgress = targetProgress;
    render();

    // --------------------------------------------------------------------------
    // White -> Black -> White Continuous Scroll-Scrub Engine
    // 60fps / 120fps direct hardware scrub: dark screen smoothly comes with scroll
    // and returns to white with scroll, with zero timer lag or abrupt jumping.
    // --------------------------------------------------------------------------
    var BODY_DARK_CLASS = "is-dark";

    // #canvas follows #building and should stay dark too
    var canvasSection = document.getElementById("canvas");

    function updateThemeOnScroll() {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;

      // Use combined bottom of #building + #canvas for exit ramp
      // so dark zone extends through both sections
      var darkBottom = rect.bottom;
      if (canvasSection) {
        var cRect = canvasSection.getBoundingClientRect();
        darkBottom = Math.max(rect.bottom, cRect.bottom);
      }

      // 1. Enter from bottom: darkens as #building scrolls up into viewport
      var enterStart = vh * 0.90;
      var enterEnd = vh * 0.20;
      var enterProgress = clamp((enterStart - rect.top) / (enterStart - enterEnd), 0, 1);

      // 2. Exit to top: lightens as combined dark zone scrolls up out of viewport
      var exitStart = vh * 0.85;
      var exitEnd = vh * 0.15;
      var exitProgress = clamp((darkBottom - exitEnd) / (exitStart - exitEnd), 0, 1);

      // Raw darkness factor: 0.0 (pure white) to 1.0 (pure black)
      var rawDarkness = Math.min(enterProgress, exitProgress);

      // Smooth cosine curve for velvet-soft optical ease
      var k = 0.5 - 0.5 * Math.cos(rawDarkness * Math.PI);

      // Exact color interpolation:
      // White: rgb(255, 255, 255) / text rgb(18, 18, 19)
      // Dark:  rgb(1, 1, 1)       / text rgb(255, 255, 255)
      var bgVal = Math.round(255 + (1 - 255) * k);
      var textVal = Math.round(18 + (255 - 18) * k);
      var mutedR = Math.round(100 + (148 - 100) * k);
      var mutedG = Math.round(116 + (163 - 116) * k);
      var mutedB = Math.round(139 + (184 - 139) * k);
      var borderAlpha = (0.08 + 0.08 * k).toFixed(3);

      var bgRgb = "rgb(" + bgVal + "," + bgVal + "," + bgVal + ")";
      var textRgb = "rgb(" + textVal + "," + textVal + "," + textVal + ")";
      var mutedRgb = "rgb(" + mutedR + "," + mutedG + "," + mutedB + ")";
      var borderRgb = "rgba(" + (k > 0.5 ? "255,255,255," : "0,0,0,") + borderAlpha + ")";

      // Update CSS custom properties and background colors on both documentElement and body
      var rootStyle = document.documentElement.style;
      var bodyStyle = document.body.style;

      rootStyle.setProperty("--page-bg", bgRgb);
      rootStyle.setProperty("--page-text", textRgb);
      rootStyle.setProperty("--page-muted", mutedRgb);
      rootStyle.setProperty("--border-subtle", borderRgb);

      bodyStyle.setProperty("--page-bg", bgRgb);
      bodyStyle.setProperty("--page-text", textRgb);
      bodyStyle.setProperty("--page-muted", mutedRgb);
      bodyStyle.setProperty("--border-subtle", borderRgb);

      bodyStyle.backgroundColor = bgRgb;
      bodyStyle.color = textRgb;
      rootStyle.backgroundColor = bgRgb;
      rootStyle.color = textRgb;

      // Synchronize .is-dark class at 50% midpoint for icons, logo & cursor
      var isDark = k > 0.5;
      if (isDark !== document.body.classList.contains(BODY_DARK_CLASS)) {
        if (isDark) {
          document.body.classList.add(BODY_DARK_CLASS);
        } else {
          document.body.classList.remove(BODY_DARK_CLASS);
        }
      }
    }

    // Initial theme check
    updateThemeOnScroll();

    // Connect Dossier Quick Jump Links to Selected Works Folders
    const dossierLinks = section.querySelectorAll(".js-dossier-jump");
    dossierLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        const folderTarget = link.getAttribute("data-target-folder");
        if (!folderTarget) return;

        const targetFolderEl = document.querySelector('.folder-card[data-folder="' + folderTarget + '"]');
        if (targetFolderEl) {
          setTimeout(function () {
            targetFolderEl.click();
          }, 400);
        }
      });
    });
  }

  window.initBuildingTimeline = initBuildingTimeline;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBuildingTimeline);
  } else {
    initBuildingTimeline();
  }
})();
