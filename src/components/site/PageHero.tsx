// Editorial page header used across the site: numbered mono label, a large
// headline with an italic serif accent, and a big outlined index number.
import type { ReactNode } from "react";
import Words from "./Words";
import TorontoClock from "./TorontoClock";

type Props = {
  index: string;
  label: string;
  title: string;
  accent?: string;
  children?: ReactNode;
  actions?: ReactNode;
};

const PageHero = ({ index, label, title, accent, children, actions }: Props) => (
  <section data-no-reveal className="relative overflow-hidden border-b">
    {/* big outlined number in the background */}
    <div
      aria-hidden="true"
      className="text-outline pointer-events-none absolute -right-6 -top-10 select-none font-extrabold leading-none text-secondary/25 text-[42vw] md:text-[26vw]"
    >
      {index}
    </div>
    <div className="container relative mx-auto px-4 pt-14 pb-16 md:pt-24 md:pb-24">
      <div className="flex items-center gap-4 mb-10">
        <span className="label-mono">
          ({index}) — {label}
        </span>
        <span className="h-px flex-1 bg-border" />
        <TorontoClock className="hidden sm:inline-flex" />
      </div>
      <h1 className="max-w-5xl text-5xl font-extrabold leading-[0.95] sm:text-6xl md:text-8xl">
        <Words text={title} />
        {accent && (
          <span className="accent">
            <Words text={accent} delay={title.split(" ").length * 0.06} />
          </span>
        )}
      </h1>
      {children && (
        <div className="mt-8 max-w-2xl text-lg text-muted-foreground md:text-xl word-in" style={{ animationDelay: "0.35s" }}>
          {children}
        </div>
      )}
      {actions && (
        <div className="mt-10 flex flex-col gap-3 sm:flex-row word-in" style={{ animationDelay: "0.5s" }}>
          {actions}
        </div>
      )}
    </div>
  </section>
);

export default PageHero;
