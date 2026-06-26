/* ============================================================
   Loader — fades the overlay out fast. The page content is
   already parsed and indexable underneath, so this never blocks
   Time-to-Interactive. Total visible orchestration ≤ 500ms.
   ============================================================ */
export function initLoader() {
  const loader = document.querySelector('[data-loader]');
  const fill = document.querySelector('[data-loader-fill]');
  if (!loader) return;

  // Drive the progress bar on the next frame.
  requestAnimationFrame(() => {
    if (fill) fill.style.width = '100%';
  });

  let done = false;
  const reveal = () => {
    if (done) return;
    done = true;
    loader.classList.add('is-done');
  };

  // Remove from the DOM once the fade finishes (frees a11y + paint).
  loader.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'opacity' && loader.classList.contains('is-done')) {
      loader.remove();
    }
  });

  // Reveal shortly after first paint; hard cap at 500ms regardless.
  const kick = () => setTimeout(reveal, 140);
  if (document.readyState === 'complete') kick();
  else window.addEventListener('load', kick, { once: true });
  setTimeout(reveal, 500);
}
