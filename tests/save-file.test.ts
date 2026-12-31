import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { saveFile } from "@/lib/save-file";

/** A browser that answers every request with `respond`. Returns the links that were clicked. */
function fakeBrowser(t: TestContext, respond: () => Response) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(globalThis, "fetch", async () => respond());
  const clicked: { href: string; download: string }[] = [];
  const createElement = () => {
    const link = { href: "", download: "", click: () => clicked.push({ href: link.href, download: link.download }) };
    return link;
  };
  Object.assign(globalThis, { document: { createElement } });
  t.after(() => Reflect.deleteProperty(globalThis, "document"));
  return clicked;
}

test("a good answer is downloaded under its name, and the file is let go later", async (t) => {
  const clicked = fakeBrowser(t, () => new Response("picture"));
  const revoke = t.mock.method(URL, "revokeObjectURL");
  assert.equal(await saveFile("/image?year=2026", "g-track-wrapped-2026.jpg"), null);
  assert.equal(clicked.length, 1);
  assert.equal(clicked[0].download, "g-track-wrapped-2026.jpg");
  assert.match(clicked[0].href, /^blob:/);
  assert.equal(revoke.mock.callCount(), 0);
  t.mock.timers.tick(60_000);
  assert.equal(revoke.mock.callCount(), 1);
});

test("a failed save downloads nothing and says what to do", async (t) => {
  let respond = () => new Response(null, { status: 401 });
  const clicked = fakeBrowser(t, () => respond());
  assert.match((await saveFile("/image", "a.jpg")) ?? "", /signed out/);
  respond = () => new Response(null, { status: 500 });
  assert.match((await saveFile("/image", "a.jpg")) ?? "", /didn't save/);
  respond = () => {
    throw new TypeError("offline");
  };
  assert.match((await saveFile("/image", "a.jpg")) ?? "", /didn't save/);
  assert.equal(clicked.length, 0);
});
