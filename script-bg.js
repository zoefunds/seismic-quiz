// script-bg.js
// Small helper to pause the background video when the page is hidden (saves CPU/battery).
// This file is optional but recommended. Place it after your main script.js in index.html.

(function () {
  const vid = document.getElementById('bg-video');
  if (!vid) return;

  // Some browsers may throw if play() is called when autoplay is blocked; guard with catch.
  function safePlay() {
    try {
      const p = vid.play();
      if (p && p.catch) p.catch(()=>{ /* ignore autorun blocks */ });
    } catch (e) { /* ignore */ }
  }

  function safePause() {
    try { vid.pause(); } catch (e) { /* ignore */ }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) safePause();
    else safePlay();
  });

  // If the page loads hidden (rare), ensure playback state is consistent
  if (document.hidden) safePause();
  else safePlay();
})();