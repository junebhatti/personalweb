// Hard-cut photo tiles: <img data-frames="a.jpg b.jpg" data-hold="900"> swaps
// its src on one shared clock, no fade. Each tile has its own hold, so they
// drift out of sync. The clock only runs while motion is allowed, the tab is
// visible and at least one tile is on screen.

interface Tile {
  img: HTMLImageElement;
  frames: string[];
  hold: number;
  at: number;
  visible: boolean;
  warmed: boolean;
}

const TICK = 80;

export function startFlash(): void {
  const tiles: Tile[] = Array.prototype.slice
    .call(document.querySelectorAll('img[data-frames]'))
    .map((img: HTMLImageElement) => ({
      img,
      frames: (img.getAttribute('data-frames') || '').trim().split(/\s+/),
      hold: Number(img.getAttribute('data-hold')) || 900,
      at: 0,
      // Without IntersectionObserver every tile counts as on screen.
      visible: typeof IntersectionObserver === 'undefined',
      warmed: false,
    }));
  if (!tiles.length) return;

  // A frame that fails to load is dropped from that tile; a tile with no
  // frames left is hidden rather than shown as a broken box.
  const drop = (tile: Tile) => {
    const bad = tile.img.getAttribute('src') || '';
    console.warn('[tiles] image failed to load, skipping it:', bad);
    tile.frames = tile.frames.filter((f) => f !== bad);
    tile.at = 0;
    if (tile.frames.length) tile.img.src = tile.frames[0];
    else tile.img.style.display = 'none';
  };
  tiles.forEach((tile) => {
    tile.img.addEventListener('error', () => drop(tile));
    // The first frame may have failed before this script ran.
    if (tile.img.complete && tile.img.naturalWidth === 0) drop(tile);
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer: number | undefined;
  const start = Date.now();

  // Load the other frames only once a tile is first seen, so cuts are instant.
  const warm = (tile: Tile) => {
    if (tile.warmed) return;
    tile.warmed = true;
    tile.frames.slice(1).forEach((src) => {
      const pre = new Image();
      pre.src = src;
    });
  };

  const tick = () => {
    const now = Date.now() - start;
    tiles.forEach((tile) => {
      if (!tile.visible || tile.frames.length < 2) return;
      const n = Math.floor(now / tile.hold) % tile.frames.length;
      if (n !== tile.at) {
        tile.at = n;
        tile.img.src = tile.frames[n];
      }
    });
  };

  const still = () => {
    tiles.forEach((tile) => {
      if (tile.at !== 0 && tile.frames.length) {
        tile.at = 0;
        tile.img.src = tile.frames[0];
      }
    });
  };

  const update = () => {
    const run = !reduce.matches && !document.hidden && tiles.some((t) => t.visible);
    if (run && timer === undefined) {
      timer = window.setInterval(tick, TICK);
    } else if (!run && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
    if (reduce.matches) still();
    // Read by the local checks; costs nothing.
    document.documentElement.setAttribute('data-tiles', timer === undefined ? 'paused' : 'running');
  };

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const tile = tiles.find((t) => t.img === entry.target);
        if (!tile) return;
        tile.visible = entry.isIntersecting;
        if (tile.visible && !reduce.matches) warm(tile);
      });
      update();
    });
    tiles.forEach((tile) => io.observe(tile.img));
  } else {
    tiles.forEach(warm);
  }

  document.addEventListener('visibilitychange', update);
  // Safari before 14 only has addListener.
  if (reduce.addEventListener) reduce.addEventListener('change', update);
  else reduce.addListener(update);

  update();
}
