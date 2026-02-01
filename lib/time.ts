export function getNow(request: { headers: { get: (key: string) => string | null } }) {
  if (process.env.TEST_MODE === "1") {
    const h = request.headers.get("x-test-now-ms");
    if (h) return Number(h);
  }
  return Date.now();
}
