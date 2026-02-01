import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

type CreatePasteBody = {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
};

type PasteRecord = {
  content: string;
  createdAt: number;
  expiresAt: number | null;
  remainingViews: number | null;
};

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as CreatePasteBody;
    const { content, ttl_seconds, max_views } = body;

    // Validate content
    if (!content || typeof content !== "string" || !content.trim()) {
      return Response.json(
        { error: "content is required" },
        { status: 400 }
      );
    }

    // Validate ttl_seconds
    if (
      ttl_seconds !== undefined &&
      (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
    ) {
      return Response.json(
        { error: "ttl_seconds must be >= 1" },
        { status: 400 }
      );
    }

    // Validate max_views
    if (
      max_views !== undefined &&
      (!Number.isInteger(max_views) || max_views < 1)
    ) {
      return Response.json(
        { error: "max_views must be >= 1" },
        { status: 400 }
      );
    }

    const id = nanoid(8);
    const now = Date.now();

    const paste: PasteRecord = {
      content,
      createdAt: now,
      expiresAt: ttl_seconds ? now + ttl_seconds * 1000 : null,
      remainingViews: max_views ?? null,
    };

    await redis.set(`paste:${id}`, paste);

    const origin = request.headers.get("origin") ?? "";

    return Response.json({
      id,
      url: `${origin}/p/${id}`,
    });
  } catch {
    return Response.json(
      { error: "invalid request" },
      { status: 400 }
    );
  }
}
