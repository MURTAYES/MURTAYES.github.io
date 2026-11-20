/**
 * Featured Projects & Tactile Folder Showcase
 * Pure Vanilla JavaScript Controller
 * Zero Dependencies / Zero CDNs
 */

(() => {
  'use strict';

  function initProjectsShowcase() {
    const section = document.getElementById('projects');
    if (!section) return;

    const folders = section.querySelectorAll('.project-folder');
    const panel = document.getElementById('project-details-panel');
    const closeBtn = panel ? panel.querySelector('.project-panel-toolbar button') : null;
    const studies = panel ? panel.querySelectorAll('.project-study') : [];

    let activeFolder = null;

    // Open/toggle project study
    function toggleProject(folder) {
      if (!panel) return;
      const folderId = folder.getAttribute('data-folder-id');
      const isAlreadyOpen = folder.getAttribute('aria-expanded') === 'true';

      if (isAlreadyOpen) {
        closeDetails();
        return;
      }

      // Deactivate all folders
      folders.forEach(f => f.setAttribute('aria-expanded', 'false'));

      // Activate clicked folder
      folder.setAttribute('aria-expanded', 'true');
      activeFolder = folder;

      // Show panel
      panel.hidden = false;

      // Show only matching study
      let targetStudy = null;
      studies.forEach(study => {
        if (study.id === folderId) {
          study.hidden = false;
          targetStudy = study;
        } else {
          study.hidden = true;
        }
      });

      // Smooth scroll to panel
      requestAnimationFrame(() => {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        panel.focus();
      });
    }

    function closeDetails() {
      if (!panel) return;
      panel.hidden = true;
      studies.forEach(study => study.hidden = true);
      folders.forEach(f => f.setAttribute('aria-expanded', 'false'));
      if (activeFolder) {
        activeFolder.focus();
        activeFolder = null;
      }
    }

    // Attach click and pointer physics to each folder
    folders.forEach(folder => {
      folder.addEventListener('click', (e) => {
        e.preventDefault();
        toggleProject(folder);
      });

      // Pointer Lean physics on hover
      folder.addEventListener('pointermove', (e) => {
        const rect = folder.getBoundingClientRect();
        if (rect.width <= 0) return;
        const norm = (e.clientX - rect.left) / rect.width; // 0 to 1
        const deg = ((norm - 0.5) * 6).toFixed(2); // -3deg to +3deg
        folder.style.setProperty('--folder-lean', `${deg}deg`);
      });

      folder.addEventListener('pointerleave', () => {
        folder.style.setProperty('--folder-lean', '0deg');
      });
    });

    // Close button handler
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeDetails();
      });
    }

    // Escape key handler
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel && !panel.hidden) {
        closeDetails();
      }
    });

    // SmartOps Architecture Switcher
    const exhibits = section.querySelectorAll('.architecture-exhibit');
    exhibits.forEach(exhibit => {
      const switchBtns = exhibit.querySelectorAll('.route-switch button');
      const engineNodes = exhibit.querySelectorAll('.engine-node');
      const explanationText = exhibit.querySelector('.route-explanation p');

      switchBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const isPdf = btn.textContent.toLowerCase().includes('pdf') || btn.classList.contains('route-pdf');
          const route = isPdf ? 'pdf' : 'csv';

          exhibit.setAttribute('data-route', route);

          switchBtns.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));

          // Update active engine node
          if (engineNodes.length >= 2) {
            engineNodes[0].classList.toggle('engine-active', route === 'csv');
            engineNodes[1].classList.toggle('engine-active', route === 'pdf');
          }

          // Update explanation text
          if (explanationText) {
            if (route === 'csv') {
              explanationText.textContent = 'Structured files bypass semantic embeddings. The deterministic engine extracts data directly using pandas and regex, delivering sub-second accuracy with zero hallucinations.';
            } else {
              explanationText.textContent = 'Unstructured documents stream through the semantic chunking engine, generating vector embeddings that are queried via cosine similarity with hybrid reranking.';
            }
          }
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectsShowcase);
  } else {
    initProjectsShowcase();
  }
})();
