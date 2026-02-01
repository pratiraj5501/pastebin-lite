"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";



export default function Home() {

  type CreatePasteBody = {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
};

  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [views, setViews] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function createPaste() {
    setError("");
    setResult("");
    



    if (!content.trim()) {
      setError("Content is required");
      return;
    }

   const body: CreatePasteBody = {
  content,
};

if (ttl) body.ttl_seconds = Number(ttl);
if (views) body.max_views = Number(views);



    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
  setError(data.error || "Something went wrong");
  return;
}

Swal.fire({
  icon: "success",
  title: "Paste Created 🎉",
  text: "Your paste link is ready",
  confirmButtonText: "Open Link",
}).then(() => {
  window.open(data.url, "_blank");
});

      setResult(data.url);
      setContent("");
      setTtl("");
      setViews("");
    } catch {
      setError("Network error");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-lg shadow-md p-6 space-y-4">
        <h1 className="text-2xl font-semibold text-gray-800">
          Pastebin Lite
        </h1>

        <textarea
          className="w-full h-32 p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter your paste content..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="flex gap-3">
          <input
            type="number"
              min={0}  
            className="w-1/2 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="TTL (seconds)"
            value={ttl}
            onChange={(e) => setTtl(e.target.value)}
          />

          <input
            type="number"
             min={0}  
            className="w-1/2 p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Max views"
            value={views}
            onChange={(e) => setViews(e.target.value)}
          />
        </div>

        <button
          onClick={createPaste}
          className="w-full cursor-pointer bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition  "
        >
          Create Paste
        </button>

        {error && (
          <p className="text-red-600 text-sm">{error}</p>
        )}

        {result && (
          <p className="text-sm">
            Paste URL:{" "}
            <a
              href={result}
              target="_blank"
              className="text-blue-600 underline break-all"
            >
              {result}
            </a>
          </p>
        )}
      </div>
    </main>
  );
}
