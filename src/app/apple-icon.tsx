import { ImageResponse } from "next/og";

// Home-screen icon: wax seal on the dark wood ground (apple icons
// must not be transparent).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#2e2015",
        }}
      >
        <div
          style={{
            width: 128,
            height: 128,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 28%, #c4463c, #a6342c 55%, #7e241e)",
            color: "#f6e3c2",
            fontSize: 80,
            fontWeight: 700,
          }}
        >
          G
        </div>
      </div>
    ),
    { ...size },
  );
}
