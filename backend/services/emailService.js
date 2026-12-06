const nodemailer = require('nodemailer');

const hasSmtpConfig = () => {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
};

const createTransporter = () => {
  if (!hasSmtpConfig()) {
    return null;
  }

  if (process.env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      secure: String(process.env.EMAIL_SECURE || '').toLowerCase() === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const buildVerificationMessage = (email, code) => {
  const appName = process.env.APP_NAME || 'GitHub Portfolio';
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  return {
    from,
    to: email,
    subject: `${appName}: код подтверждения`,
    text: [
      `Ваш код подтверждения: ${code}`,
      '',
      'Код действует 15 минут. Если вы не регистрировались, просто проигнорируйте это письмо.',
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827">
        <h2 style="margin:0 0 12px">Подтверждение email</h2>
        <p style="margin:0 0 16px">Введите этот код в приложении ${appName}:</p>
        <div style="display:inline-block;padding:12px 18px;border-radius:10px;background:#0f172a;color:#ffffff;font-size:28px;font-weight:700;letter-spacing:6px">
          ${code}
        </div>
        <p style="margin:16px 0 0;color:#64748b">Код действует 15 минут.</p>
      </div>
    `,
  };
};

const sendVerificationEmail = async (email, code) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.warn(`[email] SMTP не настроен. Код для ${email}: ${code}`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  await transporter.sendMail(buildVerificationMessage(email, code));
  return { sent: true };
};

module.exports = { sendVerificationEmail };
