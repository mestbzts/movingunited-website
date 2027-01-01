import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ArticleBody from "@/components/ArticleBody";
import { formatDate, getPost, posts } from "@/posts";
import { getService } from "@/services";
import { postImages } from "@/postImages";
import article0 from "@/articles/0.md?raw";
import article1 from "@/articles/1.md?raw";
import article2 from "@/articles/2.md?raw";
import article3 from "@/articles/3.md?raw";
import article4 from "@/articles/4.md?raw";
import article5 from "@/articles/5.md?raw";

// by post id
const articles = [article0, article1, article2, article3, article4, article5];

const BlogDetail = () => {
	const { id } = useParams();
	const post = getPost(id);
	const service = getService(post?.service);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [id]);

	if (!post) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<h1 className="text-4xl font-bold mb-4">Blog Not Found</h1>
					<Button asChild>
						<Link to="/blog">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Blog
						</Link>
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="bg-ink text-white py-10">
				<div className="container mx-auto px-4">
					<Button variant="ghost" asChild className="mb-4 text-primary-foreground hover:bg-primary-foreground/10">
						<Link to="/blog">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Blog
						</Link>
					</Button>
					<Badge className="mb-4">{post.category}</Badge>
					<h1 className="text-4xl md:text-5xl font-bold mb-4">{post.title}</h1>
					<div className="flex items-center gap-4 text-sm">
						<div className="flex items-center gap-2">
							<Calendar className="h-4 w-4" />
							Updated {formatDate(post.updated)}
						</div>
						<span>•</span>
						<span>Moving United Team</span>
					</div>
				</div>
			</div>

			<article className="container mx-auto px-4 py-12 max-w-4xl">
				<img
					src={postImages[post.id]}
					alt={post.title}
					className="w-full h-[400px] object-cover rounded-lg mb-8 shadow-lg"
				/>

				<ArticleBody text={articles[post.id]} />

				<div className="mt-12 p-8 bg-muted rounded-lg text-center">
					<h2 className="text-2xl font-bold mb-4">Need Moving Help?</h2>
					<p className="text-muted-foreground mb-6">
						Our professional team is ready to make your move stress-free
					</p>
					<Button size="lg" asChild>
						<Link to="/contact">Get a Free Quote</Link>
					</Button>
					{service && (
						<p className="mt-4">
							<Link to={`/services/${service.slug}`} className="text-primary underline">
								More about {service.name.toLowerCase()}
							</Link>
						</p>
					)}
				</div>

				<h2 className="text-2xl font-bold mt-12 mb-4">More moving guides</h2>
				<ul className="list-disc pl-6 space-y-2">
					{posts.filter((p) => p.id !== post.id).map((p) => (
						<li key={p.id}>
							<Link to={`/blog/${p.slug}`} className="text-primary underline">{p.title}</Link>
						</li>
					))}
				</ul>

				<div className="mt-8 text-center">
					<Button variant="outline" asChild>
						<Link to="/blog">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to All Posts
						</Link>
					</Button>
				</div>
			</article>
		</div>
	);
};

export default BlogDetail;
