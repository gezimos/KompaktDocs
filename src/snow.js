// Falling snow on the intro page, from 1 December to 6 January. Skipped on phone-sized screens
// and when the reader asks for reduced motion. The canvas never takes clicks.
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

let canvas = null;
let running = false;

function wanted(pathname) {
  const d = new Date();
  const season = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  return (
    season &&
    (pathname === '/' || pathname === '') &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    window.innerWidth >= 520
  );
}

function create() {
  canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '9999',
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0;
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const flakes = Array.from({length: Math.round(Math.min(120, w / 12))}, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1 + Math.random() * 2.5,
    speed: 0.3 + Math.random() * 0.9,
    drift: Math.random() * Math.PI * 2,
  }));

  canvas.frame = function frame() {
    if (!running) { ctx.clearRect(0, 0, w, h); return; }
    const dark = document.documentElement.dataset.theme === 'dark';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.8)' : 'rgba(150, 165, 180, 0.7)';
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.speed;
      f.drift += 0.01;
      f.x += Math.sin(f.drift) * 0.4;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w + 5) f.x = -5; else if (f.x < -5) f.x = w + 5;
      ctx.moveTo(f.x + f.r, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(frame);
  };
}

export function onRouteDidUpdate({location}) {
  if (!ExecutionEnvironment.canUseDOM) return;
  if (wanted(location.pathname)) {
    if (!canvas) create();
    canvas.style.display = '';
    if (!running) { running = true; requestAnimationFrame(canvas.frame); }
  } else if (canvas) {
    running = false;
    canvas.style.display = 'none';
  }
}
