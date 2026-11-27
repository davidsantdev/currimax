import { ImageResponse } from "next/og";
import { getPost, posts } from "@/content/blog";
import { OgArt } from "@/lib/og";

export const alt = "Guia de currículo — Currículo Prime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  return new ImageResponse(
    (
      <OgArt
        eyebrow={`Guia · ${post?.readingMinutes ?? 5} min de leitura`}
        title={post?.title ?? "Guias de currículo"}
        subtitle={post?.description.slice(0, 120) ?? ""}
      />
    ),
    size,
  );
}
