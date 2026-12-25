import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.js";

test("static server serves the app and blocks traversal", async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const home = await fetch(base + "/");
    assert.equal(home.status, 200);
    assert.match(home.headers.get("content-type"), /text\/html/);
    assert.match(await home.text(), /Me &amp; My Fridge/);
    const js = await fetch(base + "/engine/generator.js");
    assert.equal(js.status, 200);
    assert.match(js.headers.get("content-type"), /javascript/);
    assert.equal((await fetch(base + "/nope.js")).status, 404);
    const trav = await fetch(base + "/..%2f..%2fpackage.json");
    assert.ok([403, 404].includes(trav.status), `traversal returned ${trav.status}`);
  } finally {
    server.close();
  }
});
