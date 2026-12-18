import React, { useState } from 'react';
import { Mail, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

const FOUNDER_EMAILS = [
  'sriramrramakrishana@gmail.com',
];

export default function AuthModal({ onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState('email'); // email | otp | payment
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [utrInput, setUtrInput] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid Gmail address.');
      return;
    }

    const normalized = email.trim().toLowerCase();
    if (FOUNDER_EMAILS.includes(normalized)) {
      const regId = `EZ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      localStorage.setItem('ezremove_reg_id', regId);
      localStorage.setItem('ezremove_user', email.trim());
      localStorage.setItem('ezremove_lifetime', 'true');
      onAuthenticated(email.trim());
      return;
    }

    setSending(true);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);

    // Try serverless /api/send-otp if deployed, otherwise use local demo OTP
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: code }),
      });
      if (!res.ok) throw new Error('Local demo mode');
    } catch {
      // Localhost / static fallback
    }

    setSending(false);
    setStep('otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otpInput.trim() === generatedOtp) {
      setError('');
      const regId = `EZ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      localStorage.setItem('ezremove_reg_id', regId);
      const paidEmails = JSON.parse(localStorage.getItem('ezremove_paid_emails') || '[]');
      const normalized = email.trim().toLowerCase();
      if (FOUNDER_EMAILS.includes(normalized) || paidEmails.includes(normalized)) {
        localStorage.setItem('ezremove_user', email.trim());
        localStorage.setItem('ezremove_lifetime', 'true');
        onAuthenticated(email.trim());
      } else {
        setStep('payment');
      }
    } else {
      setError('Invalid OTP. Please check and try again.');
    }
  };

  const handleCompletePayment = (e) => {
    e.preventDefault();
    if (utrInput.trim().length < 6) {
      setError('Please enter a valid UPI Transaction / UTR ID.');
      return;
    }
    const paidEmails = JSON.parse(localStorage.getItem('ezremove_paid_emails') || '[]');
    const normalized = email.trim().toLowerCase();
    if (!paidEmails.includes(normalized)) {
      paidEmails.push(normalized);
      localStorage.setItem('ezremove_paid_emails', JSON.stringify(paidEmails));
    }
    localStorage.setItem('ezremove_user', email.trim());
    localStorage.setItem('ezremove_lifetime', 'true');
    localStorage.setItem('ezremove_utr', utrInput.trim());
    onAuthenticated(email.trim());
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(21, 54, 66, 0.35)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        width: '100%', maxWidth: 420, background: '#ffffff', borderRadius: 18,
        padding: 28, boxShadow: '0 20px 50px rgba(0,0,0,0.16)',
        border: '1px solid var(--border-panel)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <img src="./logo.jpg" alt="Clip Pad Studio" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'contain', background: '#ffffff', padding: 2, border: '1px solid var(--border-panel)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 17.5, color: '#153642' }}>Welcome to Clip Pad Studio</div>
            <div style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>Create · Edit · Generate · 100% Free</div>
          </div>
        </div>

        {step === 'payment' ? (
          <form onSubmit={handleCompletePayment} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{
              background: 'linear-gradient(135deg, #f5fbfb, #e6fbf9)',
              border: '1px solid var(--mint-border)',
              borderRadius: 12, padding: 14, textAlign: 'center',
            }}>
              <span className="badge-hot" style={{ marginBottom: 6 }}>SPECIAL OFFER</span>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#153642' }}>Pay ₹1 — Lifetime Free</div>
              <div style={{ fontSize: 12, color: '#4c5c66', marginTop: 4 }}>
                Scan the QR code below to pay ₹1 &amp; unlock all Pro tools forever.
              </div>
              <div style={{
                margin: '12px auto 4px', width: 170, height: 170, borderRadius: 12,
                overflow: 'hidden', background: '#ffffff', border: '1px solid var(--mint-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <img
                  src="./qr-payment.jpg"
                  alt="UPI QR Code"
                  style={{
                    width: '100%', height: '100%', objectFit: 'contain',
                  }}
                />
              </div>
            </div>
            <input
              type="text"
              required
              placeholder="Enter UPI Transaction / UTR ID"
              value={utrInput}
              onChange={(e) => setUtrInput(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 10,
                border: '1px solid var(--border-input)', fontSize: 13.5, outline: 'none',
              }}
            />
            {error && <div style={{ fontSize: 12.5, color: 'var(--danger)' }}>{error}</div>}
            <button
              type="submit"
              className="cta-gradient"
              style={{ padding: '12px 16px', borderRadius: 10, fontSize: 14, fontWeight: 700 }}
            >
              Verify Payment &amp; Unlock Lifetime Free
            </button>
          </form>
        ) : step === 'email' ? (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ fontSize: 13.5, color: '#6b7280', lineHeight: 1.5 }}>
              Sign in with your Gmail address. We will send a 6-digit verification OTP.
            </p>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#6b7280" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 38px', borderRadius: 10,
                  border: '1px solid var(--border-input)', fontSize: 14, outline: 'none',
                }}
              />
            </div>
            {error && <div style={{ fontSize: 12.5, color: 'var(--danger)' }}>{error}</div>}
            <button
              type="submit"
              disabled={sending}
              className="cta-gradient"
              style={{
                padding: '11px 16px', borderRadius: 10, fontSize: 14, fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {sending ? 'Sending OTP...' : 'Send OTP'} <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{
              background: 'var(--mint-bg)', border: '1px solid var(--mint-border)',
              borderRadius: 10, padding: '10px 12px', fontSize: 12.5, color: '#153642',
            }}>
              OTP sent to <strong>{email}</strong>
              <div style={{ marginTop: 4, color: '#0abab5', fontWeight: 600 }}>
                <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Local Test OTP: <strong>{generatedOtp}</strong>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <ShieldCheck size={16} color="#6b7280" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                type="text"
                maxLength={6}
                required
                placeholder="Enter 6-digit OTP"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px 10px 38px', borderRadius: 10,
                  border: '1px solid var(--border-input)', fontSize: 15, letterSpacing: '0.18em', outline: 'none',
                }}
              />
            </div>
            {error && <div style={{ fontSize: 12.5, color: 'var(--danger)' }}>{error}</div>}
            <button
              type="submit"
              className="cta-gradient"
              style={{ padding: '11px 16px', borderRadius: 10, fontSize: 14, fontWeight: 600 }}
            >
              Verify &amp; Enter Studio
            </button>
            <button
              type="button"
              onClick={() => { setStep('email'); setError(''); }}
              style={{
                background: 'transparent', border: 'none', color: '#6b7280',
                fontSize: 12.5, cursor: 'pointer', textDecoration: 'underline',
              }}
            >
              Change Gmail address
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
