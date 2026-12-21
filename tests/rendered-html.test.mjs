import assert from "node:assert/strict";
import { readFile, access, readdir } from "node:fs/promises";
import test from "node:test";

test("应用首页渲染打工人游戏画布", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", {status:404}) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>月薪三千 · 打工人模拟器<\/title>/);
  assert.match(html, /<canvas[^>]+aria-label="月薪三千 · 打工人模拟器"/);
  assert.doesNotMatch(html, /COSMOS|LIVE ORBIT/);
});

test("GitHub Pages 在子目录下独立运行，静态资源与构建版一致", async () => {
  const html = await readFile("github-pages/index.html", "utf8");
  assert.match(html, /<canvas[^>]+aria-label="月薪三千 · 打工人模拟器"/);
  assert.ok(html.includes('src="./js/boot.js"'));
  assert.doesNotMatch(html, /(?:href|src)=["']\//);
  await access("github-pages/styles.css");
  for (const dir of ["github-pages/assets", "dist/client/assets"]) {
    const images = (await readdir(dir)).filter(name => /\.(png|jpe?g|webp)$/i.test(name));
    assert.deepEqual(images, ["icon.png"]);
  }
  for (const path of ["icon.png", "audio/music.wav"]) {
    assert.deepEqual(await readFile("github-pages/assets/"+path), await readFile("dist/client/assets/"+path));
  }
});
