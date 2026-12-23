import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  Check,
  RotateCcw,
} from 'lucide-react';

/**
 * Interactive Luxury Atelier Concierge Character (SVG + Framer Motion)
 * - Pupils smoothly track horizontal typing progress on email/phone/name
 * - Raises both velvet-cuffed hands to cover eyes when Password input is focused & hidden
 * - Drops right hand slightly to peek playfully when Show Password is toggled on
 * - Smiles warmly with twinkling gold crest during OTP Unlock
 */
function AtelierWatcher({ lookRatio = 0.5, mode = 'idle' }) {
  // mode: 'idle' | 'typing' | 'hide' | 'peek' | 'otp' | 'unlocked'
  const pupilX = (lookRatio - 0.5) * 9.5;
  const pupilY = mode === 'typing' ? 3.2 : mode === 'peek' ? 1.5 : 0;
  const headTilt = mode === 'typing' ? (lookRatio - 0.5) * 8 : mode === 'peek' ? -6 : 0;

  const leftHandY = mode === 'hide' || mode === 'peek' ? -39 : 30;
  const rightHandY = mode === 'hide' ? -39 : mode === 'peek' ? -10 : 30;
  const rightHandRot = mode === 'peek' ? 18 : 0;

  return (
    <div className="watcher-stage" aria-hidden="true">
      <div className={`watcher-aura ${mode === 'unlocked' ? 'is-unlocked' : ''}`} />
      <svg viewBox="0 0 160 124" className="watcher-svg">
        <defs>
          <linearGradient id="wineGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7A1833" />
            <stop offset="100%" stopColor="#3B0816" />
          </linearGradient>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FCE7A5" />
            <stop offset="100%" stopColor="#C8973E" />
          </linearGradient>
          <linearGradient id="ivoryFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="100%" stopColor="#F4E6D3" />
          </linearGradient>
        </defs>

        {/* Draped Crimson-Gold Silk Shoulders */}
        <path d="M26 124 C32 94, 52 86, 80 86 C108 86, 128 94, 134 124 Z" fill="url(#wineGrad)" />
        <path d="M56 89 Q80 104 104 89" fill="none" stroke="url(#goldGrad)" strokeWidth="3.2" strokeLinecap="round" />

        {/* Expressive Animated Head */}
        <motion.g
          animate={{ rotate: headTilt, y: mode === 'unlocked' ? -3 : 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          style={{ transformOrigin: '80px 66px' }}
        >
          {/* Stylish Couture Ear Tufts / Crown */}
          <path d="M40 44 L34 20 L56 32 Z" fill="url(#wineGrad)" stroke="url(#goldGrad)" strokeWidth="1.6" />
          <path d="M120 44 L126 20 L104 32 Z" fill="url(#wineGrad)" stroke="url(#goldGrad)" strokeWidth="1.6" />

          {/* Main Porcelain Silhouette */}
          <rect x="38" y="24" width="84" height="72" rx="38" fill="url(#ivoryFace)" stroke="url(#goldGrad)" strokeWidth="2.4" />

          {/* Lotus Forehead Crest */}
          <path d="M80 30 C77 35 77 39 80 42 C83 39 83 35 80 30 Z" fill="url(#goldGrad)" />
          <circle cx="80" cy="44" r="1.8" fill="#8B1528" />

          {/* Blush Cheeks */}
          <ellipse cx="54" cy="68" rx="6.5" ry="3.8" fill="#E88B98" opacity="0.45" />
          <ellipse cx="106" cy="68" rx="6.5" ry="3.8" fill="#E88B98" opacity="0.45" />

          {/* Left Eye Socket */}
          <circle cx="62" cy="56" r="11.5" fill="#FFFFFF" stroke="#5B1024" strokeWidth="1.8" />
          {/* Right Eye Socket */}
          <circle cx="98" cy="56" r="11.5" fill="#FFFFFF" stroke="#5B1024" strokeWidth="1.8" />

          {/* Animated Tracking Pupils */}
          <motion.g
            animate={{ x: pupilX, y: pupilY }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          >
            <circle cx="62" cy="56" r="5.6" fill="#290711" />
            <circle cx="64.2" cy="53.6" r="2" fill="#FFFFFF" />
            <circle cx="98" cy="56" r="5.6" fill="#290711" />
            <circle cx="100.2" cy="53.6" r="2" fill="#FFFFFF" />
          </motion.g>

          {/* Subtle Eyelids when unlocked / smiling */}
          {mode === 'unlocked' && (
            <>
              <path d="M53 56 Q62 49 71 56" fill="none" stroke="#5B1024" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M89 56 Q98 49 107 56" fill="none" stroke="#5B1024" strokeWidth="2.6" strokeLinecap="round" />
            </>
          )}

          {/* Expressive Mouth */}
          <motion.path
            animate={{
              d:
                mode === 'unlocked'
                  ? 'M70 72 Q80 83 90 72'
                  : mode === 'hide'
                  ? 'M75 75 Q80 73 85 75'
                  : mode === 'peek'
                  ? 'M73 74 Q81 79 88 73'
                  : 'M72 73 Q80 79 88 73',
            }}
            fill="none"
            stroke="#5B1024"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Left Animated Velvet-Cuffed Hand (covers left eye on password!) */}
        <motion.g
          animate={{ y: leftHandY, rotate: mode === 'hide' ? -8 : 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          style={{ transformOrigin: '58px 86px' }}
        >
          <rect x="44" y="74" width="28" height="32" rx="14" fill="url(#ivoryFace)" stroke="url(#goldGrad)" strokeWidth="2.2" />
          <path d="M51 78 V88 M58 76 V88 M65 78 V88" stroke="#D5A65A" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="45" y="96" width="26" height="9" rx="4.5" fill="url(#wineGrad)" />
        </motion.g>

        {/* Right Animated Velvet-Cuffed Hand (covers right eye, peeks on eye toggle!) */}
        <motion.g
          animate={{ y: rightHandY, rotate: rightHandRot }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          style={{ transformOrigin: '102px 86px' }}
        >
          <rect x="88" y="74" width="28" height="32" rx="14" fill="url(#ivoryFace)" stroke="url(#goldGrad)" strokeWidth="2.2" />
          <path d="M95 78 V88 M102 76 V88 M109 78 V88" stroke="#D5A65A" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="89" y="96" width="26" height="9" rx="4.5" fill="url(#wineGrad)" />
        </motion.g>
      </svg>

      <span className="watcher-status-pill">
        {mode === 'hide' && 'Privacy Guard · Eyes Covered'}
        {mode === 'peek' && 'Peeking Password · Visible'}
        {mode === 'typing' && 'Atelier Concierge Listening'}
        {mode === 'otp' && 'Awaiting 6-Digit Security Code'}
        {mode === 'unlocked' && 'Identity Verified · Welcome'}
        {mode === 'idle' && 'Kaavya Private Atelier Pass'}
      </span>
    </div>
  );
}

/**
 * Animated Royal Padlock -> Pop-Open Unlock + Verified Checkmark SVG
 */
function AnimatedOtpLock({ unlocked, filledCount }) {
  const progressPct = (filledCount / 6) * 100;

  return (
    <div className="otp-lock-stage">
      <motion.div
        className={`otp-lock-halo ${unlocked ? 'is-unlocked' : ''}`}
        animate={unlocked ? { scale: [1, 1.35, 1.1], opacity: [0.6, 1, 0.85] } : { scale: 1 }}
        transition={{ duration: 0.65 }}
      />

      <svg viewBox="0 0 110 110" className="otp-lock-svg">
        {/* Progress Ring */}
        <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(200, 151, 62, 0.2)" strokeWidth="3.5" />
        <motion.circle
          cx="55"
          cy="55"
          r="48"
          fill="none"
          stroke={unlocked ? '#10B981' : '#C8973E'}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={301.6}
          animate={{ strokeDashoffset: 301.6 - (301.6 * (unlocked ? 100 : progressPct)) / 100 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          transform="rotate(-90 55 55)"
        />

        {/* Animated Shackle (Pops Open & Swings on Unlock!) */}
        <motion.path
          d="M41 51 V39 C41 31 47 25 55 25 C63 25 69 31 69 39 V51"
          fill="none"
          stroke={unlocked ? '#10B981' : '#C8973E'}
          strokeWidth="5.2"
          strokeLinecap="round"
          animate={
            unlocked
              ? { y: -10, rotate: -26, x: 4 }
              : { y: 0, rotate: 0, x: 0 }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          style={{ transformOrigin: '69px 48px' }}
        />

        {/* Lock Body */}
        <motion.rect
          x="33"
          y="49"
          width="44"
          height="34"
          rx="10"
          animate={{
            fill: unlocked ? '#0D5C43' : '#5B1024',
            scale: unlocked ? [1, 1.09, 1] : 1,
          }}
          transition={{ duration: 0.45 }}
          stroke="#F5D88E"
          strokeWidth="2"
        />

        {/* Keyhole -> Animated Checkmark */}
        {unlocked ? (
          <motion.path
            d="M46 66 L52.5 72.5 L65 59"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.42, delay: 0.12 }}
          />
        ) : (
          <g>
            <circle cx="55" cy="63" r="4" fill="#F5D88E" />
            <path d="M55 66 V74" stroke="#F5D88E" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}
      </svg>

      {/* Celebratory Golden Sparkles When Unlocked */}
      {unlocked && (
        <div className="lock-sparkles" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <motion.span
              key={deg}
              className="lock-spark-dot"
              initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 1.3,
                x: Math.cos((deg * Math.PI) / 180) * 56,
                y: Math.sin((deg * Math.PI) / 180) * 56,
              }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuthFlipModal({ open, onClose, onAuthSuccess, reasonText }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [email, setEmail] = useState('lokesh@innovationhacks.in');
  const [phone, setPhone] = useState('+91 73051 57325');
  const [fullName, setFullName] = useState('Lokesh M');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('none');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpUnlocked, setOtpUnlocked] = useState(false);
  const [otpError, setOtpError] = useState('');
  const otpRefs = useRef([]);

  useEffect(() => {
    if (open) {
      setStep('credentials');
      setOtp(['', '', '', '', '', '']);
      setOtpUnlocked(false);
      setOtpError('');
      setFocusedField('none');
    }
  }, [open]);

  const activeText =
    focusedField === 'name'
      ? fullName
      : focusedField === 'phone'
      ? phone
      : focusedField === 'email'
      ? email
      : '';

  const lookRatio = Math.max(0.08, Math.min(0.92, activeText.length / 26));

  let watcherMode = 'idle';
  if (step === 'otp') watcherMode = otpUnlocked ? 'unlocked' : 'otp';
  else if (focusedField === 'password') watcherMode = showPassword ? 'peek' : 'hide';
  else if (focusedField !== 'none') watcherMode = 'typing';

  const handleContinueToOtp = (e) => {
    e.preventDefault();
    setStep('otp');
    setTimeout(() => otpRefs.current[0]?.focus(), 160);
  };

  const completeVerification = (codeArr) => {
    const code = codeArr.join('');
    if (code.length < 6) {
      setOtpError('Please enter all 6 security digits');
      return;
    }
    setOtpError('');
    setOtpUnlocked(true);
    setTimeout(() => {
      onAuthSuccess({
        name: fullName.trim() || 'Lokesh M',
        email: email.trim() || 'lokesh@innovationhacks.in',
        phone: phone.trim() || '+91 73051 57325',
        verified: true,
        joinedAt: new Date().toLocaleDateString('en-IN'),
      });
    }, 950);
  };

  const handleOtpInput = (idx, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    setOtpError('');
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
    if (next.every((d) => d !== '')) {
      completeVerification(next);
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleAutoFillOtp = () => {
    const demo = ['4', '8', '2', '9', '1', '0'];
    setOtp(['', '', '', '', '', '']);
    demo.forEach((d, i) => {
      setTimeout(() => {
        setOtp((prev) => {
          const copy = [...prev];
          copy[i] = d;
          return copy;
        });
        if (i === 5) {
          setTimeout(() => completeVerification(demo), 220);
        }
      }, i * 85);
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-glass-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="auth-modal-shell"
            initial={{ opacity: 0, scale: 0.9, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Kaavya Silks Secure Atelier Login"
          >
            <button type="button" className="modal-x-btn" onClick={onClose} aria-label="Close Login">
              <X size={18} />
            </button>

            {reasonText && (
              <div className="auth-reason-ribbon">
                <Sparkles size={13} />
                <span>{reasonText}</span>
              </div>
            )}

            {/* Animated Interactive Atelier Mascot Above Form */}
            {step === 'credentials' ? (
              <AtelierWatcher lookRatio={lookRatio} mode={watcherMode} />
            ) : (
              <AnimatedOtpLock unlocked={otpUnlocked} filledCount={otp.filter(Boolean).length} />
            )}

            {/* STEP 1: 3D PERSPECTIVE CARD FLIP (SIGN IN <-> SIGN UP) */}
            {step === 'credentials' ? (
              <div className="auth-flip-scene">
                <motion.div
                  className="auth-flip-card"
                  animate={{ rotateY: isSignUp ? 180 : 0 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* FRONT FACE: SIGN IN */}
                  <div className="auth-face auth-face-front" aria-hidden={isSignUp}>
                    <div className="auth-head">
                      <small>KAAVYA PRIVATE CLIENT</small>
                      <h3>Welcome Back to the Atelier</h3>
                    </div>

                    <form className="auth-form" onSubmit={handleContinueToOtp}>
                      <label className="auth-field">
                        <span>Email or Mobile Number</span>
                        <div className={`auth-input-box ${focusedField === 'email' ? 'is-focus' : ''}`}>
                          <Mail size={16} />
                          <input
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onFocus={() => setFocusedField('email')}
                            onBlur={() => setFocusedField('none')}
                            placeholder="name@domain.com"
                            required
                          />
                        </div>
                      </label>

                      <label className="auth-field">
                        <span>Password</span>
                        <div className={`auth-input-box ${focusedField === 'password' ? 'is-focus' : ''}`}>
                          <Lock size={16} />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onFocus={() => setFocusedField('password')}
                            onBlur={() => setFocusedField('none')}
                            placeholder="Enter your secret password"
                            required
                          />
                          <button
                            type="button"
                            className="eye-toggle-btn"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setShowPassword((v) => !v);
                              setFocusedField('password');
                            }}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </label>

                      <button type="submit" className="wine-cta-btn full auth-submit-btn">
                        <KeyRound size={15} />
                        <span>Continue to OTP Verification</span>
                        <ArrowRight size={15} />
                      </button>
                    </form>

                    <div className="auth-flip-footer">
                      <span>New to Kaavya Silks?</span>
                      <button
                        type="button"
                        className="flip-link-btn"
                        onClick={() => {
                          setFocusedField('none');
                          setIsSignUp(true);
                        }}
                      >
                        Create Atelier Account ↻
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE: CREATE ACCOUNT (3D FLIPPED 180 DEG!) */}
                  <div className="auth-face auth-face-back" aria-hidden={!isSignUp}>
                    <div className="auth-head">
                      <small>PRIVATE COUTURE MEMBERSHIP</small>
                      <h3>Create Your Silk Pass</h3>
                    </div>

                    <form className="auth-form" onSubmit={handleContinueToOtp}>
                      <div className="auth-two-col">
                        <label className="auth-field">
                          <span>Full Name</span>
                          <div className={`auth-input-box ${focusedField === 'name' ? 'is-focus' : ''}`}>
                            <User size={15} />
                            <input
                              type="text"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              onFocus={() => setFocusedField('name')}
                              onBlur={() => setFocusedField('none')}
                              placeholder="Your name"
                              required
                            />
                          </div>
                        </label>

                        <label className="auth-field">
                          <span>Mobile (+91)</span>
                          <div className={`auth-input-box ${focusedField === 'phone' ? 'is-focus' : ''}`}>
                            <Phone size={15} />
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              onFocus={() => setFocusedField('phone')}
                              onBlur={() => setFocusedField('none')}
                              placeholder="+91 98765 43210"
                              required
                            />
                          </div>
                        </label>
                      </div>

                      <label className="auth-field">
                        <span>Email Address</span>
                        <div className={`auth-input-box ${focusedField === 'email' ? 'is-focus' : ''}`}>
                          <Mail size={15} />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onFocus={() => setFocusedField('email')}
                            onBlur={() => setFocusedField('none')}
                            placeholder="you@example.com"
                            required
                          />
                        </div>
                      </label>

                      <label className="auth-field">
                        <span>Create Password</span>
                        <div className={`auth-input-box ${focusedField === 'password' ? 'is-focus' : ''}`}>
                          <Lock size={15} />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onFocus={() => setFocusedField('password')}
                            onBlur={() => setFocusedField('none')}
                            placeholder="Min 6 characters"
                            required
                          />
                          <button
                            type="button"
                            className="eye-toggle-btn"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setShowPassword((v) => !v);
                              setFocusedField('password');
                            }}
                            aria-label="Toggle Password Visibility"
                          >
                            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </label>

                      <button type="submit" className="wine-cta-btn full auth-submit-btn">
                        <ShieldCheck size={15} />
                        <span>Send 6-Digit OTP</span>
                        <ArrowRight size={15} />
                      </button>
                    </form>

                    <div className="auth-flip-footer">
                      <span>Already a member?</span>
                      <button
                        type="button"
                        className="flip-link-btn"
                        onClick={() => {
                          setFocusedField('none');
                          setIsSignUp(false);
                        }}
                      >
                        Flip to Sign In ↻
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            ) : (
              /* STEP 2: ANIMATED LOCK -> UNLOCK 6-DIGIT OTP VERIFICATION */
              <motion.div
                className="otp-panel"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="auth-head">
                  <small>{otpUnlocked ? 'VAULT UNLOCKED' : '2-STEP SECURITY VERIFICATION'}</small>
                  <h3>{otpUnlocked ? 'Verified! Entering Checkout…' : 'Enter 6-Digit Security OTP'}</h3>
                  <p className="otp-sub">
                    Dispatched via SMS &amp; WhatsApp to <strong>{phone}</strong>
                  </p>
                </div>

                <div className="otp-boxes-row">
                  {otp.map((digit, i) => (
                    <motion.input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      disabled={otpUnlocked}
                      onChange={(e) => handleOtpInput(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      animate={digit ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                      transition={{ duration: 0.22 }}
                      className={`otp-digit-box ${digit ? 'is-filled' : ''} ${otpUnlocked ? 'is-verified' : ''}`}
                      aria-label={`OTP digit ${i + 1}`}
                    />
                  ))}
                </div>

                {otpError && <div className="otp-error-msg">{otpError}</div>}

                {!otpUnlocked && (
                  <div className="otp-action-stack">
                    <button
                      type="button"
                      className="demo-otp-btn"
                      onClick={handleAutoFillOtp}
                    >
                      <Sparkles size={14} />
                      <span>Instant Demo OTP · Auto-Fill 482910</span>
                    </button>

                    <button
                      type="button"
                      className="wine-cta-btn full"
                      onClick={() => completeVerification(otp)}
                    >
                      <Check size={16} />
                      <span>Unlock &amp; Verify Account</span>
                    </button>

                    <button
                      type="button"
                      className="otp-back-link"
                      onClick={() => setStep('credentials')}
                    >
                      <RotateCcw size={13} /> Change Phone or Email
                    </button>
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
