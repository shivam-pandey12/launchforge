import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpArticlePage } from "@/components/help/help-pages";
import { getHelpArticle, helpArticles } from "@/lib/help/content";

export function generateStaticParams() {
  return helpArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getHelpArticle(slug);
  return {
    title: article ? `${article.title} Help` : "Help",
    description: article?.summary || "LaunchForge help guide."
  };
}

export default async function HelpArticleRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getHelpArticle(slug);
  if (!article) notFound();
  return <HelpArticlePage article={article} />;
}
