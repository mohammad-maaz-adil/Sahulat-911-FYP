const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // In a real production app, use a real SMTP service like SendGrid, AWS SES, etc.
  // For this environment, we will use a mock or ethereal if needed, or just console.log if no credentials.
  
  // Create a transporter
  const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
  });

  const message = {
    from: `${process.env.FROM_NAME || 'Sahulat 911'} <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  };

  try {
    const info = await transporter.sendMail(message);
    console.log('Message sent: %s', info.messageId);
  } catch (error) {
    console.error('Email send failed:', error);
    // In dev environment, just log the token so we can use it
    console.log('------------------------------------------');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message: ${options.message}`);
    console.log('------------------------------------------');
  }
};

module.exports = sendEmail;
