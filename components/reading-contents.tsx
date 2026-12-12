"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./reading-contents.module.css";

type Props = {
  sections: { id: string; title: string }[];
  title: string;
  label: string;
  action: { href: string; label: string };
};

export default function ReadingContents({ sections, title, label, action }: Props) {
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const id = useId();

  useEffect(() => {
    const headings = sections.map(section => document.getElementById(section.id));
    let frame = 0;
    function measure() {
      frame = 0;
      const edge = Math.max(96, Math.min(window.innerHeight * 0.23, 180));
      let index = 0;
      for (let i = 0; i < headings.length; i++) {
        if ((headings[i]?.getBoundingClientRect().top ?? Infinity) > edge) break;
        index = i;
      }
      setCurrent(index);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  useEffect(() => {
    if (!expanded) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setExpanded(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpanded(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);

  if (!sections.length) return null;
  return (
    <aside ref={root} className={styles.reader}>
      <p>{title}</p>
      <button type="button" ref={toggle} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(open => !open)}>
        <span>{current + 1} / {sections.length}</span>
        <strong>{sections[current]?.title}</strong>
        <ChevronDown aria-hidden="true" size={17} />
      </button>
      <nav id={id} aria-label={label} onClick={() => setExpanded(false)}>
        {sections.map((section, index) => (
          <a key={section.id} href={`#${section.id}`} aria-current={index === current ? "location" : undefined}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {section.title}
          </a>
        ))}
        <a href={action.href} className={styles.action}>
          {action.label}<ArrowUpRight aria-hidden="true" size={15} />
        </a>
      </nav>
    </aside>
  );
}
