"use client";

import { motion } from "framer-motion";

type BirthConsoleProps = {
  onSubmit: () => void;
};

export function BirthConsole({ onSubmit }: BirthConsoleProps) {
  return (
    <motion.section
      className="xp-birth-console"
      initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -18, filter: "blur(8px)" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="xp-origin-title"
    >
      <div className="xp-origin-heading">
        <p><span /> INTERACTIVE ART / 互动艺术演示</p>
        <h1 id="xp-origin-title">走进三维星环</h1>
        <div className="xp-demo-note">以八字与星盘为灵感。不计算八字、星体位置或大运，无需填写出生资料。</div>
      </div>

      <button className="xp-generate-button" type="button" onClick={onSubmit}>
        <span>用示例进入</span>
        <b aria-hidden="true">BEGIN DEMO</b>
        <i aria-hidden="true">↗</i>
      </button>
      <a className="xp-demo-link" href="/astrology?locale=zh">想按出生资料排盘？打开免费星盘 ↗</a>

      <footer>
        <span>LOCAL VISUAL SYNTHESIS</span>
        <span>FIXED DEMO PROFILE</span>
        <span>V.03—BETA</span>
      </footer>
    </motion.section>
  );
}
