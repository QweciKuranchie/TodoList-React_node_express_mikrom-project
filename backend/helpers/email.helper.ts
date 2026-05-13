import nodemailer from "nodemailer";

// Email configuration for maildev (development)
// In production, you would use real email service like Gmail, SendGrid, etc.
const mailHost = process.env.MAIL_HOST || "localhost";
const mailPort = parseInt(process.env.MAIL_PORT || "1025");

console.log(`[Email] Configuring transporter with host: ${mailHost}, port: ${mailPort}`);

const emailTransporter = nodemailer.createTransport({
  host: mailHost,
  port: mailPort,
  secure: false, // true for 465, false for other ports
  auth: process.env.MAIL_USER
    ? {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      }
    : undefined,
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    if (process.env.NODE_ENV === "test") {
      console.log(`[Email] Skipping email in test: ${options.subject}`);
      return;
    }
    const mailOptions = {
      from: process.env.MAIL_FROM || "noreply@express-app.com",
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || options.html.replace(/<[^>]*>/g, ""), // Strip HTML tags for text version
    };

    console.log(`[Email] Sending email to: ${options.to}, subject: ${options.subject}`);
    const info = await emailTransporter.sendMail(mailOptions);
    console.log(`[Email] Email sent successfully! Message ID: ${info.messageId}`);
  } catch (error) {
    console.error("[Email] Failed to send email:", error);
    throw error;
  }
};

export const sendWelcomeEmail = async (email: string): Promise<void> => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
          }
          .header {
            background-color: #007bff;
            color: white;
            padding: 20px;
            border-radius: 5px 5px 0 0;
            text-align: center;
          }
          .content {
            padding: 20px;
          }
          .footer {
            background-color: #f9f9f9;
            padding: 10px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to TODO App!</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>Thank you for creating an account with us! We're excited to have you on board.</p>
            <p>Your account has been successfully created with the email address: <strong>${email}</strong></p>
            <p>You can now log in and start using our application.</p>
            <p>If you have any questions or need assistance, please don't hesitate to contact us.</p>
            <p>Best regards</p>
          </div>
          <div class="footer">
            <p>&copy; 2025. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Welcome to TODO App - Account Created Successfully",
    html: htmlContent,
  });
};

export const sendPasswordResetEmail = async (
  email: string,
  resetLink: string
): Promise<void> => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
          }
          .header {
            background-color: #111827;
            color: white;
            padding: 16px;
            border-radius: 5px 5px 0 0;
            text-align: center;
          }
          .content {
            padding: 20px;
          }
          .button {
            display: inline-block;
            margin-top: 12px;
            padding: 12px 18px;
            background-color: #6366f1;
            color: white;
            text-decoration: none;
            border-radius: 6px;
          }
          .footer {
            background-color: #f9f9f9;
            padding: 10px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Password Reset</h2>
          </div>
          <div class="content">
            <p>We received a request to reset your password.</p>
            <p>If you made this request, click the button below to set a new password:</p>
            <p><a class="button" href="${resetLink}">Reset Password</a></p>
            <p>If you did not request this, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 TODO App. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Reset your password",
    html: htmlContent,
  });
};
