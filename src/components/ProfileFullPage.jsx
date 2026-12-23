import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  MapPin,
  Plus,
  Trash2,
  Check,
  LogOut,
  LogIn,
  Camera,
  Mail,
  ShieldCheck,
  Settings,
  Lock,
  ScanLine,
  Truck,
  Store,
  Crown,
} from 'lucide-react';
import { uploadImageToCloudinary } from '../config/cloudinary';
import { generateSixDigitOtp, sendEmailOtp } from '../config/emailOtp';
import StoreTopNav from './StoreTopNav';
import StoreFooter from './StoreFooter';

/**
 * Kaavya V8 Editable Customer Profile:
 * - Instant Name & Mobile Phone Number updates synced live to Firestore
 * - Secure Email Address Change with Real 6-Digit EmailJS Verification OTP!
 * - Cloudinary Profile Photo Upload + Real-Time Address Book
 * - ZERO Admin / Super Admin buttons visible!
 */
export default function ProfileFullPage({
  user,
  addresses,
  ordersCount,
  bagCount,
  onBack,
  onGoHome,
  onOpenExplore,
  onOpenBag,
  onUpdateUser,
  onAddAddress,
  onDeleteAddress,
  onOpenOrders,
  onOpenAuth,
  onSignOut,
  onNavigatePortal,
}) {
  const isStaffAccount =
    ['super_admin', 'superadmin', 'admin', 'courier', 'delivery'].includes(user?.role) ||
    ['lokesh152005@gmail.com', 'lokesh15152005@gmail.com', 'lokeshm0515@gmail.com'].includes(
      (user?.email || '').toLowerCase()
    );
  const [staffDrawerOpen, setStaffDrawerOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Email Change Verification OTP State
  const [changingEmail, setChangingEmail] = useState(false);
  const [newEmailDraft, setNewEmailDraft] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailExpectedOtp, setEmailExpectedOtp] = useState('');
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState('');
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setAvatarUrl(user?.avatarUrl || '');
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const res = await uploadImageToCloudinary(file);
    if (res?.url) {
      setAvatarUrl(res.url);
      onUpdateUser({ ...(user || {}), name, email, phone, avatarUrl: res.url });
    }
    setUploadingAvatar(false);
  };

  const handleSendEmailChangeOtp = async (e) => {
    e.preventDefault();
    const clean = newEmailDraft.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setEmailStatusMsg('Enter a valid new email address.');
      return;
    }
    setSendingEmailOtp(true);
    setEmailStatusMsg('');
    const code = generateSixDigitOtp();
    setEmailExpectedOtp(code);
    const res = await sendEmailOtp({ email: clean, name: name || 'Member', code });
    setSendingEmailOtp(false);
    if (!res.deliveredLive) {
      setEmailStatusMsg(res.error || 'Could not send verification OTP. Please check the email.');
      return;
    }
    setEmailOtpSent(true);
    setEmailStatusMsg(`6-digit verification code sent to ${clean}`);
  };

  const handleConfirmEmailOtp = (e) => {
    e.preventDefault();
    if (emailOtpInput.trim() !== emailExpectedOtp) {
      setEmailStatusMsg('Incorrect verification code. Please check your inbox and try again.');
      return;
    }
    const clean = newEmailDraft.trim().toLowerCase();
    setEmail(clean);
    onUpdateUser({ ...(user || {}), name, email: clean, phone, avatarUrl });
    setChangingEmail(false);
    setEmailOtpSent(false);
    setEmailOtpInput('');
    setNewEmailDraft('');
    setEmailStatusMsg('Verified & updated your email address!');
  };

  const [addingAddr, setAddingAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '',
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateUser({
      ...(user || {}),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      avatarUrl,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleCreateAddress = (e) => {
    e.preventDefault();
    if (!newAddr.line1.trim() || !newAddr.pincode.trim()) return;
    onAddAddress({ ...newAddr, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 });
    setAddingAddr(false);
    setNewAddr({
      label: 'Home',
      fullName: name,
      phone,
      line1: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
    });
  };

  return (
    <motion.div
      className="fullpage-overlay"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.24 }}
    >
      <StoreTopNav
        activePage="profile"
        bagCount={bagCount}
        orderCount={ordersCount}
        user={user}
        onBack={onBack}
        onGoHome={onGoHome}
        onOpenExplore={onOpenExplore}
        onOpenOrders={onOpenOrders}
        onOpenAccount={() => {}}
        onOpenBag={onOpenBag}
        bagTargetId="profile-bag-target"
      />

      <div className="fp-container profile-layout">
        <section className="profile-card">
          <div className="pc-head">
            <label className="pc-avatar pc-avatar-upload" title="Upload Profile Photo">
              {avatarUrl ? <img src={avatarUrl} alt={name} /> : <User size={24} />}
              <span className="pc-cam-badge">
                <Camera size={11} />
              </span>
              <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
            </label>
            <div>
              <h2>{user ? user.name : 'Guest Shopper'}</h2>
              <p>
                {uploadingAvatar
                  ? 'Uploading photo…'
                  : user
                  ? `${email} · Kaavya Verified Member`
                  : 'Sign in to manage your details, addresses, wishlist & order tracking.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user ? (
                <button type="button" className="foc-action-btn danger" onClick={onSignOut}>
                  <LogOut size={14} /> Sign Out
                </button>
              ) : (
                <button type="button" className="pdp-btn-solid compact-solid" onClick={onOpenAuth}>
                  <LogIn size={14} /> Sign In / Sign Up
                </button>
              )}
            </div>
          </div>

          {user && (
            <>
              <form className="profile-form" onSubmit={handleSaveProfile}>
                <div className="addr-three-col">
                  <label className="pf-field">
                    <span>Full Name</span>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
                  </label>
                  <label className="pf-field">
                    <span>Mobile Number (Instant Update)</span>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" />
                  </label>
                  <label className="pf-field">
                    <span>Verified Email</span>
                    <div className="pf-email-inline">
                      <input type="email" value={email} disabled />
                      <button
                        type="button"
                        className="pf-change-email-btn"
                        onClick={() => {
                          setChangingEmail((v) => !v);
                          setEmailOtpSent(false);
                          setEmailStatusMsg('');
                        }}
                      >
                        {changingEmail ? 'Close' : 'Change'}
                      </button>
                    </div>
                  </label>
                </div>

                <div className="pf-save-row">
                  <button type="submit" className="pdp-btn-solid compact-solid">
                    <Check size={15} />
                    <span>{savedNotice ? 'Saved Live ✓' : 'Save Name & Phone'}</span>
                  </button>
                </div>
              </form>

              {changingEmail && (
                <div className="pf-email-otp-box">
                  <div className="peo-head">
                    <Mail size={15} />
                    <strong>Verify New Email Address via Live 6-Digit OTP</strong>
                  </div>
                  {!emailOtpSent ? (
                    <form className="peo-row" onSubmit={handleSendEmailChangeOtp}>
                      <input
                        type="email"
                        required
                        placeholder="Enter new email address"
                        value={newEmailDraft}
                        onChange={(e) => setNewEmailDraft(e.target.value)}
                      />
                      <button type="submit" className="pdp-btn-solid compact-solid" disabled={sendingEmailOtp}>
                        {sendingEmailOtp ? 'Sending OTP…' : 'Send Verification Code'}
                      </button>
                    </form>
                  ) : (
                    <form className="peo-row" onSubmit={handleConfirmEmailOtp}>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        placeholder="Enter 6-digit code from inbox"
                        value={emailOtpInput}
                        onChange={(e) => setEmailOtpInput(e.target.value.replace(/\D/g, ''))}
                      />
                      <button type="submit" className="pdp-btn-solid compact-solid">
                        <ShieldCheck size={14} /> Verify &amp; Update Email
                      </button>
                    </form>
                  )}
                  {emailStatusMsg && <p className="peo-msg">{emailStatusMsg}</p>}
                </div>
              )}
            </>
          )}
        </section>

        <section className="profile-card">
          <div className="chk-pane-head-row">
            <div>
              <span className="pdp-region-label">SAVED IN REAL TIME</span>
              <h3 className="chk-pane-title">Your Delivery Addresses ({addresses.length})</h3>
            </div>
            <button
              type="button"
              className="chk-add-addr-toggle"
              onClick={() => setAddingAddr((v) => !v)}
            >
              <Plus size={15} />
              <span>{addingAddr ? 'Cancel' : 'Add New Address'}</span>
            </button>
          </div>

          {addingAddr && (
            <form className="addr-form-grid" onSubmit={handleCreateAddress} style={{ marginBottom: 16 }}>
              <div className="addr-label-pills">
                {['Home', 'Bridal Venue', 'Work'].map((lb) => (
                  <button
                    key={lb}
                    type="button"
                    className={newAddr.label === lb ? 'active' : ''}
                    onClick={() => setNewAddr((p) => ({ ...p, label: lb }))}
                  >
                    {lb}
                  </button>
                ))}
              </div>
              <div className="addr-two-col">
                <input type="text" required placeholder="Recipient Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr((p) => ({ ...p, fullName: e.target.value }))} />
                <input type="tel" required placeholder="Mobile (+91)" value={newAddr.phone} onChange={(e) => setNewAddr((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <input type="text" required placeholder="Flat / House No., Street, Landmark" value={newAddr.line1} onChange={(e) => setNewAddr((p) => ({ ...p, line1: e.target.value }))} />
              <div className="addr-three-col">
                <input type="text" required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))} />
                <input type="text" required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr((p) => ({ ...p, state: e.target.value }))} />
                <input type="text" required maxLength={6} placeholder="Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))} />
              </div>
              <button type="submit" className="pdp-btn-solid compact-solid">
                <Check size={15} /> Save Address
              </button>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="admin-empty-box">
              No saved delivery addresses yet. Any address added here or during checkout automatically saves to your profile!
            </div>
          ) : (
            <div className="addr-cards-grid">
              {addresses.map((addr) => (
                <div className="addr-card" key={addr.id}>
                  <div className="addr-card-top">
                    <span className="addr-badge">
                      <MapPin size={12} /> {addr.label}
                    </span>
                    <button
                      type="button"
                      className="addr-del-icon"
                      onClick={() => onDeleteAddress(addr.id)}
                      aria-label="Delete address"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <strong>{addr.fullName}</strong>
                  <p>{addr.line1}</p>
                  <p>{addr.city}, {addr.state} — <b>{addr.pincode}</b></p>
                  <small>{addr.phone}</small>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* APP PREFERENCES & DISCREET STAFF OPERATIONS ACCESS (Protected by Firebase Staff Login + 6-Digit PIN) */}
        <section className="profile-card v11-app-settings-card">
          <div className="v11-settings-row">
            <div>
              <span className="pdp-region-label">APP PREFERENCES &amp; SECURITY</span>
              <h3 className="chk-pane-title" style={{ marginTop: 2 }}>Account Settings</h3>
            </div>
            {isStaffAccount && (
              <button
                type="button"
                className="v11-subtle-gear-btn"
                onClick={() => setStaffDrawerOpen((v) => !v)}
                aria-label="Operations Portal Access"
                title="Staff Operations Launcher"
              >
                <Settings size={15} />
                <span>v14 · Staff</span>
              </button>
            )}
          </div>

          <div className="v11-pref-list">
            <div className="v11-pref-item">
              <span>Order &amp; Dispatch Updates</span>
              <b>Email &amp; WhatsApp Enabled</b>
            </div>
            <div className="v11-pref-item">
              <span>Payment Security</span>
              <b>Cash on Delivery &amp; 256-bit Online Pay</b>
            </div>
          </div>

          {isStaffAccount && staffDrawerOpen && (
            <div className="v11-staff-portals-panel">
              <div className="v11-spp-head">
                <Lock size={13} />
                <span>Authorized Staff &amp; Delivery Operations (PIN Protected)</span>
              </div>
              <div className="v11-spp-grid">
                <button type="button" onClick={() => onNavigatePortal?.('superadmin')}>
                  <Crown size={15} />
                  <div>
                    <strong>Super Admin</strong>
                    <small>Executive OS</small>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigatePortal?.('admin')}>
                  <Store size={15} />
                  <div>
                    <strong>Store Admin</strong>
                    <small>Catalog &amp; Orders</small>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigatePortal?.('courier')}>
                  <ScanLine size={15} />
                  <div>
                    <strong>Courier Hub</strong>
                    <small>Barcode Scanner</small>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigatePortal?.('delivery')}>
                  <Truck size={15} />
                  <div>
                    <strong>Delivery Agent</strong>
                    <small>Doorstep OTP</small>
                  </div>
                </button>
                <button type="button" onClick={() => onNavigatePortal?.('scanner')}>
                  <ScanLine size={15} />
                  <div>
                    <strong>QR Scanner</strong>
                    <small>Instant Lookup</small>
                  </div>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <StoreFooter onGoHome={onGoHome} onOpenExplore={onOpenExplore} onOpenOrders={onOpenOrders} />
    </motion.div>
  );
}
