import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

export default async (req: Request) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const url = new URL(req.url);
  const date = url.searchParams.get("date");

  const store = getStore({ name: "snapshots", consistency: "strong" });

  let key = "latest";
  if (date) {
    key = `date:${date}`;
  }

  try {
    const data = await store.get(key, { type: "json" });
    if (data === null) {
      return new Response(JSON.stringify({ error: "No snapshot found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Blob read failed:", err);
    return new Response(JSON.stringify({ error: "Storage failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const config: Config = {
  path: "/api/live",
  method: "GET",
};
