const nodemailer = require('nodemailer');
const env = require('../config/environment');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    if (!env.EMAIL_USER || !env.EMAIL_PASS || env.EMAIL_USER === 'your_email@gmail.com') {
      console.warn(
        '[EmailService] Email credentials not configured. ' +
        'Password reset emails will be logged to console instead of sent.\n' +
        'Set EMAIL_HOST, EMAIL_USER, and EMAIL_PASS in your .env file to enable real email delivery.'
      );
      return null;
    }
    transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,
      secure: env.EMAIL_SECURE,
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Sends a password reset email.
 * If email is not configured, logs the reset link to the console (dev workflow).
 */
const sendPasswordResetEmail = async ({ to, name, resetLink }) => {
  const t = getTransporter();

  if (!t) {
    // Dev/test fallback — never pretend an email was sent
    console.log('\n========== PASSWORD RESET LINK (email not configured) ==========');
    console.log(`To: ${to}`);
    console.log(`Name: ${name}`);
    console.log(`Reset Link: ${resetLink}`);
    console.log('================================================================\n');
    return { sent: false, devLink: resetLink };
  }

  const mailOptions = {
    from: env.EMAIL_FROM,
    to,
    subject: 'CAMPUS360 — Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a5f; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">CAMPUS360</h1>
          <p style="color: #90caf9; margin: 4px 0 0;">University Management System</p>
        </div>
        <div style="padding: 32px; background: #f9fafb; border: 1px solid #e5e7eb;">
          <h2 style="color: #1e3a5f;">Password Reset Request</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset the password for your CAMPUS360 account. 
             Click the button below to set a new password:</p>
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetLink}" 
               style="background: #1e3a5f; color: white; padding: 14px 28px; 
                      text-decoration: none; border-radius: 6px; font-weight: bold;">
              Reset My Password
            </a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">
            This link will expire in <strong>1 hour</strong>. 
            If you did not request a password reset, please ignore this email — 
            your password will remain unchanged.
          </p>
          <p style="color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; padding-top: 16px;">
            If the button above does not work, copy and paste this URL into your browser:<br/>
            <a href="${resetLink}" style="color: #1e3a5f;">${resetLink}</a>
          </p>
        </div>
        <div style="padding: 16px; text-align: center; color: #9ca3af; font-size: 12px;">
          © ${new Date().getFullYear()} CAMPUS360 University Management System
        </div>
      </div>
    `,
  };

  await t.sendMail(mailOptions);
  return { sent: true };
};

const sendWelcomeEmail = async ({ to, name, role }) => {
  const t = getTransporter();
  if (!t) {
    console.log(`[EmailService] Welcome email would be sent to ${to} (${name}) as ${role}`);
    return { sent: false };
  }

  const mailOptions = {
    from: env.EMAIL_FROM,
    to,
    subject: 'Welcome to CAMPUS360',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e3a5f; padding: 24px; text-align: center;">
          <h1 style="color: white; margin: 0;">CAMPUS360</h1>
        </div>
        <div style="padding: 32px;">
          <h2>Welcome, ${name}!</h2>
          <p>Your CAMPUS360 account has been created successfully as a <strong>${role}</strong>.</p>
          <p>Log in at: <a href="${env.FRONTEND_URL}">${env.FRONTEND_URL}</a></p>
        </div>
      </div>
    `,
  };

  await t.sendMail(mailOptions);
  return { sent: true };
};

module.exports = { sendPasswordResetEmail, sendWelcomeEmail };
