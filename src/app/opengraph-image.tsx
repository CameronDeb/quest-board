import { ImageResponse } from "next/og";
import { SITE_TAGLINE } from "@/lib/site";

// Social share card (OpenGraph). Applies site-wide as the fallback
// for every route without its own opengraph-image.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `Guildwork — ${SITE_TAGLINE}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          background: "linear-gradient(160deg, #362718, #2e2015 60%, #241811)",
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 32% 28%, #c4463c, #a6342c 55%, #7e241e)",
            color: "#f6e3c2",
            fontSize: 78,
            fontWeight: 700,
          }}
        >
          G
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 92,
            fontWeight: 700,
            color: "#f1e4c7",
          }}
        >
          Guildwork
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 34,
            color: "#c9a55c",
            letterSpacing: 2,
          }}
        >
          A quest board for local trades · Tucson, AZ
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 24,
            color: "rgba(241, 228, 199, 0.6)",
          }}
        >
          Post a quest · A verified business claims it · Escrow-protected bounty
        </div>
      </div>
    ),
    { ...size },
  );
}
