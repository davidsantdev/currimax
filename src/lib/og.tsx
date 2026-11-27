import { site } from "@/lib/site";

/** Arte padrão das imagens de compartilhamento (Open Graph), renderizada pelo next/og. */
export function OgArt({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#04050a",
        backgroundImage:
          "radial-gradient(circle at 0% 100%, rgba(34,225,255,0.35), transparent 45%), radial-gradient(circle at 100% 0%, rgba(99,102,241,0.55), transparent 50%), radial-gradient(circle at 50% 0%, rgba(99,102,241,0.25), transparent 60%)",
        color: "#fff",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width="56" height="56" viewBox="0 0 32 32">
          <defs>
            <linearGradient id="g" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#b9c1ff" />
              <stop offset="0.55" stopColor="#6366f1" />
              <stop offset="1" stopColor="#22e1ff" />
            </linearGradient>
          </defs>
          <path d="M23.8 8.2A11 11 0 1 0 23.8 23.8" fill="none" stroke="url(#g)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M24.4 10.6l1.35 3.25 3.25 1.35-3.25 1.35-1.35 3.25-1.35-3.25-3.25-1.35 3.25-1.35z" fill="#eafcff" />
        </svg>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>
          <span>Currículo</span>
          <span style={{ color: "#8b93ff", marginLeft: 10 }}>Prime</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            padding: "10px 22px",
            borderRadius: 999,
            border: "2px solid rgba(45,226,200,0.6)",
            color: "#6ff3dc",
            fontSize: 24,
          }}
        >
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: 70, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 30, color: "#aab2cc", maxWidth: 980, lineHeight: 1.35 }}>{subtitle}</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: "#7d85a6" }}>
        <span>{site.url.replace(/^https?:\/\//, "")}</span>
        <span>Diagnóstico gratuito · Otimizado para ATS</span>
      </div>
    </div>
  );
}
