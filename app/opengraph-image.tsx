import { ImageResponse } from "next/og";

export const alt =
  "Secret Santa Generator — a wrapped red gift under a Christmas tree on a dark green background";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          position: "relative",
          background:
            "linear-gradient(160deg, #06120d 0%, #0b2419 55%, #050f0a 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 620,
            height: 620,
            borderRadius: 999,
            display: "flex",
            background:
              "radial-gradient(circle, rgba(226,59,59,0.35) 0%, rgba(226,59,59,0) 70%)",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 30,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#fcd34d",
          }}
        >
          <div
            style={{ width: 56, height: 3, background: "#fcd34d", display: "flex" }}
          />
          Free · No signup
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 92,
            lineHeight: 1.02,
            fontWeight: 700,
            color: "#fef3c7",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span>Secret Santa</span>
          <span>Generator</span>
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 36,
            color: "#a1a1aa",
            display: "flex",
          }}
        >
          Anonymous wishlists · Up to 10 players · Live reveal
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 26,
            color: "#71717a",
            display: "flex",
          }}
        >
          wishlist-santa.vercel.app
        </div>
        <div
          style={{
            position: "absolute",
            right: 96,
            bottom: 96,
            width: 220,
            height: 180,
            display: "flex",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 10,
              display: "flex",
              background: "linear-gradient(145deg, #ef4444, #991b1b)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 96,
              top: 0,
              width: 28,
              height: 180,
              background: "#fbbf24",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 76,
              width: 220,
              height: 28,
              background: "#fbbf24",
              display: "flex",
            }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
