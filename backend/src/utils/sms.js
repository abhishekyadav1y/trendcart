// Optional Twilio SMS sender. If TWILIO_* env vars aren't set, this
// silently no-ops and the OTP is only logged — useful for local dev
// without paying for SMS credits.

let client = null;

async function getClient() {
  if (client) return client;
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) return null;

  const { default: twilio } = await import('twilio'); // npm install twilio (not in package.json by default)
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  return client;
}

export async function sendOtpSms(toMobile, otp) {
  const c = await getClient();

  if (!c) {
    console.info(`[TrendCart backend] (Twilio not configured) OTP for ${toMobile}: ${otp}`);
    return { delivered: false };
  }

  await c.messages.create({
    body: `Your TrendCart OTP is ${otp}. It expires in 5 minutes.`,
    from: process.env.TWILIO_FROM_NUMBER,
    to: `+91${toMobile}`, // adjust country code as needed
  });

  return { delivered: true };
}
