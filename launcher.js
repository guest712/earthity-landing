'use strict';

const canvas = document.querySelector('.network-art');
const context = canvas?.getContext('2d');

if (context) {
  const repaint = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawMycelium(context, width, height);
  };
  const observer = new ResizeObserver(repaint);
  observer.observe(canvas);
}

function drawMycelium(ctx, width, height) {
  let seed = 643009;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const compact = width < 480;
  const scale = Math.min(width * (compact ? 0.38 : 0.26), height * 0.47);
  const cx = width * (compact ? 0.53 : 0.71);
  const cy = height * (compact ? 0.64 : 0.55);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const glow = (x, y, radius, near, far) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, near);
    gradient.addColorStop(1, far);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };

  glow(0, 0, 1.4, '#b9d38947', '#b9d38900');
  glow(-0.44, 0.34, 0.62, '#ba985239', '#ba985200');
  for (let i = 0; i < 2100; i += 1) {
    const direction = random() * Math.PI * 2;
    const radius = Math.pow(random(), 0.6) * 2.7;
    const x = Math.cos(direction) * radius;
    const y = Math.sin(direction) * radius * 0.86;
    ctx.fillStyle = i % 3 ? '#d8edb7' : '#a5c7ad';
    ctx.globalAlpha = random() * 0.19 * Math.max(0, 1.17 - radius / 2.7);
    const size = (0.3 + random() * 1.35) / scale;
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
  ctx.lineCap = 'round';

  function branch(x, y, angle, length, depth, weight, pigment) {
    const bend = (random() - 0.5) * 0.92;
    const endX = x + Math.cos(angle + bend) * length;
    const endY = y + Math.sin(angle + bend) * length;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(angle) * length * 0.66,
      y + Math.sin(angle) * length * 0.66,
      endX,
      endY,
    );
    ctx.strokeStyle = pigment;
    ctx.globalAlpha = Math.max(0.055, weight * 0.48);
    ctx.lineWidth = Math.max(0.33, weight * 1.4) / scale;
    ctx.stroke();

    if (depth > 0) {
      branch(endX, endY, angle + bend * 0.75, length * (0.7 + random() * 0.17), depth - 1, weight * 0.83, pigment);
      const split = (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.9);
      branch(endX, endY, angle + split, length * (0.42 + random() * 0.39), depth - 1, weight * 0.63, pigment);
    } else if (random() < 0.23) {
      ctx.globalAlpha = 0.18 + random() * 0.23;
      ctx.fillStyle = pigment;
      ctx.beginPath();
      ctx.arc(endX, endY, (0.34 + random() * 0.6) / scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const pigments = ['#def1b9', '#a8cba4', '#d8d494', '#b0d9c0'];
  for (let strand = 0; strand < 31; strand += 1) {
    const angle = strand * Math.PI * 2 / 31 + (random() - 0.5) * 0.17;
    const length = 0.16 + random() * 0.43;
    const x = Math.cos(angle) * (0.025 + random() * 0.075);
    const y = Math.sin(angle) * (0.025 + random() * 0.075);
    branch(x, y, angle, length, 6, 0.55 + random() * 0.55, pigments[strand % pigments.length]);
  }

  ctx.globalAlpha = 1;
  glow(0, 0, 0.26, '#edffd1ac', '#edffd100');
  glow(0.02, -0.01, 0.07, '#f5ffdbdf', '#f5ffdb00');
  ctx.restore();
}

for (const form of document.querySelectorAll('.updates-form')) {
  const button = form.querySelector('button');
  const status = form.querySelector('.form-status');

  if (location.protocol === 'file:') {
    status.textContent = form.dataset.preview;
    continue;
  }

  button.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const email = new FormData(form).get('email').trim();
    button.disabled = true;
    status.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error(`Signup failed with status ${response.status}`);
      const result = await response.json();
      status.textContent = result.alreadySubscribed ? form.dataset.duplicate : form.dataset.success;
      form.reset();
    } catch {
      status.textContent = form.dataset.error;
    } finally {
      button.disabled = false;
    }
  });
}
