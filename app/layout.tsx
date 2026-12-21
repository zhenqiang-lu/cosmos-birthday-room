import type { Metadata, Viewport } from "next";
import "../github-pages/styles.css";

export const metadata: Metadata = {
  title: "生日快乐",
  description: "走进生日卧室，许个愿，吹灭蜡烛，点亮满天烟花。",
  icons: { icon: "/birthday/cake.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#17115e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
