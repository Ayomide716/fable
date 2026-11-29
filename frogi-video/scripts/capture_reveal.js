// Record reveal.html frame by frame (1080x1920, 30 fps) along a scripted cursor path.
const { chromium } = require('playwright');
const path = require('path');
const [,, html, outDir] = process.argv;
const FPS = 30, SECONDS = 15.5;
const W = [ // time, x, y  (page is 540x960 CSS px, captured at 2x)
  [0.0, 470, 150], [0.8, 430, 260], [1.8, 130, 300], [2.8, 420, 410], [3.8, 110, 450], [4.6, 300, 560],
  [5.4, 230, 400], [6.0, 270, 410], [7.2, 272, 412], [7.9, 270, 600], [8.7, 95, 780], [9.6, 270, 790],
  [10.5, 445, 780], [11.4, 360, 640], [12.3, 270, 560], [15.5, 290, 530],
];
function at(t) { // Catmull-Rom (Hermite) through the waypoints
  let i = W.findIndex((w, k) => k < W.length - 1 && t >= w[0] && t <= W[k + 1][0]);
  if (i < 0) i = W.length - 2;
  const p = (k) => W[Math.max(0, Math.min(W.length - 1, k))];
  const [t0, x0, y0] = p(i), [t1, x1, y1] = p(i + 1), a = p(i - 1), b = p(i + 2);
  const tan = (q, r, idx) => (r[idx] - q[idx]) / Math.max(1e-6, r[0] - q[0]);
  const h = t1 - t0, s = Math.min(1, Math.max(0, (t - t0) / h));
  const h00 = 2*s**3 - 3*s**2 + 1, h10 = s**3 - 2*s**2 + s, h01 = -2*s**3 + 3*s**2, h11 = s**3 - s**2;
  const mx0 = tan(a, p(i + 1), 1) * h, mx1 = tan(p(i), b, 1) * h, my0 = tan(a, p(i + 1), 2) * h, my1 = tan(p(i), b, 2) * h;
  return [h00*x0 + h10*mx0 + h01*x1 + h11*mx1, h00*y0 + h10*my0 + h01*y1 + h11*my1];
}
const radius = (t) => { // spotlight grows into a full reveal at 6.0–7.2 s
  if (t < 6.0) return 200; if (t > 7.2) return 1500;
  const s = (t - 6.0) / 1.2, e = s < .5 ? 4*s**3 : 1 - (-2*s + 2)**3 / 2; return 200 + e * 1300;
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(html)); await p.waitForTimeout(300);
  const n = Math.round(FPS * SECONDS);
  for (let f = 0; f < n; f++) {
    const t = f / FPS, [x, y] = at(t);
    await p.evaluate(([x, y, r]) => update(x, y, r), [x, y, radius(t)]);
    await p.screenshot({ path: `${outDir}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
  }
  await b.close(); console.log('frames', n);
})();
