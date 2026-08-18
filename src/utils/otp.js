import { apiFetch } from './api';

export async function sendOtp(identifier, name = '') {
  try {
    return await apiFetch('/api/otp/send', {
      method: 'POST',
      body: JSON.stringify({ identifier, name }),
    });
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

export async function verifyOtp(identifier, otp) {
  try {
    return await apiFetch('/api/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, otp }),
    });
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
