import { ImageResponse } from "next/og";
import { OgArt } from "@/lib/og";

export const alt = "Guias de currículo — Currículo Prime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<OgArt eyebrow="Guias práticos" title="Tudo para o seu currículo ser chamado." subtitle="Estrutura, resumo profissional, verbos de ação, ATS e primeiro emprego." />, size);
}
