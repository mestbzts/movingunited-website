// Renders the small part of Markdown our articles use: ## and ### headings,
// "- " and "1. " lists, paragraphs, **bold** and [links](/path).
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

const inline = (text: string): ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className="text-foreground">{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const [, label, href] = link;
    const className = "text-primary underline";
    return href.startsWith("/") ? (
      <Link key={i} to={href} className={className}>{label}</Link>
    ) : (
      <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>
    );
  });

const ArticleBody = ({ text }: { text: string }) => (
  <div className="text-lg leading-relaxed text-muted-foreground">
    {text.trim().split(/\n{2,}/).map((block, i) => {
      if (block.startsWith("### ")) return <h3 key={i} className="mt-6 mb-2 text-xl font-bold text-foreground">{block.slice(4)}</h3>;
      if (block.startsWith("## ")) return <h2 key={i} className="mt-10 mb-4 text-2xl font-bold text-foreground">{block.slice(3)}</h2>;
      const ordered = /^\d+\. /.test(block);
      if (ordered || block.startsWith("- ")) {
        const List = ordered ? "ol" : "ul";
        return (
          <List key={i} className={`mb-4 space-y-2 pl-6 ${ordered ? "list-decimal" : "list-disc"}`}>
            {block.split("\n").map((item) => (
              <li key={item}>{inline(item.replace(/^(- |\d+\. )/, ""))}</li>
            ))}
          </List>
        );
      }
      return <p key={i} className="mb-4">{inline(block)}</p>;
    })}
  </div>
);

export default ArticleBody;
