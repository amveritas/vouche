'use client';

import { useState } from 'react';
import { db } from '@/lib/db';

export default function SimpleLogin() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async () => {
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await db.auth.sendMagicCode({ email });
      setStep('code');
    } catch (err: any) {
      console.error('Error sending code:', err);
      const errorMessage = err?.body?.message || err?.message || 'Failed to send magic code. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!code || code.length < 6) {
      setError('Please enter the 6-digit code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await db.auth.signInWithMagicCode({ email, code });
    } catch (err: any) {
      console.error('Error signing in:', err);
      const errorMessage = err?.body?.message || err?.message || 'Invalid code. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f9fafb',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  };

  const cardStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '32px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '16px',
    marginTop: '8px',
    boxSizing: 'border-box' as const
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '16px'
  };

  if (step === 'email') {
    return (
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', textAlign: 'center', marginBottom: '8px' }}>
            Welcome to Vouche
          </h1>
          <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
            Enter your email to receive a magic link code
          </p>
          
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isLoading && email) {
                  handleSendCode();
                }
              }}
              disabled={isLoading}
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{
              fontSize: '14px',
              color: '#dc2626',
              backgroundColor: '#fee2e2',
              padding: '12px',
              borderRadius: '6px',
              marginTop: '16px'
            }}>
              {error}
            </div>
          )}

          <button
            onClick={handleSendCode}
            disabled={isLoading || !email}
            style={{
              ...buttonStyle,
              backgroundColor: isLoading || !email ? '#9ca3af' : '#3b82f6',
              cursor: isLoading || !email ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? 'Sending...' : 'Send Magic Code'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', textAlign: 'center', marginBottom: '8px' }}>
          Enter Magic Code
        </h1>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '24px', fontSize: '14px' }}>
          We sent a 6-digit code to {email}
        </p>
        
        <div>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
            Verification Code
          </label>
          <input
            type="text"
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isLoading && code.length >= 6) {
                handleSignIn();
              }
            }}
            maxLength={6}
            disabled={isLoading}
            style={{
              ...inputStyle,
              textAlign: 'center',
              fontSize: '24px',
              letterSpacing: '8px',
              fontFamily: 'monospace'
            }}
            autoFocus
          />
        </div>

        {error && (
          <div style={{
            fontSize: '14px',
            color: '#dc2626',
            backgroundColor: '#fee2e2',
            padding: '12px',
            borderRadius: '6px',
            marginTop: '16px'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <button
            onClick={() => {
              setStep('email');
              setCode('');
              setError(null);
            }}
            disabled={isLoading}
            style={{
              ...buttonStyle,
              backgroundColor: '#e5e7eb',
              color: '#374151',
              marginTop: '0'
            }}
          >
            Back
          </button>
          <button
            onClick={handleSignIn}
            disabled={isLoading || code.length < 6}
            style={{
              ...buttonStyle,
              backgroundColor: isLoading || code.length < 6 ? '#9ca3af' : '#3b82f6',
              cursor: isLoading || code.length < 6 ? 'not-allowed' : 'pointer',
              marginTop: '0',
              flex: 1
            }}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

