// ============================================================================
// KAAVYA SILKS · LIVE REAL EMAIL OTP ENGINE (EmailJS)
// Sends real 6-digit verification codes straight to the user's inbox!
// Passes BOTH standard EmailJS One-Time Password template keys ({{email}},
// {{passcode}}, {{time}}) AND custom keys ({{to_email}}, {{to_name}}, {{otp_code}})
// so Lokesh's template_66ds7xi delivers cleanly on the first try!
// ============================================================================
import emailjs from '@emailjs/browser';

const SERVICE_ID = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
const TEMPLATE_ID = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
const PUBLIC_KEY = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

export function hasRealEmailOtpConfig() {
  return Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);
}

export function generateSixDigitOtp() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

export async function sendEmailOtp({ email, name, code }) {
  if (!hasRealEmailOtpConfig()) {
    return {
      deliveredLive: false,
      error: 'EmailJS keys are not configured in .env.',
    };
  }

  try {
    const expiry = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        email,
        to_email: email,
        user_email: email,
        name: name || email.split('@')[0],
        to_name: name || email.split('@')[0],
        passcode: code,
        otp_code: code,
        code,
        time: `${expiry} IST (15 mins)`,
        brand_name: 'KAAVYA SILKS',
      },
      { publicKey: PUBLIC_KEY }
    );
    return { deliveredLive: true };
  } catch (err) {
    console.error('EmailJS OTP delivery error:', err);
    return {
      deliveredLive: false,
      error: err?.text || err?.message || 'Unable to send OTP email. Check EmailJS template "To Email" field.',
    };
  }
}
