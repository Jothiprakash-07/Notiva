/* global __dirname */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../services/apiConfig.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});

function loadConfig(url, development = false) {
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    __DEV__: development,
    process: { env: { EXPO_PUBLIC_API_URL: url } },
  });
  return exports.API_BASE_URL;
}

test("development accepts an explicit HTTP LAN URL", () => {
  assert.equal(loadConfig("http://192.168.0.15:5000", true), "http://192.168.0.15:5000");
});

test("development retains the existing fallback and accepts ADB reverse", () => {
  assert.equal(loadConfig(undefined, true), "http://192.168.1.239:5000");
  assert.equal(loadConfig("http://127.0.0.1:5000", true), "http://127.0.0.1:5000");
});

test("EAS production resolves Render while development keeps the LAN default", () => {
  const { development, production } = require("../eas.json").build;
  assert.equal(development.environment, "development");
  assert.equal(loadConfig(development.env?.EXPO_PUBLIC_API_URL, true), "http://192.168.1.239:5000");
  assert.equal(production.environment, "production");
  assert.equal(loadConfig(production.env.EXPO_PUBLIC_API_URL), "https://notiva-tcov.onrender.com");
});

test("release accepts explicit HTTPS and normalizes trailing slashes", () => {
  assert.equal(loadConfig("https://api.example.com"), "https://api.example.com");
  assert.equal(loadConfig(" https://api.example.com/base/// "), "https://api.example.com/base");
});

for (const url of [
  "http://api.example.com",
  "https://localhost",
  "https://api.localhost",
  "https://127.0.0.1",
  "https://192.168.0.15",
  "https://10.0.0.1",
  "https://172.16.4.5",
  "https://api.internal",
  "https://2130706433",
  "https://0x7f.0.0.1",
]) {
  test(`release rejects ${url}`, () => {
    assert.throws(() => loadConfig(url), /HTTPS with a public DNS hostname/);
  });
}

test("release rejects missing and whitespace-only configuration", () => {
  assert.throws(() => loadConfig(undefined), /EXPO_PUBLIC_API_URL is required/);
  assert.throws(() => loadConfig("  "), /EXPO_PUBLIC_API_URL is required/);
});

test("config rejects ambiguous authority and invalid URL components", () => {
  for (const url of [
    "https://[::1]",
    "https://user:password@api.example.com",
    "https://api.example.com:65536",
    "https://api.example.com?mode=preview",
    "https://api.example.com#fragment",
  ]) {
    assert.throws(() => loadConfig(url), /EXPO_PUBLIC_API_URL/);
  }
});
