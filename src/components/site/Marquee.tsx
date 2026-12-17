// Big scrolling strip of words, alternating bold sans and italic serif.
const Marquee = ({ words, className = "" }: { words: string[]; className?: string }) => {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span
            className={
              i % 2
                ? "font-serif italic font-normal text-[#7fd4c9] px-6"
                : "font-extrabold uppercase tracking-tight px-6"
            }
          >
            {w}
          </span>
          <span className="text-[#e8893c] text-[0.5em]">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div className="marquee-track flex w-max animate-[marquee_40s_linear_infinite]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
};

export default Marquee;
