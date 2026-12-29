import test from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { mailer } from "../services/mailer.js";

const message = { to: "test@example.com", subject: "Verify", text: "Test code" };

function useEnvironment(t, env) {
  const previous = process.env;
  t.after(() => { process.env = previous; });
  process.env = env;
}

test("Resend sends one HTTPS request and hides delivery failures without SMTP fallback", async t => {
  const env = { MAIL_TRANSPORT: "resend", RESEND_API_KEY: "test-key", MAIL_FROM: "app@example.org" };
  useEnvironment(t, env);
  const smtp = t.mock.method(nodemailer, "createTransport", () => assert.fail());
  let result = { ok: true, json: async () => ({ id: "accepted" }) };
  const request = t.mock.method(globalThis, "fetch", async () => result);
  await mailer.send(message);
  const [url, options] = request.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(options.method, "POST");
  assert.equal(options.redirect, "error");
  assert.equal(options.headers.Authorization, "Bearer test-key");
  assert.deepEqual(JSON.parse(options.body), { ...message, from: env.MAIL_FROM, to: [message.to] });
  for (result of [{ ok: false, status: 429 }, { ok: true, json: async () => ({}) }]) {
    await assert.rejects(mailer.send(message), /Mail service unavailable/);
  }
  request.mock.mockImplementation(async () => { throw Error("private content"); });
  await assert.rejects(mailer.send(message), { message: "Mail service unavailable" });
  delete env.RESEND_API_KEY;
  await assert.rejects(mailer.send(message), /Mail service unavailable/);
  assert.equal(request.mock.callCount(), 4);
  assert.equal(smtp.mock.callCount(), 0);
});

test("local SMTP stays the default", async t => {
  useEnvironment(t, { SMTP_HOST: "smtp.gmail.com", SMTP_SECURE: "true",
    SMTP_USER: "local@example.com", SMTP_PASS: "fake" });
  const sendMail = t.mock.fn();
  const transport = t.mock.method(nodemailer, "createTransport", () => ({ sendMail }));
  await mailer.send(message);
  assert.equal(transport.mock.calls[0].arguments[0].secure, true);
  assert.deepEqual(sendMail.mock.calls[0].arguments[0], { ...message, from: "local@example.com" });
});
