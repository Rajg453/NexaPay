import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';

interface BankAccount {
  _id: string;
  bankName: string;
  accountNumberLast4: string;
  balance: number;
}

export const AddMoney = () => {
  const [amount, setAmount] = useState<string>('');
  const [source, setSource] = useState<'instant' | 'card' | 'upi'>('instant');
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<string>('');
  const [promoCode, setPromoCode] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [step, setStep] = useState<'form' | 'pin' | 'receipt'>('form');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    totalAdded: number;
    bonus: number;
    newBalance: number;
    reference: string;
  } | null>(null);

  const navigate = useNavigate();

  // Fetch linked bank accounts (if any) for UPI top-up option
  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const data = await apiFetch('/banks');
        setBanks(data);
        if (data.length > 0) {
          setSelectedBankId(data[0]._id);
        }
      } catch {
        // Ignore if user has no linked banks yet
      }
    };
    fetchBanks();
  }, []);

  const executeAddMoney = async () => {
    setError('');
    setIsLoading(true);
    try {
      const res = await apiFetch('/wallet/add', {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(amount),
          source,
          bankAccountId: source === 'upi' ? selectedBankId : undefined,
          promoCode: promoCode.trim() || undefined,
        }),
      });

      setReceipt({
        totalAdded: res.totalAdded,
        bonus: res.bonus || 0,
        newBalance: res.wallet?.balance ?? Number(amount),
        reference: res.transaction?.reference || `DEP_${Date.now()}`,
      });
      setStep('receipt');
    } catch (err: any) {
      setError(err.message || 'Failed to add money');
      setStep('form');
    } finally {
      setIsLoading(false);
    }
  };

  const handleProceed = () => {
    setError('');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }

    if (source === 'instant') {
      // Instant top-up executes right away
      executeAddMoney();
    } else {
      // Card / UPI asks for a simulated PIN or CVV
      setPin('');
      setStep('pin');
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((source === 'card' && pin.length < 3) || (source === 'upi' && pin.length < 4)) {
      setError(source === 'card' ? 'Enter a 3-digit CVV.' : 'Enter your 4-digit UPI PIN.');
      return;
    }
    executeAddMoney();
  };

  return (
    <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '640px', margin: '0 auto', width: '100%' }}>
      {step === 'form' && (
        <>
          <div>
            <h2 style={{ color: 'var(--text-main)', fontSize: '24px', margin: '0 0 6px 0' }}>Add Money to Wallet</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '14px' }}>
              Enter an amount, choose a funding source, and optionally apply promo code <strong>NEXA50</strong>.
            </p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          {/* Amount Input + Quick Chips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input
              type="number"
              className="auth-input"
              placeholder="₹ 0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ fontSize: '22px', fontWeight: 700 }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              {['500', '1000', '2000'].map((val) => (
                <button
                  key={val}
                  type="button"
                  className="btn-secondary"
                  onClick={() => setAmount(val)}
                >
                  ₹{val}
                </button>
              ))}
            </div>
          </div>

          {/* Funding Source Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
              Funding Source
            </label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={source === 'instant' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setSource('instant')}
                style={{ flex: 1, minWidth: '140px', padding: '10px 14px' }}
              >
                ⚡ Instant Top-Up
              </button>
              <button
                type="button"
                className={source === 'card' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setSource('card')}
                style={{ flex: 1, minWidth: '140px', padding: '10px 14px' }}
              >
                💳 Demo Card •••• 4242
              </button>
              {banks.length > 0 && (
                <button
                  type="button"
                  className={source === 'upi' ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setSource('upi')}
                  style={{ flex: 1, minWidth: '140px', padding: '10px 14px' }}
                >
                  🏦 Linked Bank (UPI)
                </button>
              )}
            </div>

            {source === 'upi' && banks.length > 0 && (
              <select
                className="auth-input"
                value={selectedBankId}
                onChange={(e) => setSelectedBankId(e.target.value)}
              >
                {banks.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.bankName} (•••• {b.accountNumberLast4}) — Balance: ₹{b.balance}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Optional Promo Code */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
              Promo Code (Optional — try <span style={{ color: 'var(--primary)' }}>NEXA50</span> on ₹100+)
            </label>
            <input
              type="text"
              className="auth-input"
              placeholder="Enter promo code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: '6px' }}
            onClick={handleProceed}
            disabled={isLoading || !amount || Number(amount) <= 0}
          >
            {isLoading ? 'Processing...' : `Add ₹${amount || '0'} to Wallet`}
          </button>
        </>
      )}

      {step === 'pin' && (
        <form onSubmit={handlePinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', textAlign: 'center', maxWidth: '360px', margin: '0 auto', width: '100%' }}>
          <h2 style={{ margin: 0, color: 'var(--text-main)' }}>
            {source === 'card' ? 'Enter Card CVV' : 'Enter 4-Digit UPI PIN'}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
            Adding <strong>₹{amount}</strong> to your NexaPay Wallet
          </p>

          {error && <div className="auth-error">{error}</div>}

          <input
            type="password"
            maxLength={source === 'card' ? 3 : 4}
            className="auth-input"
            placeholder={source === 'card' ? '•••' : '••••'}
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
              {isLoading ? 'Adding...' : 'Confirm & Add'}
            </button>
          </div>
        </form>
      )}

      {step === 'receipt' && receipt && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center', padding: '16px 0' }}>
          <div style={{
            width: '68px', height: '68px', borderRadius: '50%',
            backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10b981',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px'
          }}>
            ✓
          </div>
          <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Money Added Successfully!</h2>
          <p style={{ margin: 0, fontSize: '30px', fontWeight: 800, color: 'var(--primary)' }}>
            +₹{receipt.totalAdded.toFixed(2)}
          </p>
          {receipt.bonus > 0 && (
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#10b981' }}>
              Includes ₹{receipt.bonus} NEXA50 Cashback Bonus!
            </span>
          )}
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '15px' }}>
            New Wallet Balance: <strong>₹{receipt.newBalance.toFixed(2)}</strong>
          </p>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '12px' }}>
            Ref: {receipt.reference}
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: '10px', minWidth: '220px' }}
            onClick={() => navigate('/')}
          >
            Back to Dashboard
          </button>
        </div>
      )}
    </div>
  );
};
