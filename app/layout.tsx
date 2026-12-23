import type { Metadata, Viewport } from "next";
import "../github-pages/styles.css";

export const metadata: Metadata = {
  title: "湖畔平层 · 240㎡室内漫游",
  description: "漫游 240 平方米湖景住宅，一体化客餐厨、三间卧室、独立茶室与藏酒室。从客厅走到窗边，探索日常生活的细节。",
  icons: { icon: "/residence/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#292924",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
