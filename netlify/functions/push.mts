import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

const PUSH_KEY = "51077b1d36a61a4f1275dfda3932ea30";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const key = req.headers.get("X-Push-Key");
  if (key !== PUSH_KEY) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let snapshot;
  try {
    snapshot = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!snapshot || typeof snapshot !== "object" || !snapshot.date) {
    return new Response(JSON.stringify({ error: "Missing date" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const store = getStore({ name: "snapshots", consistency: "strong" });

  try {
    await store.setJSON("latest", snapshot);
    await store.setJSON(`date:${snapshot.date}`, snapshot);
  } catch (err) {
    console.error("Blob write failed:", err);
    return new Response(JSON.stringify({ error: "Storage failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};

export const config: Config = {
  path: "/api/push",
  method: "POST",
};
