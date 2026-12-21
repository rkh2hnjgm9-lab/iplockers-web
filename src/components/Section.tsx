import type { ReactNode } from "react";

export default function Section({
  eyebrow, title, children, alt, testId,
}: { eyebrow?: string; title?: string; children: ReactNode; alt?: boolean; testId?: string }) {
  return (
    <section data-testid={testId} className={`py-20 ${alt ? "bg-canvas-alt" : ""}`}>
      <div className="mx-auto max-w-[1180px] px-6">
        {(eyebrow || title) && (
          <div className="mb-10">
            {eyebrow && <span className="font-display text-xs tracking-[0.2em] text-brand-ink">{eyebrow}</span>}
            {title && <h2 className="mt-2 text-3xl font-bold">{title}</h2>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
