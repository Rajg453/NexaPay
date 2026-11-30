import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';

export const WalletCard = () => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number>(0);
  const [points, setPoints] = useState<number>(0);

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const data = await apiFetch('/wallet/balance');
        setBalance(data.balance);
        setPoints(data.rewardPoints);
      } catch (error) {
        console.error("Failed to fetch wallet:", error);
      }
    };
    
    fetchWallet();
  }, []);

  return (
    /* Rich rose-pink gradient wallet card */
    <div className="wallet-gradient-card">
      <div className="flex-row">
        <div className="flex-col">
          <span style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '14px', marginBottom: '4px', fontWeight: '500' }}>
            Available Balance
          </span>
          <span style={{ fontSize: '32px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.5px' }}>
            ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* White pill button on the pink gradient card */}
        <button
          onClick={() => navigate('/add-money')}
          style={{
            backgroundColor: '#ffffff',
            color: '#db2777',
            border: 'none',
            borderRadius: '999px',
            padding: '10px 18px',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)'
          }}
        >
          + Add Money
        </button>
      </div>

      <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.25)', margin: '20px 0' }}></div>

      <div className="flex-row">
        <span style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '14px' }}>
          Reward Points: <strong style={{ color: '#fde047' }}>{points.toLocaleString()}</strong>
        </span>
        <span
          style={{ color: '#ffffff', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
          onClick={() => navigate('/rewards')}
        >
          View Rewards ➔
        </span>
      </div>
    </div>
  );
};
