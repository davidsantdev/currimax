import { ImageResponse } from "next/og";
import { OgArt } from "@/lib/og";

export const alt = "Criar currículo do zero com IA — Currículo Prime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<OgArt eyebrow="Sem currículo? Sem problema." title="Crie seu currículo do zero, com IA." subtitle="Responda perguntas simples. A IA aprofunda suas conquistas e monta um currículo profissional." />, size);
}
