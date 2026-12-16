"use client";

import { useEffect, useRef } from "react";
import { mountGame } from "../github-pages/js/main.js";

export default function Home() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return mountGame(canvas.current, "/assets/");
  }, []);

  return (
    <main>
      <canvas ref={canvas} aria-label="月薪三千 · 打工人模拟器" />
      <p role="status">闹钟响了…</p>
    </main>
  );
}
