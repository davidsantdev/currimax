import { ImageResponse } from "next/og";
import { OgArt } from "@/lib/og";

export const alt = "Metodologia e pesquisa — Currículo Prime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<OgArt eyebrow="A pesquisa por trás da IA" title="Não é opinião. É pesquisa." subtitle="Múltiplos estudos sobre o mercado e sobre o que quem contrata gosta de ler, aplicados em cada linha." />, size);
}
