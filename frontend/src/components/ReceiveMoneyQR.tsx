import React, { useState, useRef } from 'react';
import QRCode from 'react-qr-code';
import { useAuth } from '../context/AuthContext';

export const ReceiveMoneyQR = ({ onClose }: { onClose: () => void }) => {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  // Encode real logged-in user ID & name (plus optional requested amount) into the QR
  const qrData = JSON.stringify({
    userId: user?._id || '650c1f1f1c9d440000a1b2c3',
    name: user?.name || 'NexaPay User',
    amount: amount ? Number(amount) : undefined,
  });

  // Convert the rendered SVG QR code into a downloadable PNG for easy laptop testing
  const handleDownloadQR = () => {
    const svg = qrWrapperRef.current?.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 32;
      canvas.height = img.height + 32;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 16, 16);
      }
      const link = document.createElement('a');
      link.download = 'nexapay-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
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
        padding: '28px',
        width: '90%',
        maxWidth: '360px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        borderRadius: '24px',
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '15px', right: '15px',
            background: 'none', border: 'none',
            fontSize: '20px', cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          ✖
        </button>

        <h2 style={{ marginTop: 0, marginBottom: '6px', color: 'var(--text-main)', fontWeight: 700 }}>
          Receive Money
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', marginBottom: '18px' }}>
          Show or download this QR code to receive instant payments.
        </p>

        {/* QR Code */}
        <div
          ref={qrWrapperRef}
          style={{
            background: 'white',
            padding: '16px',
            borderRadius: '18px',
            border: '2px solid var(--border)',
            boxShadow: '0 8px 20px rgba(236, 72, 153, 0.12)'
          }}
        >
          <QRCode
            value={qrData}
            size={190}
            fgColor="#4a044e"
          />
        </div>

        {/* Dynamic Amount Input */}
        <div style={{ marginTop: '20px', width: '100%' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
            Request Specific Amount (Optional)
          </label>
          <input
            type="number"
            className="auth-input"
            placeholder="₹0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>

        {/* Download QR Button for desktop simulation */}
        <button
          type="button"
          className="btn-primary"
          onClick={handleDownloadQR}
          style={{ width: '100%', marginTop: '14px' }}
        >
          ⬇ Download QR Image
        </button>
      </div>
    </div>
  );
};
