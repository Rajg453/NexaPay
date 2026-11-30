import React, { useState } from 'react';
import { ScanAndPay } from './ScanAndPay';
import { ReceiveMoneyQR } from './ReceiveMoneyQR';
import { SendToMobile } from './SendToMobile';

export const ActionButtons = () => {
  const [showScanner, setShowScanner] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showMobile, setShowMobile] = useState(false);

  const ActionIcon = ({ icon, label, onClick }: { icon: string, label: string, onClick?: () => void }) => (
    <div 
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        cursor: 'pointer',
        width: '70px'
      }}
    >
      <div style={{
        width: '50px',
        height: '50px',
        backgroundColor: 'var(--primary)',
        color: 'white',
        borderRadius: '16px', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '24px',
      }}>
        {icon}
      </div>
      <span style={{ fontSize: '12px', textAlign: 'center', fontWeight: '500', color: 'var(--text-main)', lineHeight: '1.2' }}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="glass-card">
      <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--text-main)' }}>Money Transfers</h3>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <ActionIcon icon="📷" label="Scan & Pay" onClick={() => setShowScanner(true)} />
        <ActionIcon icon="📱" label="To Mobile" onClick={() => setShowMobile(true)} />
        <ActionIcon icon="💳" label="Receive QR" onClick={() => setShowQR(true)} />
        <ActionIcon icon="🏦" label="To Bank" />
      </div>

      {showScanner && <ScanAndPay onClose={() => setShowScanner(false)} />}
      {showQR && <ReceiveMoneyQR onClose={() => setShowQR(false)} />}
      {showMobile && <SendToMobile onClose={() => setShowMobile(false)} />}
    </div>
  );
};
