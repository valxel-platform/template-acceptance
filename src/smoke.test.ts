import { expect, it, vi } from "vitest";
import { smoke } from "./smoke.ts";

it.each([
  undefined,
  "{",
  "null",
  "[]",
  "{}",
  "false",
  ...[
    "http://example.org",
    "https://a:b@example.org",
    "https://example.org?a=b",
    "https://example.org/#frag",
    "bad",
    1,
  ].map((x) => JSON.stringify({ valid: "https://example.org", bad: x })),
  '{"!":"https://example.org"}',
  JSON.stringify(
    Object.fromEntries(Array.from({ length: 33 }, (_, i) => ["c" + String(i), "https://example.org"])),
  ),
])("rejects an invalid plan before any I/O", async (plan) => {
  const request = vi.fn<typeof fetch>();
  await expect(smoke(plan, request)).rejects.toThrow("Invalid production smoke configuration");
  expect(request).not.toHaveBeenCalled();
});

it("isolates failures and discloses only component ids", async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response("private"))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockRejectedValueOnce(new Error("private timeout"))
    .mockResolvedValueOnce(new Response("private", { status: 503 }))
    .mockResolvedValueOnce(new Response(null, { status: 302 }));
  const plan = Object.fromEntries(
    ["api", "worker", "shop", "billing", "login"].map((name) => [name, "https://example.org/" + name]),
  );
  expect(await smoke(JSON.stringify(plan), request)).toEqual(["billing", "login", "shop"]);
  expect(request).toHaveBeenCalledTimes(5);
  for (const [, options] of request.mock.calls) {
    expect(options).toEqual({
      method: "GET",
      redirect: "error",
      credentials: "omit",
      cache: "no-store",
      signal: expect.any(AbortSignal) as AbortSignal,
    });
  }
});
