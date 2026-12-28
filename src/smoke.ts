/** O10 probes only explicitly approved, public, read-only routes. No fixture or identity reuse. */
export async function smoke(raw: string | undefined, request: typeof fetch = fetch): Promise<string[]> {
  const invalid = new Error("Invalid production smoke configuration");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw ?? "");
  } catch {
    throw invalid;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw invalid;
  const entries = Object.entries(parsed as Record<string, unknown>);
  if (!entries.length || entries.length > 32) throw invalid;
  // Validate the whole plan before sending the first request.
  const targets = entries.map(([name, value]) => {
    if (!/^[a-z][a-z0-9._-]{0,62}$/.test(name) || typeof value !== "string" || !URL.canParse(value))
      throw invalid;
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw invalid;
    return { name, url };
  });
  const failed: string[] = [];
  await Promise.all(
    targets.map(async ({ name, url }) => {
      try {
        const response = await request(url, {
          method: "GET",
          redirect: "error",
          credentials: "omit",
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        });
        await response.body?.cancel();
        if (response.status !== 200 && response.status !== 204) failed.push(name);
      } catch {
        failed.push(name);
      }
    }),
  );
  return failed.sort();
}
