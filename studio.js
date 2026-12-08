const filters = document.querySelectorAll('[data-filter]');
const projects = document.querySelectorAll('[data-kind]');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', option === filter);
    for (const project of projects) {
      project.hidden = filter.dataset.filter !== 'all' && project.dataset.kind !== filter.dataset.filter;
    }
  });
}

const canvas = document.querySelector('#orb');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const points = Array.from({length: 1500}, (_, index) => {
  const y = 1 - (index + .5) * 2 / 1500;
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  const ring = Math.sqrt(1 - y * y);
  return [ring * Math.cos(angle), y, ring * Math.sin(angle)];
});

function draw(time = 0) {
  if (!ctx) return;
  const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
  if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
  ctx.clearRect(0, 0, size, size);
  const spin = motion.matches ? .7 : time * .00033;
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  for (const [x, y, z] of points) {
    const ripple = 1 + .17 * Math.sin(5 * y + 4 * x + spin) + .08 * Math.cos(6 * z - spin);
    const depth = x * s + z * c;
    const horizontal = x * c - z * s;
    const vertical = y * .92 + depth * .23;
    const scale = size * .32 * ripple * (1 + depth * .13);
    ctx.fillStyle = `hsla(${335 + 17 * vertical}, 95%, ${58 + 13 * depth}%, ${.45 + depth * .32})`;
    ctx.beginPath();
    ctx.arc(size / 2 + horizontal * scale, size / 2 + vertical * scale, size * (.0013 + (depth + 1) * .00085), 0, Math.PI * 2);
    ctx.fill();
  }
}

let frame = 0;
function animate(time) {
  draw(time);
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame);
  if (motion.matches) draw();
  else frame = requestAnimationFrame(animate);
}
motion.addEventListener('change', syncMotion);
addEventListener('resize', () => { if (motion.matches) draw(); });
syncMotion();
