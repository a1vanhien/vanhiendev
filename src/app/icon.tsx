import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/**
 * Generated favicon — the site monogram on the accent colour.
 */
export default function Icon(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#6366f1",
          color: "#ffffff",
          fontSize: 20,
          fontWeight: 700,
          borderRadius: 8,
        }}
      >
        D
      </div>
    ),
    { ...size },
  );
}
