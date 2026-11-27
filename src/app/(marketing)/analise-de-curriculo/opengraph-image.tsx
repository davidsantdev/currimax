import { ImageResponse } from "next/og";
import { OgArt } from "@/lib/og";

export const alt = "Análise de currículo grátis com IA — Currículo Prime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<OgArt eyebrow="Diagnóstico gratuito · resultado em ~1 minuto" title="Análise de currículo com IA." subtitle="Descubra seu score de contratação e os erros que estão te tirando das entrevistas." />, size);
}
