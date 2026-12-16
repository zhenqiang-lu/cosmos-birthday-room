import type { Metadata, Viewport } from "next";
import "../github-pages/styles.css";

export const metadata: Metadata = {
  title: "月薪三千 · 打工人模拟器",
  description: "从合租房醒来，挤地铁、赶报表，攒下属于自己的一间房。",
  icons: { icon: "/assets/icon.png", apple: "/assets/icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#36291f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
