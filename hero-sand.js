(() => {
  'use strict';
  const title = document.querySelector('.hero #title');
  const currentScript = document.currentScript;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(forced-colors: active)');
  if (!title || !currentScript || !window.IntersectionObserver ||
      !CSS.supports('mix-blend-mode', 'screen') || reduce.matches || contrast.matches ||
      navigator.connection?.saveData) return;
  const hero = title.closest('.hero');
  const video = document.createElement('video');
  video.className = 'hb-sand-video';
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-hidden', 'true');
  video.setAttribute('disablepictureinpicture', '');
  video.tabIndex = -1;
  if (!video.canPlayType('video/mp4')) return;
  const assetUrl = new URL('media/heyblade-sand-v1.mp4', currentScript.src);
  const mark = document.createRange();
  mark.selectNodeContents(title);
  let stopTimer = 0;
  let frameCallback = null;
  let started = false, disposed = false, visible = false;

  function layout() {
    const bounds = mark.getBoundingClientRect();
    const heroBox = hero.getBoundingClientRect();
    const style = getComputedStyle(title);
    // The baked type occupies x=44..606, y=131..237 in a 1080-by-416 plate.
    // The existing title sets both position and scale; the rest of the page
    // remains live HTML rather than being replaced by the reference video.
    const scale = bounds.width / 562;
    if (bounds.width < 85 || bounds.height > parseFloat(style.fontSize) * 1.65) return false;
    Object.assign(video.style, {
      left: Math.round(bounds.left - heroBox.left - 44 * scale) + 'px',
      top: Math.round(bounds.top + bounds.height / 2 - heroBox.top - 184 * scale) + 'px',
      width: Math.round(1080 * scale) + 'px',
      height: Math.round(416 * scale) + 'px'
    });
    return true;
  }

  function cancel() {
    if (disposed) return;
    disposed = true;
    clearTimeout(stopTimer);
    watcher.disconnect();
    if (frameCallback != null && video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frameCallback);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', maybeBegin);
    reduce.removeEventListener?.('change', cancel);
    contrast.removeEventListener?.('change', cancel);
    title.classList.remove('hb-sand-mask');
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }
  function onResize() { if (started && !layout()) cancel(); }

  function reveal() {
    if (disposed || !layout() || reduce.matches || contrast.matches) { cancel(); return; }
    video.dataset.playing = '';
    title.classList.add('hb-sand-mask');
  }
  function maybeBegin() {
    if (started || disposed || !visible || document.hidden) return;
    started = true;
    watcher.disconnect();
    if (!layout()) { cancel(); return; }
    hero.append(video);
    video.addEventListener('playing', () => {
      if (video.requestVideoFrameCallback) frameCallback = video.requestVideoFrameCallback(reveal);
      else reveal();
    }, { once: true });
    video.addEventListener('error', cancel, { once: true });
    video.addEventListener('ended', () => clearTimeout(stopTimer), { once: true });
    // If playback cannot start promptly, keep the original static title.
    stopTimer = setTimeout(cancel, 2800);
    video.addEventListener('timeupdate', () => {
      if (disposed || video.ended) return;
      clearTimeout(stopTimer);
      stopTimer = setTimeout(cancel, 2600);
    });
    video.src = assetUrl;
    video.play().catch(cancel);
  }
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    maybeBegin();
  }, { threshold: .55 });
  watcher.observe(title);
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', maybeBegin);
  reduce.addEventListener?.('change', cancel);
  contrast.addEventListener?.('change', cancel);
})();
