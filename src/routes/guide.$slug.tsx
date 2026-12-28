import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ArticleView } from "@/components/site3/ArticleView";
import { articleHead } from "@/components/site3/article-head";
import { fetchPost, type BlogPost } from "@/lib/blog";

export const Route = createFileRoute("/guide/$slug")({
  loader: async ({ params }) => {
    const post = await fetchPost(params.slug);
    if (!post) throw notFound();
    // Article réservé au Blog : son adresse est sous /blog.
    if (!post.show_in_guide) throw redirect({ to: "/blog/$slug", params, statusCode: 301 });
    return post;
  },
  head: ({ loaderData }) => articleHead(loaderData as BlogPost | undefined, "guide"),
  component: GuideArticle,
});

function GuideArticle() {
  return <ArticleView post={Route.useLoaderData()} kind="guide" />;
}
