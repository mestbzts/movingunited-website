// Splits text into words that rise in one after another.
const Words = ({ text, delay = 0, step = 0.06, className = "" }: { text: string; delay?: number; step?: number; className?: string }) => (
  <>
    {text.split(" ").map((w, i) => (
      <span key={i} className={`word-in ${className}`} style={{ animationDelay: `${delay + i * step}s` }}>
        {w}
        {"\u00a0"}
      </span>
    ))}
  </>
);

export default Words;
