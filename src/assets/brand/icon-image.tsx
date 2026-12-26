import {
  LOGO_MARK_HEIGHT,
  LOGO_MARK_SRC,
  LOGO_MARK_WIDTH,
} from "./logo-data";

/**
 * App-icon composition: the KindCare mark centred on a full-bleed Soft Mist
 * tile (the operating system applies its own mask). The mark is always
 * rendered at its native aspect ratio — never stretched.
 */
export function BrandIconImage({ size }: { size: number }) {
  const markWidth = Math.round(size * 0.78);
  const markHeight = Math.round(
    (markWidth * LOGO_MARK_HEIGHT) / LOGO_MARK_WIDTH,
  );
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#E8F7F4",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders data-URI brand artwork */}
      <img src={LOGO_MARK_SRC} width={markWidth} height={markHeight} alt="" />
    </div>
  );
}
