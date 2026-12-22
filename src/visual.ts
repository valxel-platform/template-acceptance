import { createHash } from "node:crypto";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import type { Screen } from "./screens.ts";

export function baseline(s: Screen, width: string) {
  const key = createHash("sha256")
    .update(JSON.stringify([s.app ?? "", s.route]))
    .digest("hex");
  return `${key}-${width}.png`;
}

export function compare(before: Buffer, after: Buffer, limit = 0.01) {
  if (!Number.isFinite(limit) || limit < 0 || limit > 1)
    throw new Error("Visual threshold must be between 0 and 1");
  const a = PNG.sync.read(before),
    b = PNG.sync.read(after);
  const width = Math.max(a.width, b.width),
    height = Math.max(a.height, b.height);
  const pad = (p: PNG) => {
    if (p.width === width && p.height === height) return p.data;
    const out = new PNG({ width, height });
    out.data.fill(0);
    PNG.bitblt(p, out, 0, 0, p.width, p.height, 0, 0);
    return out.data;
  };
  const out = new PNG({ width, height });
  const count = pixelmatch(pad(a), pad(b), out.data, width, height, { includeAA: false });
  const ratio = count / (width * height);
  return ratio > limit ? { percent: (ratio * 100).toFixed(2), png: PNG.sync.write(out) } : undefined;
}
