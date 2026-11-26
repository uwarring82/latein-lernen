import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
import { sceneFor } from "./scenes.js";
import { words } from "./vocabulary.js";

test("Offline-Paket enthält App, alle Merkhilfen und installierbare Icons", async () => {
  const scope = "https://example.test/latein-lernen/";
  const handlers = {};
  const cache = new Map();
  let claimed = false;
  const store = {
    async addAll(requests) {
      for (const req of requests) {
        const path = new URL(req.url).pathname.slice(new URL(scope).pathname.length);
        cache.set(req.url, await readFile(new URL(path, import.meta.url)));
      }
    },
    match: key => cache.get(key)
  };
  const caches = { open: async () => store, keys: async () => [] };
  const self = { registration:{scope}, clients:{claim:async () => { claimed=true; }},
    addEventListener:(name,fn)=>{handlers[name]=fn;} };
  vm.runInNewContext(await readFile(new URL("./sw.js", import.meta.url), "utf8"),
    { self, caches, Request, URL, fetch:()=>{throw Error("Offline");} });
  let task;
  const waitUntil = promise => { task=promise; };
  handlers.install({waitUntil}); await task;
  handlers.activate({waitUntil}); await task;
  assert.equal(claimed,true);
  async function offline(path,mode) {
    task=undefined;
    handlers.fetch({request:{url:new URL(path,scope).href,mode,method:"GET"},respondWith:waitUntil});
    return await task;
  }
  const html=(await offline("./","navigate")).toString();
  assert.match(html, /Deine Lernrunde/);
  const deps=[...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map(m=>m[1]);
  for(const path of deps) assert.ok(await offline(path),"HTML-Abhängigkeit "+path);
  for(const [url, data] of cache) {
    if (!new URL(url).pathname.endsWith(".js")) continue;
    for (const [, path] of data.toString().matchAll(/from "(\.\/[^"]+)"/g)) assert.ok(await offline(path),"Modul "+path);
  }
  const scenes=new Set(words.map(w=>sceneFor(w.latin)).filter(Boolean));
  assert.equal(scenes.size,3);
  for(const scene of scenes) {
    assert.ok(scene.alt.trim() && scene.examples.length);
    assert.match((await offline(scene.image)).toString(),/<svg/);
  }
  const manifest=JSON.parse(await offline("./manifest.webmanifest"));
  for(const icon of manifest.icons) assert.ok(await offline(icon.src));
  assert.equal(await offline("../other/","navigate"),undefined);
});
