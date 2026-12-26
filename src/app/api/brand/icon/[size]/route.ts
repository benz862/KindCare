import { ImageResponse } from "next/og";

import { BrandIconImage } from "@/assets/brand/icon-image";

const ALLOWED_SIZES = new Set([192, 512]);

/**
 * Serves the KindCare app icon as a real PNG at the sizes the web app
 * manifest declares. Rendered from the embedded brand artwork, so the icon
 * always matches the current logo.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size: rawSize } = await params;
  const size = Number(rawSize);
  if (!ALLOWED_SIZES.has(size)) {
    return new Response("Unknown icon size", { status: 404 });
  }
  return new ImageResponse(BrandIconImage({ size }), {
    width: size,
    height: size,
    headers: {
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
