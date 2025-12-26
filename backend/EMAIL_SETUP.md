# Email Setup Guide - MailDev Integration

## Overview
Your Express project is now configured to send welcome emails when users create accounts. The setup uses **maildev** for local development testing.

## Docker Setup (Recommended)

The easiest way to run the entire application with email functionality is using Docker:

### 1. Prerequisites
- Docker installed on your system
- Docker Compose installed

### 2. Start All Services
From the project root directory:
```bash
docker-compose up --build
```

This will start:
- **Backend API** on http://localhost:3001
- **Frontend React App** on http://localhost:3000
- **MailDev** web interface on http://localhost:1080
- **MailDev SMTP server** on port 1025

### 3. Access the Application
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **MailDev (Email Viewer):** http://localhost:1080

### 4. Stop Services
```bash
docker-compose down
```

### 5. View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f maildev
```

## Manual Setup (Alternative)

### 1. Install MailDev Globally
```bash
npm install -g maildev
```

Or using pnpm:
```bash
pnpm add -g maildev
```

### 2. Start MailDev
In a terminal window, run:
```bash
maildev
```

You should see output like:
```
MailDev server running at http://127.0.0.1:1080
```

**MailDev Web Interface:** Open http://localhost:1080 in your browser to view sent emails

### 3. Verify Backend Configuration
The email helper is configured with these default settings:
- **Host:** localhost
- **Port:** 1025 (default MailDev SMTP port)
- **From:** noreply@express-app.com

These can be overridden with environment variables:
```
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_FROM=your-email@example.com
MAIL_USER=optional-username
MAIL_PASSWORD=optional-password
```

### 4. Start Your Backend Server
```bash
cd backend
pnpm start
```

## Testing Email Functionality

### Test Registration with Email
1. Make a POST request to `/register`:
```bash
curl -X POST http://localhost:3001/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

2. Check the MailDev web interface at http://localhost:1080
3. You should see the welcome email that was sent

### Via Frontend
1. Open your React app at http://localhost:3000
2. Go to the registration page
3. Create a new account
4. Check http://localhost:1080 for the welcome email

## Production Setup

For production, update the email configuration in [helpers/email.helper.ts](../helpers/email.helper.ts):

### Example: Using Gmail
```typescript
const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASSWORD, // Use App Password for Gmail
  },
});
```

### Example: Using SendGrid
```typescript
const emailTransporter = nodemailer.createTransport({
  host: 'smtp.sendgrid.net',
  port: 587,
  auth: {
    user: 'apikey',
    pass: process.env.SENDGRID_API_KEY,
  },
});
```

## Environment Variables

Create a `.env` file in the backend directory:
```
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_FROM=noreply@express-app.com
MAIL_USER=
MAIL_PASSWORD=
```

## Email Templates

Currently, the system sends a welcome email. You can customize the email template in [helpers/email.helper.ts](../helpers/email.helper.ts) in the `sendWelcomeEmail()` function.

To add more email types (password reset, account verification, etc.), create new functions similar to `sendWelcomeEmail()` and use the `sendEmail()` function.

Example:
```typescript
export const sendPasswordResetEmail = async (email: string, resetToken: string): Promise<void> => {
  const resetLink = `https://yourapp.com/reset-password?token=${resetToken}`;
  const htmlContent = `
    <p>Click <a href="${resetLink}">here</a> to reset your password</p>
  `;
  
  await sendEmail({
    to: email,
    subject: 'Password Reset Request',
    html: htmlContent,
  });
};
```

## Troubleshooting

### Emails not appearing in MailDev?
1. Make sure MailDev is running on port 1025
2. Check backend logs for email errors
3. Verify `MAIL_HOST` and `MAIL_PORT` are correct

### ECONNREFUSED error?
- MailDev is not running. Start it with: `maildev`

### Port 1025 already in use?
Run MailDev on a different port:
```bash
maildev --smtp 1030
```

Then update backend environment variable: `MAIL_PORT=1030`

## Resources
- [MailDev Documentation](https://maildev.github.io/maildev/)
- [Nodemailer Documentation](https://nodemailer.com/)
- [MailDev GitHub](https://github.com/maildev/maildev)
