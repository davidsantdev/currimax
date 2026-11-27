import { comoFazerCurriculo } from "./como-fazer-curriculo";
import { curriculoAts } from "./curriculo-ats";
import { curriculoPrimeiroEmprego } from "./curriculo-primeiro-emprego";
import { errosNoCurriculo } from "./erros-no-curriculo";
import { resumoProfissional } from "./resumo-profissional-curriculo";
import type { Post } from "./types";
import { verbosDeAcao } from "./verbos-de-acao-curriculo";

export type { Post };

/** Para publicar um novo guia: crie um arquivo nesta pasta e adicione-o aqui. */
const all: Post[] = [comoFazerCurriculo, curriculoAts, errosNoCurriculo, resumoProfissional, curriculoPrimeiroEmprego, verbosDeAcao];

export const posts: Post[] = [...all].sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
