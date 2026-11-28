import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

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
          background: "#070B12",
          borderRadius: 7,
          border: "1px solid #1E293B",
          position: "relative",
        }}
      >
        <span
          style={{
            color: "#F8FAFC",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "-0.04em",
          }}
        >
          A
        </span>
        <div
          style={{
            position: "absolute",
            bottom: 4,
            left: 6,
            right: 6,
            height: 3,
            borderRadius: 2,
            background: "linear-gradient(90deg, #E2E8F0 0%, #0076FF 70%, #DC2626 100%)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
