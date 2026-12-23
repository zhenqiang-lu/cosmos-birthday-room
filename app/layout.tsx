import type { Metadata, Viewport } from "next";
import "../github-pages/styles.css";

export const metadata: Metadata = {
  title: "湖畔平层 · 240㎡室内漫游",
  description: "漫游 240 平方米湖景住宅，一体化客餐厨、三间卧室与独立茶室。支持材质、白模切换及 8K 出图。",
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
