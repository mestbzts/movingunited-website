import { useEffect, useState } from "react";

type IGPost = { id: string; caption?: string; image: string; permalink: string };

const MAX_POSTS = 6;

// Latest Instagram posts. Shows nothing until the feed returns some.
const InstagramPosts = () => {
  const [posts, setPosts] = useState<IGPost[]>([]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/instagram")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && Array.isArray(data?.posts)) setPosts(data.posts.slice(0, MAX_POSTS));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (!posts.length) return null;
  return (
    <div className="mu-posts">
      {posts.map((post) => (
        <a key={post.id} href={post.permalink} target="_blank" rel="noopener noreferrer">
          <img
            src={post.image}
            alt={post.caption?.replace(/\s+/g, " ").trim().slice(0, 100) || "Instagram post by Moving United"}
            loading="lazy"
          />
        </a>
      ))}
    </div>
  );
};

export default InstagramPosts;
