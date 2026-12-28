import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ArticleView } from "@/components/site3/ArticleView";
import { articleHead } from "@/components/site3/article-head";
import { fetchPost, type BlogPost } from "@/lib/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await fetchPost(params.slug);
    if (!post) throw notFound();
    // Article réservé au Guide : son adresse est sous /guide.
    if (!post.show_in_blog) throw redirect({ to: "/guide/$slug", params, statusCode: 301 });
    return post;
  },
  head: ({ loaderData }) => articleHead(loaderData as BlogPost | undefined, "blog"),
  component: BlogArticle,
});

function BlogArticle() {
  return <ArticleView post={Route.useLoaderData()} kind="blog" />;
}
