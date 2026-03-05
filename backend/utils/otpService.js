const nodemailer = require('nodemailer');
const twilio = require('twilio');

// ─── Email Transporter ───────────────────────────────────────────────────────
const emailTransporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ─── Generate 6-digit OTP ────────────────────────────────────────────────────
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// ─── OTP Email Template ──────────────────────────────────────────────────────
const otpEmailTemplate = (otp, name = 'Valued Customer') => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Georgia', serif; background: #FFF8F0; margin: 0; padding: 0; }
    .container { max-width: 500px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #CC5500, #D4AF37); padding: 30px; text-align: center; }
    .header h1 { color: #fff; font-size: 22px; margin: 0; letter-spacing: 1px; }
    .header p { color: rgba(255,255,255,0.85); margin: 5px 0 0; font-size: 13px; }
    .body { padding: 35px 30px; text-align: center; }
    .greeting { color: #2C2C2C; font-size: 16px; margin-bottom: 20px; }
    .otp-box { background: linear-gradient(135deg, #FFF3E0, #FFF8F0); border: 2px dashed #CC5500; border-radius: 12px; padding: 25px; margin: 25px 0; }
    .otp-label { color: #888; font-size: 13px; margin-bottom: 10px; }
    .otp-code { color: #CC5500; font-size: 42px; font-weight: bold; letter-spacing: 10px; font-family: 'Courier New', monospace; }
    .timer { color: #888; font-size: 13px; margin-top: 15px; }
    .warning { background: #FFF3CD; border-left: 4px solid #D4AF37; padding: 12px 15px; border-radius: 6px; margin: 20px 0; font-size: 13px; color: #856404; text-align: left; }
    .footer { background: #2C2C2C; padding: 20px; text-align: center; color: #888; font-size: 12px; }
    .footer span { color: #D4AF37; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✨ Shri Sanmuga Jewellers</h1>
      <p>Premium Gold & Diamond Jewellery</p>
    </div>
    <div class="body">
      <p class="greeting">Dear <strong>${name}</strong>, your login OTP is ready!</p>
      <div class="otp-box">
        <div class="otp-label">Your One-Time Password</div>
        <div class="otp-code">${otp}</div>
        <div class="timer">⏱ Valid for <strong>10 minutes</strong></div>
      </div>
      <div class="warning">
        🔒 Never share this OTP with anyone. Our team will never ask for your OTP.
      </div>
      <p style="color: #888; font-size: 13px;">If you did not request this OTP, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>© 2024 <span>Shri Sanmuga Jewellers</span> | Trusted Since Decades</p>
      <p>📍 Your City | 📞 +91 XXXXX XXXXX</p>
    </div>
  </div>
</body>
</html>
`;

// ─── Send Email OTP ──────────────────────────────────────────────────────────
const sendEmailOTP = async (email, otp, name) => {
    // In development, log to console if email not configured
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
        console.log(`[DEV MODE] Email OTP for ${email}: ${otp}`);
        return { success: true, mode: 'console' };
    }

    try {
        await emailTransporter.sendMail({
            from: `"Shri Sanmuga Jewellers" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: email,
            subject: `${otp} - Your OTP for Shri Sanmuga Jewellers Login`,
            html: otpEmailTemplate(otp, name)
        });
        return { success: true, mode: 'email' };
    } catch (error) {
        console.error('Email send error:', error.message);
        throw new Error('Failed to send email OTP. Please try again.');
    }
};

// ─── Send SMS OTP ─────────────────────────────────────────────────────────── 
const sendSMSOTP = async (phone, otp) => {
    // In development, log to console if Twilio not configured
    if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID.startsWith('ACxxx')) {
        console.log(`[DEV MODE] SMS OTP for ${phone}: ${otp}`);
        return { success: true, mode: 'console' };
    }

    try {
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
            body: `${otp} is your OTP for Shri Sanmuga Jewellers login. Valid for 10 minutes. Do not share with anyone.`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone.startsWith('+') ? phone : `+91${phone}`
        });
        return { success: true, mode: 'sms' };
    } catch (error) {
        console.error('SMS send error:', error.message);
        throw new Error('Failed to send SMS OTP. Please try again.');
    }
};

module.exports = { generateOTP, sendEmailOTP, sendSMSOTP };
