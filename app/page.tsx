"use client";

import { useEffect, useRef } from "react";
import { mountBirthday } from "../birthday/main.js";

export default function Home() {
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    if (scene.current) return mountBirthday(scene.current);
  }, []);

  return (
    <main ref={scene}>
      <h1 aria-label="生日快乐">生日快乐</h1>
      <canvas aria-label="生日卧室，可拖动环顾，用方向键或屏幕摇杆行走" tabIndex={0} />
    </main>
  );
}
