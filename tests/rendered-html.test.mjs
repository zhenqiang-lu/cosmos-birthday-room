import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

test("应用首页渲染生日卧室", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", {status:404}) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>生日快乐<\/title>/);
  assert.match(html, /<canvas[^>]+aria-label="生日卧室，/);
  assert.doesNotMatch(html, /打工人模拟器|闹钟响了/);
});

test("GitHub Pages 在子目录下独立运行，静态资源与构建版一致", async () => {
  const html = await readFile("github-pages/index.html", "utf8");
  assert.match(html, /<canvas[^>]+aria-label="生日卧室，/);
  assert.ok(html.includes('src="./birthday/scene.js"'));
  assert.doesNotMatch(html, /(?:href|src)=["']\//);
  await access("github-pages/styles.css");
  assert.match(html, /<title>生日快乐<\/title>/);
  for (const path of ["scene.js", "cake.svg", "paris.webp", "gallery.webp", "rug.webp", "portrait.jpg", "title.svg", "script.woff2"]) {
    assert.deepEqual(await readFile("github-pages/birthday/"+path), await readFile("dist/client/birthday/"+path));
  }
});
