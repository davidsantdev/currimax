import { ImageResponse } from "next/og";
import { OgArt } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — Seu próximo emprego começa no currículo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <OgArt
        eyebrow={`Baseado em estudos de ${site.research.researchers} pesquisadores`}
        title="Seu próximo emprego começa no currículo."
        subtitle="A IA analisa cada linha do seu currículo e reconstrói o que está te impedindo de ser chamado."
      />
    ),
    size,
  );
}
