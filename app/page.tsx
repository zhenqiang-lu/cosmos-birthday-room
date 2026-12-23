"use client";

import { useEffect, useRef } from "react";
import { mountResidence } from "../residence/main.js";

export default function Home() {
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    if (scene.current) return mountResidence(scene.current);
  }, []);

  return (
    <main ref={scene}>
      <h1 aria-label="湖畔平层 · 240㎡室内漫游">湖畔平层 · 240㎡室内漫游</h1>
      <canvas aria-label="住宅漫游，可拖动环顾，用方向键或屏幕摇杆行走" tabIndex={0} />
    </main>
  );
}
