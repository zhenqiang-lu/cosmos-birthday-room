"use client";

import { useEffect, useRef } from "react";
import { mountGame } from "../github-pages/js/main.js";

export default function Home() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return mountGame(canvas.current, (key: string) => `/assets/audio/${key}.wav`);
  }, []);

  return (
    <main>
      <canvas ref={canvas} aria-label="月牙湾 · 孤岛漫游" />
      <p role="status">正在抵达月牙湾…</p>
    </main>
  );
}
