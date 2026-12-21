"use client";

import { useState } from "react";
import styles from "../collection.module.css";

export function ShareLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return status === "manual" ? (
    <label className={styles.copyFallback}>
      Copy this public link
      <input readOnly value={url} onFocus={event => event.target.select()} />
    </label>
  ) : (
    <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
      {status === "copied" ? "Link copied ✓" : "Copy public link"}
    </button>
  );
}
