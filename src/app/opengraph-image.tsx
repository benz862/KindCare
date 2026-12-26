import { ImageResponse } from "next/og";

import {
  LOGO_LOCKUP_HEIGHT,
  LOGO_LOCKUP_SRC,
  LOGO_LOCKUP_WIDTH,
} from "@/assets/brand/logo-data";

export const alt = "KindCare — the private family space for helping a parent, every day";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOCKUP_WIDTH = 540;
const LOCKUP_HEIGHT = Math.round(
  (LOCKUP_WIDTH * LOGO_LOCKUP_HEIGHT) / LOGO_LOCKUP_WIDTH,
);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px 80px",
          background: "linear-gradient(160deg, #e8f7f4 0%, #f8fbfa 52%, #ffe9e1 100%)",
          color: "#0b4a86",
          fontFamily: "sans-serif",
        }}
      >
        <img
          src={LOGO_LOCKUP_SRC}
          width={LOCKUP_WIDTH}
          height={LOCKUP_HEIGHT}
          alt=""
        />
        <div
          style={{
            marginTop: 18,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 5,
            color: "#0b4a86",
          }}
        >
          A SKILLBINDER LLC PRODUCT
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: -2,
            maxWidth: 980,
          }}
        >
          KindCare keeps your family close to Mom.
        </div>
        <div style={{ marginTop: 30, fontSize: 31, lineHeight: 1.4, color: "#13233d", maxWidth: 900 }}>
          Moments, voice notes, reminders, and everyday support — in one private,
          invite-only family space.
        </div>
        <div
          style={{
            marginTop: 36,
            display: "flex",
            alignSelf: "flex-start",
            background: "#ff724f",
            color: "#ffffff",
            fontSize: 27,
            fontWeight: 700,
            padding: "15px 28px",
            borderRadius: 999,
          }}
        >
          Start a 7-day free trial
        </div>
      </div>
    ),
    { ...size },
  );
}
