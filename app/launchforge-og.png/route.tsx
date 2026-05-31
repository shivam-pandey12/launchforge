import { ImageResponse } from "next/og";

export const runtime = "edge";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F7F1E6",
          color: "#11100D",
          padding: "76px",
          fontFamily: "Georgia, serif",
          border: "18px solid #11100D"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "28px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "106px",
              height: "106px",
              borderRadius: "32px",
              background: "#11100D",
              color: "#E8D69A",
              fontSize: "36px",
              fontWeight: 800
            }}
          >
            LF
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "56px", fontWeight: 800 }}>LaunchForge</div>
            <div style={{ fontFamily: "Arial, sans-serif", letterSpacing: "0.18em", fontSize: "22px", color: "#7B7468" }}>
              BY MH HORIZON
            </div>
          </div>
        </div>
        <div>
          <div style={{ fontSize: "80px", lineHeight: 0.95, maxWidth: "860px", fontWeight: 800 }}>
            Launch smarter. Ship with confidence.
          </div>
          <div style={{ marginTop: "28px", fontFamily: "Arial, sans-serif", fontSize: "30px", color: "#4F493F" }}>
            Public launch pages, update timelines, readiness tools, and share-ready Dispatch pages.
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
