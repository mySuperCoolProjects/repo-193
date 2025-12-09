const wrap = document.querySelector('.card-wrapper');
const card = document.querySelector('#card');

const round = (v, p = 3) => parseFloat(v.toFixed(p));
const clamp = (v, min = 0, max = 100) => Math.min(Math.max(v, min), max);
const adjust = (v, fMin, fMax, tMin, tMax) =>
  round(tMin + ((tMax - tMin) * (v - fMin)) / (fMax - fMin));

const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const easedFunc = (duration, onProgress, onComplete) => {
  let start = performance.now();
  let canceled = false;

  const loop = () => {
    if (canceled) return;
    const t = performance.now();
    const progress = (t - start) / duration;
    onProgress(ease(progress));
    if (progress < 1) requestAnimationFrame(loop);
    else onComplete?.();
  };

  loop();

  return { cancel: () => (canceled = true) };
};

const update = e => {
  const pos = [e.offsetX, e.offsetY];
  const { height: h, width: w } = card.getBoundingClientRect();
  const [l, t] = pos;
  const px = clamp((100 / w) * l);
  const py = clamp((100 / h) * t);
  const cx = px - 50;
  const cy = py - 50;

  wrap.style = `
    --pointer-x:${px}%;
    --pointer-y:${py}%;
    --background-x:${adjust(px, 0, 100, 35, 65)}%;
    --background-y:${adjust(py, 0, 100, 35, 65)}%;
    --pointer-from-center:${clamp(Math.hypot(py - 50, px - 50) / 50, 0, 1)};
    --pointer-from-top:${py / 100};
    --pointer-from-left:${px / 100};
    --rotate-x:${round(-(cx / 5))}deg;
    --rotate-y:${round(cy / 4)}deg;
  `;
};

const halfW = wrap.clientWidth / 2;
const halfH = wrap.clientHeight / 2;

let easer;

card.addEventListener('pointerenter', () => easer?.cancel?.());
card.addEventListener('pointermove', update);

card.addEventListener('pointerout', e => {
  easer = easedFunc(
    1000,
    p => {
      const x = adjust(p, 0, 1, e.offsetX, halfW);
      const y = adjust(p, 0, 1, e.offsetY, halfH);
      update({ offsetX: x, offsetY: y });
    },
    () => {
      card.classList.remove('active');
      wrap.classList.remove('active');
    }
  );
});

update({ offsetX: wrap.clientWidth - 70, offsetY: 60 });

setTimeout(() => {
  easer = easedFunc(
    3000,
    p => {
      const x = adjust(p, 0, 1, wrap.clientWidth - 70, halfW);
      const y = adjust(p, 0, 1, 60, halfH);
      update({ offsetX: x, offsetY: y });
    },
    () => {
      card.classList.remove('active');
      wrap.classList.remove('active');
    }
  );
}, 1000);
