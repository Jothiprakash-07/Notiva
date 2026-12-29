import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { clientCors } from "../services/clientCors.js";

test("production accepts native clients and only listed browser origins", async t => {
  const app = express();
  app.use(clientCors({ NODE_ENV: "production", CORS_ALLOWED_ORIGINS: "https://web.example.org" }));
  app.use((req, res) => res.sendStatus(req.headers.authorization ? 200 : 401));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  const send = (headers, method = "GET") => fetch(`http://127.0.0.1:${server.address().port}/`, { headers, method });
  assert.equal((await send({})).status, 401);
  assert.equal((await send({ Authorization: "Bearer fixture" })).status, 200);
  for (const Origin of ["null", "https://web.example.org.invalid", "http://web.example.org"]) {
    const denied = await send({ Origin }, "POST");
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
  }
  const Origin = "https://web.example.org";
  const preflight = await send({ Origin, "Access-Control-Request-Method": "PATCH" }, "OPTIONS");
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), Origin);
  assert.match(preflight.headers.get("access-control-allow-headers"), /Authorization/);
  assert.equal((await send({ Origin, Authorization: "Bearer fixture" })).status, 200);
});

test("Render defaults closed to browsers and development retains LAN access", () => {
  for (const value of ["*", "http://web.example.org", "https://web.example.org/path", "null"]) {
    assert.throws(() => clientCors({ RENDER: "true", CORS_ALLOWED_ORIGINS: value }), /exact HTTPS/);
  }
  const req = { method: "GET", headers: { origin: "http://localhost:8081" } };
  const res = { vary() {}, status(code) { assert.equal(code, 403); return this; }, json() { return "denied"; } };
  assert.equal(clientCors({ RENDER: "true" })(req, res, assert.fail), "denied");
  let origin;
  clientCors({})(req, { setHeader(name, value) { if (name === "Access-Control-Allow-Origin") origin = value; } }, () => {});
  assert.equal(origin, "*");
});
