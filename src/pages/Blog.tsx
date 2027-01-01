import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import BigMoveImg from "@/assets/bigmove.webp";
import Staging from "@/assets/staging.webp";
import Move from "@/assets/move.webp";
import Fragile from "@/assets/fragile.webp";
import Office from "@/assets/office.webp";
import Cost from "@/assets/residential-moving.webp";
import { postPath, posts } from "@/posts";
import PageHero from "@/components/site/PageHero";

const images = [BigMoveImg, Staging, Office, Fragile, Move, Cost]; // by post id
const blogs = posts.map((p) => ({ ...p, summary: p.description, images: [images[p.id]] }));

const categories = ["All", ...Array.from(new Set(blogs.map((b) => b.category)))];

const Blog = () => {
	const [selectedCategory, setSelectedCategory] = useState("All");
	const navigate = useNavigate();

	const filteredBlogs =
		selectedCategory === "All"
			? blogs
			: blogs.filter((b) => b.category === selectedCategory);

	return (
		<div className="min-h-screen">
			{/* Hero Section */}
			<PageHero title="The moving" accent="blog">
        Expert advice, tips, and guides to make your move easier and more efficient.
      </PageHero>

			{/* Category Bar */}
			<div className="flex flex-wrap justify-center gap-2 sm:gap-4 px-4 py-4 sm:py-6 bg-gray-100 sm:sticky top-0 z-10">
				{categories.map((cat) => (
					<button
						key={cat}
						className={`px-4 py-2 rounded-full text-sm font-semibold ${
							selectedCategory === cat
								? "bg-primary text-white"
								: "bg-white text-primary border border-primary"
						}`}
						onClick={() => setSelectedCategory(cat)}
						type="button"
					>
						{cat}
					</button>
				))}
			</div>

			{/* Blog Grid */}
			<section className="py-12 container mx-auto px-4">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{filteredBlogs.map((blog) => (
						<Card
							key={blog.id}
							className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer flex flex-col"
							role="button"
							tabIndex={0}
							onClick={() => {
								window.scrollTo(0, 0);
								navigate(postPath(blog.id));
							}}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") {
									e.preventDefault();
									window.scrollTo(0, 0);
									navigate(postPath(blog.id));
								}
							}}
						>
							{blog.images && blog.images[0] && (
								<img
									src={blog.images[0]}
									alt={blog.title}
									loading="lazy"
									className="w-full h-56 object-cover object-center rounded-t-lg"
								/>
							)}
							<div className="p-6 flex flex-col flex-1">
								<div className="text-xs text-primary font-semibold mb-2">
									{blog.category}
								</div>
								<h2 className="text-xl font-bold mb-2">{blog.title}</h2>
								<p className="text-sm text-muted-foreground mb-4">
									{blog.summary}
								</p>
								<Link
									to={postPath(blog.id)}
									onClick={(e) => {
										e.stopPropagation();
										window.scrollTo(0, 0);
									}}
									className="mt-auto text-primary font-semibold underline text-sm text-left"
									style={{ width: "fit-content" }}
								>
									Read More
								</Link>
							</div>
						</Card>
					))}
				</div>
			</section>
		</div>
	);
};

export default Blog;
