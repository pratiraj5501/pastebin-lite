import { redis } from "@/lib/redis";

function getNow(request) {
  if (process.env.TEST_MODE === "1") {
    const h = request.headers.get("x-test-now-ms");
    if (h) return Number(h);
  }
  return Date.now();
}

export async function GET(request, { params }) {
  const { id } = params;
  const key = `paste:${id}`;

  const paste = await redis.get(key);

  // Missing paste
  if (!paste) {
    return Response.json({ error: "not found" }, { status: 404 });
  }

  const now = getNow(request);

  // TTL expired
  if (paste.expiresAt && now >= paste.expiresAt) {
    await redis.del(key);
    return Response.json({ error: "not found" }, { status: 404 });
  }

  // View limit exceeded
  if (paste.remainingViews !== null) {
    if (paste.remainingViews <= 0) {
      await redis.del(key);
      return Response.json({ error: "not found" }, { status: 404 });
    }

    // Decrement view
    paste.remainingViews -= 1;
    await redis.set(key, paste);
  }

  return Response.json({
    content: paste.content,
    remaining_views: paste.remainingViews,
    expires_at: paste.expiresAt
      ? new Date(paste.expiresAt).toISOString()
      : null,
  });
}
