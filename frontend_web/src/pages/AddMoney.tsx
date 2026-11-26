import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const AddMoney = () => {
  const [amount, setAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return;

    setIsLoading(true);
    try {
      // Payment gateway integration removed
      alert(`₹${amount} added to your wallet!`);
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h2 style={{ color: 'var(--text-main)', fontSize: '24px' }}>Add Money to Wallet</h2>
      <p style={{ color: 'var(--text-muted)' }}>Enter the amount you wish to add to your NexaPay wallet.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="number" 
          placeholder="₹ 0.00" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ 
            padding: '12px 16px', 
            fontSize: '20px', 
            borderRadius: '12px', 
            border: '1px solid var(--border)',
            outline: 'none',
            background: 'var(--card-bg)'
          }} 
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn-secondary" onClick={() => setAmount('500')}>₹500</button>
          <button className="btn-secondary" onClick={() => setAmount('1000')}>₹1000</button>
          <button className="btn-secondary" onClick={() => setAmount('2000')}>₹2000</button>
        </div>
      </div>

      <button 
        className="btn-primary" 
        style={{ marginTop: '20px' }} 
        onClick={handlePayment}
        disabled={isLoading || !amount || Number(amount) <= 0}
      >
        {isLoading ? 'Processing...' : 'Proceed to Pay'}
      </button>
    </div>
  );
};
