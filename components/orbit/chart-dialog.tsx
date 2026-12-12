"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Orbit from "./orbit";
import { orbitLanguage } from "./language";
import type { OrbitData } from "@/lib/celestial/orbit-data";
import type { ReportLocale } from "@/lib/report-i18n";

type Props = {
  data: OrbitData;
  locale: ReportLocale;
  names: string[];
  signs: string[];
  onDismiss: () => void;
  onInspect: (body: string) => void;
};
export default function ChartDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const root = document.documentElement,
      prev = root.style.overflow;
    node.showModal();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
      node.close();
    };
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className="dp-overlay"
      aria-label={orbitLanguage(props.locale).name}
      onCancel={(e) => {
        e.preventDefault();
        props.onDismiss();
      }}
    >
      <Orbit {...props} demo={false} onCreate={props.onDismiss} />
    </dialog>,
    document.body,
  );
}
