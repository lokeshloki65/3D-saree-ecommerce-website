// ============================================================================
// KAAVYA SILKS · LIVE RAZORPAY CHECKOUT SDK BRIDGE (Desktop + Android/iOS APK)
// Live Public Key configured in .env -> VITE_RAZORPAY_KEY_ID=rzp_live_...
// Dynamically guarantees Razorpay checkout.js is loaded even on slow mobile
// networks, opens official Razorpay modal with UPI QR, GPay, PhonePe, Paytm,
// BHIM, Cards & Netbanking, and logs real payment.failed events cleanly!
// ============================================================================

export const RAZORPAY_KEY_ID = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
const RAZORPAY_SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';

export function hasLiveRazorpayKey() {
  return Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_ID.startsWith('rzp_'));
}

export function isLiveModeKey() {
  return RAZORPAY_KEY_ID.startsWith('rzp_live_');
}

/**
 * Ensures https://checkout.razorpay.com/v1/checkout.js is loaded before opening checkout.
 * Essential for Android/iOS APKs when users launch offline or on slow 4G/5G!
 */
export function ensureRazorpayLoaded(timeoutMs = 8000) {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(Boolean(window.Razorpay)), timeoutMs);

    const existing = document.querySelector(`script[src="${RAZORPAY_SDK_URL}"]`);
    if (existing) {
      const poll = setInterval(() => {
        if (window.Razorpay) {
          clearInterval(poll);
          clearTimeout(timer);
          finish(true);
        }
      }, 120);
      existing.addEventListener('load', () => {
        clearInterval(poll);
        clearTimeout(timer);
        finish(Boolean(window.Razorpay));
      });
      existing.addEventListener('error', () => {
        clearInterval(poll);
        existing.remove();
        // Retry injecting a fresh script tag once
        const retryScript = document.createElement('script');
        retryScript.src = RAZORPAY_SDK_URL;
        retryScript.async = true;
        retryScript.onload = () => {
          clearTimeout(timer);
          finish(Boolean(window.Razorpay));
        };
        retryScript.onerror = () => {
          clearTimeout(timer);
          finish(false);
        };
        document.head.appendChild(retryScript);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SDK_URL;
    script.async = true;
    script.onload = () => {
      clearTimeout(timer);
      finish(Boolean(window.Razorpay));
    };
    script.onerror = () => {
      clearTimeout(timer);
      finish(false);
    };
    document.head.appendChild(script);
  });
}

export function openLiveRazorpayCheckout({
  amountINR,
  customer,
  orderDescription,
  preferredMethod, // 'upi' | 'card' | 'netbanking'
  onSuccess,
  onFailure,
  onDismiss,
}) {
  if (!hasLiveRazorpayKey() || typeof window === 'undefined' || !window.Razorpay) {
    return false;
  }

  const cleanPhone = String(customer?.phone || '7305157325').replace(/\D/g, '').slice(-10);

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: Math.round(Number(amountINR) * 100), // paise
    currency: 'INR',
    name: 'KAAVYA SILKS',
    description: orderDescription || 'Kaavya Silks Direct Flagship Order',
    prefill: {
      name: customer?.name || customer?.fullName || 'Kaavya Client',
      email: customer?.email || 'lokesh152005@gmail.com',
      contact: cleanPhone || '7305157325',
      ...(preferredMethod ? { method: preferredMethod } : {}),
    },
    notes: {
      boutique: 'Kaavya Silks Flagship Chennai',
      crafted_by: 'Innovation Hacks',
    },
    theme: {
      color: '#5B1024',
    },
    retry: {
      enabled: true,
      max_count: 3,
    },
    timeout: 300,
    handler(response) {
      onSuccess?.({
        paymentId: response.razorpay_payment_id || `pay_${Date.now()}`,
        method:
          preferredMethod === 'upi'
            ? 'Razorpay Live UPI'
            : preferredMethod === 'card'
            ? 'Razorpay Live Card'
            : preferredMethod === 'netbanking'
            ? 'Razorpay Live Netbanking'
            : 'Razorpay Live Checkout',
      });
    },
    modal: {
      backdropclose: false,
      escape: true,
      confirm_close: true,
      ondismiss() {
        onDismiss?.();
      },
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp) => {
      const err = resp?.error || {};
      onFailure?.({
        code: err.code || 'PAYMENT_FAILED',
        txnId: err.metadata?.payment_id || `pay_fail_${Date.now().toString().slice(-6)}`,
        message: err.description || err.reason || 'Payment was declined by your bank or UPI provider.',
      });
    });
    rzp.open();
    return true;
  } catch (err) {
    console.error('Razorpay open error:', err);
    onFailure?.({
      code: 'SDK_ERROR',
      txnId: `pay_err_${Date.now().toString().slice(-6)}`,
      message: err?.message || 'Unable to launch Razorpay Checkout. Please retry or use Cash on Delivery.',
    });
    return true;
  }
}
