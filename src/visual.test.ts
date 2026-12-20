import { it, expect } from "vitest";
import { PNG } from "pngjs";
import { compare, baseline } from "./visual.ts";
import { summarize } from "./screens.ts";
const img = (h = 2, val = 0) => {
  const p = new PNG({ width: 2, height: h });
  p.data.fill(255);
  p.data.fill(val, 0, 3);
  return PNG.sync.write(p);
};
it("reports only differences above threshold including height changes", () => {
  expect(compare(img(), img())).toBeUndefined();
  expect(compare(img(), img(2, 255), 0.25)).toBeUndefined();
  expect(compare(img(), img(2, 255))?.percent).toBe("25.00");
  const changed = compare(img(), img(3));
  if (!changed) throw new Error("missing diff");
  expect(PNG.sync.read(changed.png).height).toBe(3);
  expect(() => compare(img(), img(), -1)).toThrow();
});
it("keeps apps and viewports separate and ignores feature-local IDs", () => {
  const s = { id: "S1", route: "/" };
  expect(baseline(s, "phone")).toEqual(baseline({ ...s, id: "S2" }, "phone"));
  expect(baseline(s, "phone")).not.toEqual(baseline({ ...s, app: "other" }, "phone"));
  expect(baseline(s, "desktop")).not.toEqual(baseline(s, "phone"));
});
it("reports a diff without failing accessibility", () => {
  const r = summarize([
    {
      id: "S1",
      route: "/",
      ok: true,
      shots: {},
      violations: [],
      visual: ["desktop 5.00 F/staging/S1-desktop-diff.png"],
    },
  ]);
  expect(r.summary).toContain("- S1 visual desktop 5.00 F/staging/S1-desktop-diff.png");
  expect(r.conclusion).toBe("success");
});
