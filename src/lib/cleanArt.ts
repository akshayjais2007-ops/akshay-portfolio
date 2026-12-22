const cache = new Map<string, string>();

function floodRemoveWhite(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x0: number,
  y0: number,
  cw: number,
  ch: number,
  threshold = 236
) {
  const visited = new Uint8Array(cw * ch);
  const queue = new Int32Array(cw * ch);
  let head = 0;
  let tail = 0;

  const isBg = (gx: number, gy: number) => {
    const idx = (gy * w + gx) * 4;
    const a = data[idx + 3];
    if (a < 25) return true;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    // Near-white exterior pixel (keeps colored cobalt blue & black ink intact)
    return r >= threshold && g >= threshold && b >= threshold && Math.abs(r - b) < 18;
  };

  const push = (lx: number, ly: number) => {
    if (lx < 0 || ly < 0 || lx >= cw || ly >= ch) return;
    const pos = ly * cw + lx;
    if (visited[pos]) return;
    const gx = x0 + lx;
    const gy = y0 + ly;
    if (!isBg(gx, gy)) return;
    visited[pos] = 1;
    queue[tail++] = pos;
  };

  for (let lx = 0; lx < cw; lx++) {
    push(lx, 0);
    push(lx, ch - 1);
  }
  for (let ly = 0; ly < ch; ly++) {
    push(0, ly);
    push(cw - 1, ly);
  }

  while (head < tail) {
    const pos = queue[head++];
    const lx = pos % cw;
    const ly = (pos - lx) / cw;
    const gx = x0 + lx;
    const gy = y0 + ly;
    data[(gy * w + gx) * 4 + 3] = 0;

    push(lx + 1, ly);
    push(lx - 1, ly);
    push(lx, ly + 1);
    push(lx, ly - 1);
  }

  // Soft 1px anti-alias fringe cleanup against bright halos
  for (let ly = 1; ly < ch - 1; ly++) {
    for (let lx = 1; lx < cw - 1; lx++) {
      const gx = x0 + lx;
      const gy = y0 + ly;
      const idx = (gy * w + gx) * 4;
      if (data[idx + 3] === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      if (r > 215 && g > 215 && b > 215 && Math.abs(r - b) < 16) {
        const up = data[((gy - 1) * w + gx) * 4 + 3];
        const dn = data[((gy + 1) * w + gx) * 4 + 3];
        const lt = data[(gy * w + gx - 1) * 4 + 3];
        const rt = data[(gy * w + gx + 1) * 4 + 3];
        if (up === 0 || dn === 0 || lt === 0 || rt === 0) {
          data[idx + 3] = 45;
        }
      }
    }
  }
}

export async function loadCleanSingleArt(src: string): Promise<string> {
  if (cache.has(src)) return cache.get(src)!;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      // Clear tiny bottom-right corner mark if present (safe margin away from character)
      const mark = Math.round(Math.min(c.width, c.height) * 0.065);
      ctx.clearRect(c.width - mark, c.height - mark, mark, mark);

      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      floodRemoveWhite(imgData.data, c.width, c.height, 0, 0, c.width, c.height, 236);
      ctx.putImageData(imgData, 0, 0);

      const out = c.toDataURL("image/png");
      cache.set(src, out);
      resolve(out);
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export interface CrowdSprite {
  canvas: HTMLCanvasElement;
  aspect: number;
}

export async function extractCrowdSprites(
  src: string,
  cols = 5,
  rows = 3
): Promise<CrowdSprite[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const full = document.createElement("canvas");
      full.width = w;
      full.height = h;
      const fctx = full.getContext("2d")!;
      fctx.drawImage(img, 0, 0);

      // Trim tiny bottom-right corner mark if present
      const mark = Math.round(Math.min(w, h) * 0.035);
      fctx.clearRect(w - mark, h - mark, mark, mark);

      const imgData = fctx.getImageData(0, 0, w, h);
      const cellW = Math.floor(w / cols);
      const cellH = Math.floor(h / rows);

      // Flood-fill each cell perimeter independently so interior white shirts/faces stay 100% opaque
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          floodRemoveWhite(imgData.data, w, h, c * cellW, r * cellH, cellW, cellH, 236);
        }
      }
      fctx.putImageData(imgData, 0, 0);

      // Extract tight bounding box for each of the 15 pedestrians
      const sprites: CrowdSprite[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x0 = c * cellW;
          const y0 = r * cellH;
          let minX = cellW, minY = cellH, maxX = 0, maxY = 0;
          for (let ly = 0; ly < cellH; ly++) {
            for (let lx = 0; lx < cellW; lx++) {
              const a = imgData.data[((y0 + ly) * w + (x0 + lx)) * 4 + 3];
              if (a > 30) {
                if (lx < minX) minX = lx;
                if (lx > maxX) maxX = lx;
                if (ly < minY) minY = ly;
                if (ly > maxY) maxY = ly;
              }
            }
          }
          if (maxX > minX + 10 && maxY > minY + 10) {
            const tw = maxX - minX + 1;
            const th = maxY - minY + 1;
            const sc = document.createElement("canvas");
            sc.width = tw;
            sc.height = th;
            const sctx = sc.getContext("2d")!;
            sctx.drawImage(full, x0 + minX, y0 + minY, tw, th, 0, 0, tw, th);
            sprites.push({ canvas: sc, aspect: tw / th });
          }
        }
      }
      resolve(sprites);
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}
