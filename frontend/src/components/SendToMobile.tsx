import React, { useState } from 'react';
import { apiFetch } from '../services/api';

interface SendToMobileProps {
  onClose: () => void;
}

const QUICK_CONTACTS = [
  { name: 'Aarav', phone: '9876543210' },
  { name: 'Priya', phone: '9123456780' },
  { name: 'Rohan', phone: '9988776655' },
];

export const SendToMobile = ({ onClose }: SendToMobileProps) => {
  const [mobileNumber, setMobileNumber] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [step, setStep] = useState<'form' | 'pin' | 'receipt'>('form');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [txRef, setTxRef] = useState('');

  // Validate form before asking for 4-digit UPI PIN
  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }
    setStep('pin');
  };

  // Submit transfer after 4-digit PIN entry
  const handleConfirmPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (pin.length < 4) {
      setError('Please enter your 4-digit UPI PIN.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiFetch('/transactions/send-mobile', {
        method: 'POST',
        body: JSON.stringify({
          mobileNumber: mobileNumber.trim(),
          recipientName: recipientName.trim() || undefined,
          amount: Number(amount),
          note: note.trim() || undefined,
        }),
      });
      setTxRef(res.transaction?.reference || `MOB_${Date.now()}`);
      setStep('receipt');
    } catch (err: any) {
      setError(err.message || 'Transfer failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(74, 4, 78, 0.35)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(6px)',
    }}>
      <div className="glass-card" style={{
        width: '92%',
        maxWidth: '400px',
        padding: '28px',
        borderRadius: '24px',
        position: 'relative',
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px', right: '16px',
            background: 'none', border: 'none',
            fontSize: '20px', cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          ✖
        </button>

        {step === 'form' && (
          <form onSubmit={handleContinue} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '22px' }}>Send to Mobile</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '13px' }}>
              Pay any mobile number instantly from your NexaPay wallet.
            </p>

            {/* Quick Contacts */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {QUICK_CONTACTS.map((c) => (
                <button
                  key={c.phone}
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                  onClick={() => {
                    setMobileNumber(c.phone);
                    setRecipientName(c.name);
                  }}
                >
                  👤 {c.name}
                </button>
              ))}
            </div>

            {error && <div className="auth-error">{error}</div>}

            <input
              type="tel"
              maxLength={10}
              className="auth-input"
              placeholder="10-digit mobile number"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
              required
            />

            <input
              type="number"
              className="auth-input"
              placeholder="Amount (₹)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            {/* Quick Amount Chips */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {['100', '500', '1000'].map((val) => (
                <button
                  key={val}
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, padding: '8px' }}
                  onClick={() => setAmount(val)}
                >
                  ₹{val}
                </button>
              ))}
            </div>

            <input
              type="text"
              className="auth-input"
              placeholder="Add a note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '4px' }}>
              Continue to Pay ₹{amount || '0'}
            </button>
          </form>
        )}

        {step === 'pin' && (
          <form onSubmit={handleConfirmPin} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center' }}>
            <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Enter 4-Digit UPI PIN</h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
              Paying <strong>₹{amount}</strong> to <strong>{recipientName || mobileNumber}</strong>
            </p>

            {error && <div className="auth-error">{error}</div>}

            <input
              type="password"
              maxLength={4}
              className="auth-input"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px' }}
              autoFocus
              required
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setStep('form')}>
                Back
              </button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Confirm & Pay'}
              </button>
            </div>
          </form>
        )}

        {step === 'receipt' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center', padding: '12px 0' }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10b981',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px'
            }}>
              ✓
            </div>
            <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Payment Successful!</h2>
            <p style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>₹{amount}</p>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
              Sent to {recipientName ? `${recipientName} (${mobileNumber})` : mobileNumber}
            </p>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '12px' }}>Ref: {txRef}</p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginTop: '8px' }}
              onClick={() => {
                onClose();
                window.location.reload();
              }}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
