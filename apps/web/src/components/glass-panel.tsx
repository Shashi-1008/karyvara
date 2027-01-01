import type { ReactNode } from "react";

type GlassPanelProps = {
  children: ReactNode;
  className?: string;
};

/** Layered glass surface. Depth through light, not decoration. */
export function GlassPanel({ children, className = "" }: GlassPanelProps) {
  return (
    <section
      className={
        "rounded-panel border border-line bg-ink-900/70 shadow-panel backdrop-blur-xl " +
        className
      }
    >
      {children}
    </section>
  );
}
