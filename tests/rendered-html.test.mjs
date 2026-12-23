import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

test("应用首页渲染住宅漫游", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", {status:404}) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>湖畔平层 · 240㎡室内漫游<\/title>/);
  assert.match(html, /<canvas[^>]+aria-label="住宅漫游，/);
  assert.doesNotMatch(html, /生日卧室|生日快乐|打工人模拟器|闹钟响了/);
});

test("GitHub Pages 在子目录下独立运行，静态资源与构建版一致", async () => {
  const html = await readFile("github-pages/index.html", "utf8");
  assert.match(html, /<canvas[^>]+aria-label="住宅漫游，/);
  assert.ok(html.includes('src="./residence/tour.js"'));
  assert.doesNotMatch(html, /(?:href|src)=["']\//);
  await access("github-pages/styles.css");
  assert.doesNotMatch(html, /白模|8K/);
  assert.deepEqual(await readFile("github-pages/residence/portrait.jpg"),await readFile("birthday/assets/portrait.jpg"));
  assert.match(html, /<title>湖畔平层 · 240㎡室内漫游<\/title>/);
  for (const path of ["tour.js", "icon.svg", "lake.webp", "stone.webp", "oak.webp", "portrait.jpg", "lighting.bin"]) {
    assert.deepEqual(await readFile("github-pages/residence/"+path), await readFile("dist/client/residence/"+path));
  }
});
