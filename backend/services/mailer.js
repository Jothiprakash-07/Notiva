import nodemailer from "nodemailer";

// Replace mailer.send in tests; never log transport errors or message contents.
export const mailer = {
  async send({ to, subject, text }) {
    const env = process.env;
    const { MAIL_TRANSPORT = "smtp", RESEND_API_KEY, MAIL_FROM } = env;
    if (MAIL_TRANSPORT === "resend") {
      if (!RESEND_API_KEY || !MAIL_FROM || typeof to !== "string" || /[,;<>\s]/.test(to)) {
        throw new Error("Mail service unavailable");
      }
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(10000),
          headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, text }),
        });
        if (!response.ok || !(await response.json()).id) throw new Error();
        return;
      } catch {
        throw new Error("Mail service unavailable");
      }
    }
    if (MAIL_TRANSPORT !== "smtp") throw new Error("Mail service unavailable");
    const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) throw new Error("Mail service unavailable");
    const transport = nodemailer.createTransport({
      host: SMTP_HOST, port: Number(SMTP_PORT || 465), secure: SMTP_SECURE === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      logger: false, debug: false,
    });
    await transport.sendMail({ from: SMTP_USER, to, subject, text });
  },
};
