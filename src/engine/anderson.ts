/**
 * Resuelve x = step(x) para una `step` lineal que modifica su argumento.
 * Combina las últimas iteraciones para saltar los bucles largos (aceleración de Anderson).
 */
export function acceleratedFixedPoint(x: Float64Array, step: (x: Float64Array) => void, stop: () => boolean, tolerance = 1e-6, memory = 12): void {
  const n = x.length, dG: Float64Array[] = [], dF: Float64Array[] = [];
  let lastG: Float64Array | null = null, lastF: Float64Array | null = null, bestNorm = Infinity;
  for (let iter = 0; iter < 5000; iter++) {
    const g = x.slice();
    step(g);
    const f = new Float64Array(n);
    let norm = 0;
    // El residuo se mide relativo al valor de cada estado.
    for (let i = 0; i < n; i++) { f[i] = g[i] - x[i]; const e = Math.abs(f[i]) / (1 + Math.abs(g[i])); if (e > norm) norm = e; }
    if (norm < tolerance || stop()) { x.set(g); return; }
    if (norm > 50 * bestNorm) { dG.length = dF.length = 0; lastG = lastF = null; }
    bestNorm = Math.min(bestNorm, norm);
    if (lastG && lastF) {
      const a = new Float64Array(n), b = new Float64Array(n);
      for (let i = 0; i < n; i++) { a[i] = g[i] - lastG[i]; b[i] = f[i] - lastF[i]; }
      dG.push(a); dF.push(b);
      if (dG.length > memory) { dG.shift(); dF.shift(); }
    }
    lastG = g; lastF = f;
    x.set(g);
    if (!dF.length) continue;
    const gamma = leastSquares(dF, f);
    for (let k = 0; k < gamma.length; k++) { const d = dG[k], c = gamma[k]; for (let i = 0; i < n; i++) x[i] -= c * d[i]; }
  }
}

function leastSquares(cols: Float64Array[], y: Float64Array): number[] {
  const m = cols.length, dot = (a: Float64Array, b: Float64Array) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i] * b[i]; return t; };
  const M = cols.map((c, i) => [...cols.map((d) => dot(c, d)), dot(c, y)].map((v, j) => (i === j ? v * (1 + 1e-10) + 1e-30 : v)));
  for (let i = 0; i < m; i++) {
    let p = i;
    for (let r = i + 1; r < m; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    if (!M[i][i]) return new Array(m).fill(0);
    for (let r = 0; r < m; r++) if (r !== i) { const q = M[r][i] / M[i][i]; for (let k = i; k <= m; k++) M[r][k] -= q * M[i][k]; }
  }
  return M.map((r, i) => r[m] / r[i]);
}
