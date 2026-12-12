import { authedRoute } from "@/server/route";
import { getImage } from "@/server/images";

export const runtime = "nodejs";

export const GET = authedRoute<{ imageId: string }>(async ({ user, params }) => {
  const { mime, data } = await getImage(params.imageId, user.id);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": mime,
      // Private: the answer depends on who is asking.
      "Cache-Control": "private, max-age=3600",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
});
