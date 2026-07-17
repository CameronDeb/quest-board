import { ImageResponse } from "next/og";

// Browser-tab favicon: the wax-seal "G".
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 32% 28%, #c4463c, #a6342c 55%, #7e241e)",
          color: "#f6e3c2",
          fontSize: 40,
          fontWeight: 700,
        }}
      >
        G
      </div>
    ),
    { ...size },
  );
}
