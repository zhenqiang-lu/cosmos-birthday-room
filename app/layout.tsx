import type { Metadata, Viewport } from "next";
import "../github-pages/styles.css";

export const metadata: Metadata = {
  title: "月牙湾 · 孤岛漫游",
  description: "在月牙湾听海、散步，捡起喜欢的贝壳，放在想去的地方。",
  icons: { icon: "/assets/icon.png", apple: "/assets/icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#163f43",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
