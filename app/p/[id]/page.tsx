 import { redis } from "@/lib/redis";
import { getNow } from "@/lib/time";
import { notFound } from "next/navigation";

type PasteRecord = {
  content: string;
  createdAt: number;
  expiresAt: number | null;
  remainingViews: number | null;
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const key = `paste:${id}`;

  const paste = (await redis.get(key)) as PasteRecord | null;

  // Paste not found
  if (!paste) {
    notFound();
  }

  const now = getNow({
    headers: {
      get: () => null, // HTML route me test header nahi hota
    },
  });

  // TTL expired
  if (paste.expiresAt && now >= paste.expiresAt) {
    await redis.del(key);
    notFound();
  }

  // View limit check
  if (paste.remainingViews !== null) {
    if (paste.remainingViews <= 0) {
      await redis.del(key);
      notFound();
    }

    paste.remainingViews -= 1;
    await redis.set(key, paste);
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-lg shadow-md">
        <div className="border-b px-6 py-4">
          <h1 className="text-lg font-semibold text-gray-800">
            Paste Content
          </h1>
        </div>

        <pre className="px-6 py-4 whitespace-pre-wrap break-words text-gray-800 text-sm font-mono">
          {paste.content}
        </pre>

        <div className="border-t px-6 py-3 text-xs text-gray-500 flex justify-between">
          <span>
            Views left:{" "}
            {paste.remainingViews === null
              ? "Unlimited"
              : paste.remainingViews}
          </span>

          <span>
            {paste.expiresAt
              ? `Expires at: ${new Date(paste.expiresAt).toLocaleString()}`
              : "No expiry"}
          </span>
        </div>
      </div>
    </main>
  );
}
