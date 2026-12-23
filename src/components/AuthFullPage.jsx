import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { generateSixDigitOtp, sendEmailOtp } from '../config/emailOtp';
import { firebaseAuthenticate } from '../config/firebase';

/**
 * Kaavya V8 Seamless 3D Silk-Book Flip Auth:
 * - LOG IN: Direct Email + Password -> Instant Firebase Login (ZERO OTP asked!)
 * - SIGN UP: Full Name + Phone + Email + New Password -> Sends real 6-digit EmailJS OTP
 *   to that email FIRST -> Upon entering valid OTP, creates Firebase account AND signs
 *   directly into the store (NEVER asks to log in again!)
 * - Zero white border seam: Atmospheric feathered silk edge blends smoothly into warm ivory.
 * - Removed horizontal divider line & "100% / Live OTP / 256-bit" metric row; replaced with
 *   clean Kanchipuram weaver monogram & animated field highlight glides!
 */
export default function AuthFullPage({ open, onClose, onAuthSuccess, reasonText }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [stage, setStage] = useState('form'); // 'form' | 'sending' | 'folding' | 'otp' | 'checking' | 'error' | 'verified'

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwPulse, setPwPulse] = useState(0);
  const [focusedField, setFocusedField] = useState('');
  const [formError, setFormError] = useState('');

  const [expectedCode, setExpectedCode] = useState('');
  const [verifiedProfile, setVerifiedProfile] = useState(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!open) return;
    setStage('form');
    setFormError('');
    setOtp(['', '', '', '', '', '']);
    setResendTimer(30);
  }, [open]);

  useEffect(() => {
    if (!open || stage !== 'otp' || resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [open, stage, resendTimer]);

  const dispatchSignUpOtp = async (isResend = false) => {
    const freshCode = generateSixDigitOtp();
    setExpectedCode(freshCode);
    setResendTimer(30);

    const res = await sendEmailOtp({
      email: email.trim(),
      name: fullName.trim() || email.trim().split('@')[0],
      code: freshCode,
    });

    if (!res.deliveredLive) {
      setStage('form');
      setFormError(res.error || 'Could not dispatch Email OTP. Please verify your email address.');
      return;
    }

    if (!isResend) {
      setStage('folding');
      setTimeout(() => {
        setStage('otp');
        setTimeout(() => inputRefs.current[0]?.focus(), 140);
      }, 620);
    } else {
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // CASE 1: LOG IN -> DIRECT EMAIL + PASSWORD (NO OTP REQUIRED!)
    if (mode === 'signin') {
      setStage('sending');
      const authRes = await firebaseAuthenticate({
        mode: 'signin',
        email: email.trim(),
        password,
      });
      if (!authRes.ok) {
        setStage('form');
        setFormError(authRes.error);
        return;
      }
      setVerifiedProfile(authRes.user);
      setStage('verified');
      setTimeout(() => onAuthSuccess(authRes.user), 850);
      return;
    }

    // CASE 2: SIGN UP -> VALIDATE FIELDS & SEND REAL 6-DIGIT EMAILJS OTP FIRST!
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    setStage('sending');
    await dispatchSignUpOtp(false);
  };

  const verifyEnteredCode = async (digits) => {
    const joined = digits.join('');
    setStage('checking');

    setTimeout(async () => {
      if (joined === expectedCode) {
        // Now create the real Firebase account AND log straight in automatically!
        const authRes = await firebaseAuthenticate({
          mode: 'signup',
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          phone: phone.trim(),
        });

        if (!authRes.ok) {
          setStage('form');
          setFormError(authRes.error);
          return;
        }

        setVerifiedProfile(authRes.user);
        setStage('verified');
        setTimeout(() => onAuthSuccess(authRes.user), 1050);
      } else {
        setStage('error');
        setTimeout(() => {
          [5, 4, 3, 2, 1, 0].forEach((idx, step) => {
            setTimeout(() => {
              setOtp((prev) => {
                const cp = [...prev];
                cp[idx] = '';
                return cp;
              });
            }, step * 65);
          });
          setTimeout(() => {
            setStage('otp');
            inputRefs.current[0]?.focus();
          }, 500);
        }, 800);
      }
    }, 1100);
  };

  const handleDigitChange = (idx, val) => {
    if (stage !== 'otp') return;
    const digitsOnly = val.replace(/\D/g, '');
    if (digitsOnly.length >= 6) {
      const six = digitsOnly.slice(0, 6).split('');
      setOtp(six);
      verifyEnteredCode(six);
      return;
    }
    const clean = digitsOnly.slice(-1);
    const next = [...otp];
    next[idx] = clean;
    setOtp(next);
    if (clean && idx < 5) inputRefs.current[idx + 1]?.focus();
    if (next.every((d) => d !== '')) verifyEnteredCode(next);
  };

  const handleDigitKeyDown = (idx, e) => {
    if (stage !== 'otp') return;
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const togglePasswordVisibility = () => {
    setShowPw((v) => !v);
    setPwPulse((k) => k + 1);
  };

  const isSignUp = mode === 'signup';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`auth-fullscreen auth-seamless-v8 ${isSignUp ? 'is-swapped' : ''}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Kaavya Silks Sign In"
        >
          {/* Seamless Editorial Silk Art Panel — 3D Silk-Sheet Flip with Feathered Blend (Zero White Seam!) */}
          <motion.aside
            layout
            transition={{ type: 'spring', stiffness: 195, damping: 25 }}
            className="auth-fs-art auth-seamless-art"
          >
            <img
              src="/media/editorial/login_atelier_hero.webp"
              alt="Kaavya Silks Flagship Drapes"
              className="auth-art-photo"
            />
            <div className="auth-art-scrim" aria-hidden="true" />
            {/* Ambient Drifting 24K Gold Silk Embers */}
            <div className="auth-gold-embers" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className={`age-mote m-${i}`} />
              ))}
            </div>

            <div className="auth-art-content">
              <div className="auth-art-crest">
                <svg viewBox="0 0 36 22" fill="none" width="34" height="22">
                  <path
                    d="M18 2C15 8 14 13 18 18C22 13 21 8 18 2ZM18 18C12 16 8 11 5 6C7 13 10 18 18 18ZM18 18C24 16 28 11 31 6C29 13 26 18 18 18Z"
                    fill="#F5D88E"
                  />
                  <circle cx="18" cy="20" r="1.6" fill="#F5D88E" />
                </svg>
                <span>KAAVYA</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  className="auth-art-copy"
                  initial={{ opacity: 0, rotateY: isSignUp ? -16 : 16, y: 12 }}
                  animate={{ opacity: 1, rotateY: 0, y: 0 }}
                  exit={{ opacity: 0, rotateY: isSignUp ? 16 : -16, y: -12 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="auth-art-eyebrow">
                    {isSignUp ? 'JOIN THE KANCHIPURAM CIRCLE' : 'KANCHIPURAM FLAGSHIP ATELIER · EST. 1968'}
                  </span>
                  <h2>
                    {isSignUp
                      ? 'Your private bridal & silk wardrobe begins here.'
                      : 'Handwoven heirlooms, delivered with insured care.'}
                  </h2>
                  <p>
                    {isSignUp
                      ? 'Verify your email once with a 6-digit code — your account opens immediately with live delivery tracking, Cash on Delivery & secure online payments.'
                      : 'Sign right in with your email and password to manage orders, wishlist, saved addresses, and instant checkout.'}
                  </p>
                  <button
                    type="button"
                    className="auth-art-swap-pill"
                    onClick={() => {
                      setFormError('');
                      setStage('form');
                      setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                    }}
                  >
                    <span>{isSignUp ? 'Already a member? Flip to Log In' : 'New here? Flip to Create Account'}</span>
                    <ArrowRight size={14} />
                  </button>
                </motion.div>
              </AnimatePresence>

              {/* Minimalist Loom Monogram Signature (Clean — Zero Cluttered Lines or Badges!) */}
              <div className="auth-atelier-signature">
                <span className="aas-dot" />
                <span>Kanchipuram · Nungambakkam, Chennai · Silk Mark Direct</span>
              </div>
            </div>
          </motion.aside>

          {/* Seamless Form & OTP Stage */}
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 195, damping: 25 }}
            className="auth-fs-main"
          >
            <div className="auth-fs-topbar">
              <button
                type="button"
                className="auth-back-pill"
                onClick={() => {
                  if (stage === 'otp' || stage === 'error') {
                    setStage('form');
                    setOtp(['', '', '', '', '', '']);
                  } else {
                    onClose();
                  }
                }}
              >
                <ArrowLeft size={16} />
                <span>{stage === 'otp' || stage === 'error' ? 'Back' : 'Return to Store'}</span>
              </button>

              <span className="auth-mobile-wordmark">KAAVYA</span>
            </div>

            {(stage === 'form' || stage === 'sending') && (
              <motion.div
                key={`form-${mode}`}
                className="auth-stage-wrap"
                initial={{ opacity: 0, rotateY: isSignUp ? 12 : -12, x: isSignUp ? -20 : 20 }}
                animate={{ opacity: 1, rotateY: 0, x: 0 }}
                exit={{ opacity: 0, rotateY: isSignUp ? -12 : 12, x: isSignUp ? 20 : -20 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="auth-mode-tabs">
                  <button
                    type="button"
                    className={!isSignUp ? 'active' : ''}
                    onClick={() => {
                      setFormError('');
                      setMode('signin');
                    }}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    className={isSignUp ? 'active' : ''}
                    onClick={() => {
                      setFormError('');
                      setMode('signup');
                    }}
                  >
                    Sign Up
                  </button>
                </div>

                <div className="auth-wave-card has-photo">
                  <img src="/media/editorial/login_atelier_hero.webp" alt="" className="awc-photo-bg" />
                  <div className="awc-photo-scrim" />
                  <div className="awc-inner">
                    <div className="awc-brand">
                      <svg viewBox="0 0 36 22" fill="none" width="24" height="15">
                        <path
                          d="M18 2C15 8 14 13 18 18C22 13 21 8 18 2ZM18 18C12 16 8 11 5 6C7 13 10 18 18 18ZM18 18C24 16 28 11 31 6C29 13 26 18 18 18Z"
                          fill="#F5D88E"
                        />
                      </svg>
                      <span>KAAVYA</span>
                    </div>
                    <h1>{isSignUp ? 'Create Your Account' : 'Welcome Back'}</h1>
                    <p>
                      {reasonText ||
                        (isSignUp
                          ? 'One-time Email OTP verification — opens straight into your storefront.'
                          : 'Direct Email & Password sign in — zero OTP wait.')}
                    </p>
                  </div>
                </div>

                <form className="auth-clean-form" onSubmit={handleFormSubmit}>
                  {isSignUp && (
                    <motion.div
                      className="auth-two-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.28 }}
                    >
                      <div className="acf-group">
                        <label>Full Name</label>
                        <div className={`acf-input ${focusedField === 'name' ? 'is-glow' : ''}`}>
                          <User size={16} />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onFocus={() => setFocusedField('name')}
                            onBlur={() => setFocusedField('')}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full name"
                          />
                        </div>
                      </div>
                      <div className="acf-group">
                        <label>Mobile Number</label>
                        <div className={`acf-input ${focusedField === 'phone' ? 'is-glow' : ''}`}>
                          <Phone size={16} />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onFocus={() => setFocusedField('phone')}
                            onBlur={() => setFocusedField('')}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div className="acf-group">
                    <label>Email Address</label>
                    <div className={`acf-input ${focusedField === 'email' ? 'is-glow' : ''}`}>
                      <Mail size={16} />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField('')}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>

                  <div className="acf-group">
                    <label>
                      <span>{isSignUp ? 'Create Password' : 'Password'}</span>
                      <motion.em
                        key={showPw ? 'vis' : 'hid'}
                        initial={{ opacity: 0, y: -3 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="pw-status-chip"
                      >
                        {showPw ? 'Visible' : 'Shielded'}
                      </motion.em>
                    </label>
                    <div className={`acf-input acf-pw-input ${showPw ? 'is-revealed' : ''} ${focusedField === 'pw' ? 'is-glow' : ''}`}>
                      {pwPulse > 0 && (
                        <motion.span
                          key={pwPulse}
                          className="pw-silk-sweep"
                          initial={{ x: showPw ? '-105%' : '105%', opacity: 0.85 }}
                          animate={{ x: showPw ? '105%' : '-105%', opacity: 0 }}
                          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                          aria-hidden="true"
                        />
                      )}
                      <motion.span
                        animate={{ rotate: showPw ? -18 : 0, scale: showPw ? 1.08 : 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                        style={{ display: 'inline-flex' }}
                      >
                        <Lock size={16} />
                      </motion.span>
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        autoComplete={isSignUp ? 'new-password' : 'current-password'}
                        value={password}
                        onFocus={() => setFocusedField('pw')}
                        onBlur={() => setFocusedField('')}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignUp ? 'Minimum 6 characters' : 'Enter your password'}
                      />
                      <motion.button
                        type="button"
                        className="acf-eye-btn"
                        whileTap={{ scale: 0.82 }}
                        onClick={togglePasswordVisibility}
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                      >
                        {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                      </motion.button>
                    </div>
                  </div>

                  {formError && (
                    <div className="alc-err" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertCircle size={15} />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="acf-meta-row">
                    <span className="acf-otp-note">
                      {isSignUp
                        ? 'A live 6-digit verification code will be sent to your email.'
                        : 'Instant direct login — no OTP required for returning members.'}
                    </span>
                  </div>

                  <button type="submit" className="auth-primary-btn" disabled={stage === 'sending'}>
                    <span>
                      {stage === 'sending'
                        ? isSignUp
                          ? 'Sending Verification OTP…'
                          : 'Signing In…'
                        : isSignUp
                        ? 'Verify Email & Create Account'
                        : 'Sign In Directly'}
                    </span>
                    <ArrowRight size={16} />
                  </button>
                </form>

                <div className="auth-switch-bar">
                  <span>{isSignUp ? 'Already have an account?' : 'New to Kaavya Silks?'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
                      setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                    }}
                  >
                    {isSignUp ? 'Log In' : 'Sign Up'}
                  </button>
                </div>
              </motion.div>
            )}

            {stage === 'folding' && (
              <motion.div className="auth-folding-stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div
                  className="origami-envelope-morph"
                  initial={{ scale: 2.5, borderRadius: 28, rotate: -12 }}
                  animate={{ scale: 1, borderRadius: 18, rotate: 0 }}
                  transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                >
                  <svg viewBox="0 0 88 64" width="88" height="64" fill="none">
                    <rect x="2" y="2" width="84" height="60" rx="12" fill="#5B1024" />
                    <path d="M8 10 L44 38 L80 10" stroke="#F5D88E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </motion.div>
              </motion.div>
            )}

            {(stage === 'otp' || stage === 'checking' || stage === 'error' || stage === 'verified') && (
              <motion.div className="auth-otp-screen" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="otp-title">
                  {stage === 'otp' && 'Verify your new email'}
                  {stage === 'checking' && 'Activating your account'}
                  {stage === 'error' && "Code didn't match"}
                  {stage === 'verified' && `Welcome, ${verifiedProfile?.name || fullName || 'Member'}!`}
                </h2>
                <p className="otp-subtitle">
                  {stage === 'otp' && (
                    <>Enter the 6-digit code sent to <strong>{email}</strong> to finish sign up and log straight in.</>
                  )}
                  {stage === 'checking' && 'Creating your verified Kaavya account…'}
                  {stage === 'error' && 'Please re-enter the 6-digit code from your inbox.'}
                  {stage === 'verified' && 'Entering Kaavya Silks Flagship automatically…'}
                </p>

                <div className="otp-morph-arena">
                  {(stage === 'otp' || stage === 'error') && (
                    <motion.div
                      className={`otp-boxes-grid ${stage === 'error' ? 'is-error' : ''}`}
                      animate={stage === 'error' ? { x: [0, -12, 12, -8, 8, 0] } : { x: 0 }}
                      transition={{ duration: 0.42 }}
                    >
                      {otp.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => (inputRefs.current[i] = el)}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={digit}
                          disabled={stage !== 'otp'}
                          onChange={(e) => handleDigitChange(i, e.target.value)}
                          onKeyDown={(e) => handleDigitKeyDown(i, e)}
                          className={`otp-ref-box ${digit ? 'has-val' : ''} ${stage === 'error' ? 'has-err' : ''}`}
                          aria-label={`Verification digit ${i + 1}`}
                        />
                      ))}
                    </motion.div>
                  )}

                  {stage === 'checking' && (
                    <motion.div
                      className="otp-petal-spinner"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                    >
                      {[0, 1, 2, 3, 4, 5].map((i) => {
                        const deg = i * 60;
                        const rad = (deg * Math.PI) / 180;
                        return (
                          <span
                            key={i}
                            className="otp-petal-pill"
                            style={{
                              transform: `translate(${Math.cos(rad) * 42}px, ${Math.sin(rad) * 42}px) rotate(${deg + 90}deg)`,
                            }}
                          />
                        );
                      })}
                    </motion.div>
                  )}

                  {stage === 'verified' && (
                    <motion.div
                      className="otp-verified-seal"
                      initial={{ scale: 0.45, rotate: -35, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 250, damping: 16 }}
                    >
                      <svg viewBox="0 0 120 120" width="110" height="110">
                        <defs>
                          <linearGradient id="sealGradV8" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#8B1528" />
                            <stop offset="55%" stopColor="#5B1024" />
                            <stop offset="100%" stopColor="#C8973E" />
                          </linearGradient>
                        </defs>
                        <circle cx="60" cy="60" r="52" fill="url(#sealGradV8)" />
                        <motion.path
                          d="M40 61 L54 75 L82 46"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="7.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.42, delay: 0.14 }}
                        />
                      </svg>
                    </motion.div>
                  )}
                </div>

                {stage === 'otp' && (
                  <div className="otp-resend-foot">
                    {resendTimer > 0 ? (
                      <span>Resend verification code in {resendTimer}s</span>
                    ) : (
                      <button type="button" onClick={() => dispatchSignUpOtp(true)}>
                        Resend verification code
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
