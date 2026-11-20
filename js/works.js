/**
 * Featured Projects & Tactile Folder Showcase
 * Hover Lean Physics Controller (Vanilla JS)
 * Zero Dependencies / Zero CDNs
 */

(() => {
  'use strict';

  function initProjectsShowcase() {
    const section = document.getElementById('projects');
    if (!section) return;

    const folders = section.querySelectorAll('.project-folder');

    folders.forEach(folder => {
      // Prevent any click action
      folder.addEventListener('click', (e) => {
        e.preventDefault();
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectsShowcase);
  } else {
    initProjectsShowcase();
  }
})();
