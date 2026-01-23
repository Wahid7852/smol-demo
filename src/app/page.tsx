'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Loader2, Smartphone, KeyRound, ArrowRight, Globe, Lock } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const COUNTRY_CODES = [
  { code: '+1', country: 'US' },
  { code: '+91', country: 'IN' },
  { code: '+44', country: 'UK' },
  { code: '+61', country: 'AU' },
  { code: '+81', country: 'JP' },
  { code: '+86', country: 'CN' },
  { code: '+49', country: 'DE' },
  { code: '+33', country: 'FR' },
];

export default function LoginPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let formattedPhone = phoneNumber.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = countryCode + formattedPhone;
    }

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: formattedPhone }),
      });
      
      const data = await res.json();

      if (res.ok) {
        setStep('otp');
      } else {
         alert(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error(error);
      alert('Error sending OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    let formattedPhone = phoneNumber.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = countryCode + formattedPhone;
    }

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: formattedPhone, code }),
      });
      if (res.ok) {
        router.push('/dashboard');
      } else {
        alert('Invalid OTP');
      }
    } catch (error) {
      console.error(error);
      alert('Error verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)] transition-colors duration-200">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-md bg-[var(--card-bg)] rounded-xl shadow-sm border border-[var(--card-border)] p-8 transition-colors duration-200">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/20 mb-4">
            <Lock className="w-6 h-6 text-[var(--primary)]" />
          </div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">
            Sign in to your account
          </h1>
          <p className="text-[var(--muted-text)] mt-2 text-sm">
            {step === 'phone' ? 'Enter your mobile number to get started' : `We sent a code to ${phoneNumber}`}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === 'phone' ? (
            <motion.form
              key="phone-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSendOtp}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="flex gap-3">
                    <div className="relative w-[130px] shrink-0">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <Globe className="w-4 h-4" />
                        </div>
                        <select
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className="w-full h-11 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg pl-9 pr-8 text-sm focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent outline-none appearance-none cursor-pointer text-[var(--input-text)]"
                        >
                            {COUNTRY_CODES.map((item) => (
                                <option key={item.country} value={item.code}>
                                    {item.country} {item.code}
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                    </div>
                    
                    <div className="relative flex-1">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <input
                        id="phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full h-11 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg pl-9 pr-3 text-sm focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent outline-none text-[var(--input-text)] placeholder-gray-400"
                        placeholder="Mobile Number"
                        required
                      />
                    </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary)] disabled:opacity-70 disabled:cursor-not-allowed transition-all"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                  <span className="flex items-center gap-2">
                    Send Code <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="otp-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleVerifyOtp}
              className="space-y-6"
            >
               <div className="space-y-2">
                <label className="block text-sm font-medium text-[var(--foreground)]">Verification Code</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg pl-9 pr-3 text-center text-lg tracking-[0.2em] font-mono focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent outline-none text-[var(--input-text)] placeholder-gray-300"
                    maxLength={6}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary)] disabled:opacity-70 disabled:cursor-not-allowed transition-all"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Verify & Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="w-full text-center text-sm text-[var(--primary)] hover:text-[var(--primary-hover)]"
              >
                Change Phone Number
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      
      <div className="absolute bottom-4 text-center w-full text-xs text-[var(--muted-text)]">
        &copy; {new Date().getFullYear()} Smol Demo. All rights reserved.
      </div>
    </div>
  );
}
