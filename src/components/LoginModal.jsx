import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { sendOtp, verifyOtp } from '../utils/otp';

const MOBILE_RE = /^[6-9]\d{9}$/; // Indian mobile numbers
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginModal({ show, onClose, onSuccess }) {
  const [step, setStep] = useState('identify'); // identify | otp
  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [demoOtp, setDemoOtp] = useState('');
  const inputRef = useRef(null);

  const { login } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (show) {
      setStep('identify');
      setIdentifier('');
      setOtp('');
      setError('');
      setDemoOtp('');
      setCooldown(0);
    }
  }, [show]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  if (!show) return null;

  const isValidIdentifier = MOBILE_RE.test(identifier) || EMAIL_RE.test(identifier);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidIdentifier) {
      setError('Enter a valid 10-digit mobile number or email address.');
      return;
    }
    setLoading(true);
    const res = await sendOtp(identifier, name.trim() || identifier);
    setLoading(false);
    if (res.ok) {
      setDemoOtp('');
      setStep('otp');
      setCooldown(30);
      showToast(`OTP sent to ${identifier}`);
    } else {
      setError(res.error || 'Could not send OTP.');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    if (otp.trim().length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }
    setLoading(true);
    const res = await verifyOtp(identifier, otp);
    setLoading(false);
    if (res.ok) {
      login(res.user, res.token);
      showToast('Logged in successfully 🎉');
      onClose();
      onSuccess?.();
    } else {
      setError(res.error || 'OTP verification failed.');
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    const res = await sendOtp(identifier);
    setLoading(false);
    if (res.ok) {
      setDemoOtp('');
      setCooldown(30);
      showToast('OTP resent');
    }
  };

  return (
    <div className="tc-modal-backdrop" onClick={onClose}>
      <div
        className="tc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="tc-modal__close" onClick={onClose} aria-label="Close">×</button>

        <h2 id="login-title" className="tc-modal__title">
          {step === 'identify' ? 'Login to TrendCart' : 'Verify OTP'}
        </h2>

        {step === 'identify' && (
          <form onSubmit={handleSendOtp} className="tc-form">
            <label className="tc-field">
              <span>Your name</span>
              <input
                type="text"
                placeholder="e.g. Aditi Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="tc-field">
              <span>Mobile number or email</span>
              <input
                ref={inputRef}
                type="text"
                placeholder="9876543210 or you@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </label>

            {error && <p className="tc-form__error">{error}</p>}

            <button className="btn tc-btn tc-btn--primary w-100" type="submit" disabled={loading}>
              {loading ? 'Sending OTP…' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerify} className="tc-form">
            <p className="tc-modal__hint">
              We've sent a 6-digit code to <strong>{identifier}</strong>.
            </p>

            <label className="tc-field">
              <span>Enter OTP</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                autoFocus
                required
              />
            </label>

            {error && <p className="tc-form__error">{error}</p>}

            <button className="btn tc-btn tc-btn--primary w-100" type="submit" disabled={loading}>
              {loading ? 'Verifying…' : 'Verify & Login'}
            </button>

            <div className="tc-form__row">
              <button type="button" className="tc-link-btn" onClick={() => setStep('identify')}>
                ← Change number
              </button>
              <button
                type="button"
                className="tc-link-btn"
                onClick={handleResend}
                disabled={cooldown > 0}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
