import { createFileRoute } from "@tanstack/react-router";
import { getStoredPublicImage } from "@/lib/cms-server";

export const Route = createFileRoute("/api/media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const key = new URL(request.url).searchParams.get("key");
        if (!key) return new Response("Image key is required.", { status: 400 });
        const object = await getStoredPublicImage(key);
        if (!object) return new Response("Image not found.", { status: 404 });
        return new Response(object.body, {
          headers: {
            "content-type": object.httpMetadata?.contentType ?? "application/octet-stream",
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
