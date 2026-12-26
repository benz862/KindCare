import { ImageResponse } from "next/og";

export const alt = "KindCare — the private family space for helping a parent, every day";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "80px",
          background: "linear-gradient(160deg, #e8f7f4 0%, #f8fbfa 52%, #ffe9e1 100%)",
          color: "#0b4a86",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 6, color: "#0b4a86" }}>
          KINDCARE · A SKILLBINDER LLC PRODUCT
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 84,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
            maxWidth: 950,
          }}
        >
          KindCare keeps your family close to Mom.
        </div>
        <div style={{ marginTop: 30, fontSize: 34, lineHeight: 1.4, color: "#13233d", maxWidth: 900 }}>
          Moments, voice notes, reminders, and everyday support — in one private,
          invite-only family space.
        </div>
        <div
          style={{
            marginTop: 44,
            display: "flex",
            alignSelf: "flex-start",
            background: "#ff724f",
            color: "#ffffff",
            fontSize: 28,
            fontWeight: 700,
            padding: "16px 30px",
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
