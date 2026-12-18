import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

// Share card for links to the site (Open Graph / X), in the site's Nordic
// style: paper background, ink type, one deep-blue accent. Leads with the main
// selling point: an AI level plus what to improve.

export const alt = `${SITE_NAME} – AI rates your Finnish speaking on the YKI 1–6 scale and shows what to improve`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#f7f6f2";
const INK = "#17191c";
const INK_SOFT = "#41454b";
const INK_MUTED = "#6b6f76";
const INK_FAINT = "#b4b6ba";
const LINE = "#e4e2dc";
const ACCENT = "#1c3d6b";
const SUCCESS = "#2e6a4e";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: BG,
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            paddingRight: 64,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="44" height="44" viewBox="0 0 64 64">
              <rect width="64" height="64" rx="14" fill={ACCENT} />
              <path
                d="M22 14h20c5.523 0 10 4.477 10 10v8c0 5.523-4.477 10-10 10H28l-8.2 7.2c-.97.85-2.48.07-2.34-1.21L18.3 41.2C14.6 39.7 12 36.15 12 32v-8c0-5.523 4.477-10 10-10Z"
                fill="#FFFFFF"
              />
              <rect x="19.5" y="23" width="4" height="10" rx="2" fill={ACCENT} />
              <rect x="26.5" y="18.5" width="4" height="19" rx="2" fill={ACCENT} />
              <rect x="33.5" y="21.5" width="4" height="13" rx="2" fill={ACCENT} />
              <rect x="40.5" y="24.5" width="4" height="7" rx="2" fill={ACCENT} />
            </svg>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: INK }}>
              {SITE_NAME}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 64,
                fontWeight: 500,
                lineHeight: 1.08,
                letterSpacing: -2,
                color: INK,
              }}
            >
              Your YKI speaking answer, rated by AI.
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontSize: 28,
                lineHeight: 1.45,
                color: INK_SOFT,
              }}
            >
              A level on the 1–6 scale, corrections and what to improve.
            </div>
          </div>

          <div style={{ display: "flex", fontSize: 22, color: INK_MUTED }}>
            Kerronta · Mielipide · Tilanne · Puhelu
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignSelf: "center",
            width: 330,
            background: "#ffffff",
            border: `1px solid ${LINE}`,
            borderRadius: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "18px 28px",
              borderBottom: `1px solid ${LINE}`,
              fontSize: 15,
              letterSpacing: 1.5,
              color: INK_MUTED,
            }}
          >
            ESTIMATED LEVEL
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "24px 28px 28px" }}>
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 120,
                  fontWeight: 500,
                  lineHeight: 1,
                  letterSpacing: -6,
                  color: INK,
                }}
              >
                4
              </div>
              <div style={{ display: "flex", fontSize: 32, color: INK_FAINT, marginLeft: 12 }}>
                / 6
              </div>
            </div>
            <div style={{ display: "flex", marginTop: 20, gap: 5 }}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  style={{
                    display: "flex",
                    flex: 1,
                    height: 5,
                    borderRadius: 3,
                    background: n <= 4 ? ACCENT : LINE,
                  }}
                />
              ))}
            </div>
            <div style={{ display: "flex", marginTop: 16, fontSize: 19, color: SUCCESS }}>
              Meets the intermediate level
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
