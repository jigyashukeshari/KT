import { ImageResponse } from "next/og";
import siteConfig from "@/data/site-config.json";
import { readFileSync } from "node:fs";
import path from "node:path";

const MARK = `data:image/svg+xml;base64,${readFileSync(path.join(process.cwd(), "public/keshari-mark.svg")).toString("base64")}`;

export const alt = "Keshari Travels – tour packages and hotel booking";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Default share image for every page that doesn't have its own photo.
export default function OpengraphImage() {
  const { website, contact } = siteConfig;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #004e64 0%, #003b4d 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#ffd166", letterSpacing: 4 }}>
          TOUR PACKAGES · HOTELS · TRAVEL BOOKING
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={MARK} width={130} height={172} alt="" />
            <div style={{ display: "flex", fontSize: 96, fontWeight: 700, lineHeight: 1 }}>
              {website.name}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 40, opacity: 0.9 }}>
            Nepal · Char Dham · Kashmir · Manali · Jim Corbett
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, opacity: 0.85 }}>
          <span>Gurugram · Raxaul</span>
          <span>{contact.phone}</span>
        </div>
      </div>
    ),
    size,
  );
}
