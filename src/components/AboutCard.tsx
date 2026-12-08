"use client";

import { useId, useState } from "react";
import { site } from "@/data/site";
import Card from "./Card";
import Icon from "./Icon";

/** Paragraphs shown before "Read more"; the rest slide open on click. */
const PREVIEW = 2;

function Paragraph({ children }: { children: string }) {
  return <p className="text-[13.5px] leading-relaxed text-fg/70">{children}</p>;
}

export default function AboutCard() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const intro = site.about.slice(0, PREVIEW);
  const rest = site.about.slice(PREVIEW);

  return (
    <Card title="About" icon="user" tinted>
      {/* The page grid watches this attribute so neighbouring cards stop stretching while open. */}
      <div data-about-expanded={open || undefined}>
        <div className="space-y-4">
          {intro.map((paragraph) => (
            <Paragraph key={paragraph.slice(0, 24)}>{paragraph}</Paragraph>
          ))}
        </div>

        {rest.length > 0 && (
          <>
            <div
              id={id}
              inert={!open}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="space-y-4 pt-4">
                  {rest.map((paragraph) => (
                    <Paragraph key={paragraph.slice(0, 24)}>{paragraph}</Paragraph>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls={id}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-fg/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-fg/55 transition-colors hover:border-fg/40 hover:text-fg"
            >
              {open ? "Show less" : "Read more"}
              <Icon
                name="chevron"
                className={`h-3 w-3 transition-transform duration-300 ${open ? "-rotate-90" : "rotate-90"}`}
              />
            </button>
          </>
        )}
      </div>
    </Card>
  );
}
