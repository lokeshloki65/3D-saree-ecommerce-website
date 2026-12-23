import React, { useState } from 'react';
import { MapPin, ChevronRight, Plus, Check, Edit3, X, Truck } from 'lucide-react';

/**
 * Amazon / Flipkart-Style 1-Line Saved Delivery Address Bar + Inline Switcher & Editor:
 * - Shows: "Deliver to [Name] · [City] [Pincode] · Free Delivery by [Date]" in 1 clean line
 * - Clicking opens a sleek modal to switch, edit, or add a delivery address live!
 */
export default function QuickAddressBar({
  addresses = [],
  user = null,
  selectedAddressId = '',
  onSelectAddress,
  onAddAddress,
  onEditAddress,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addingNew, setAddingNew] = useState(false);
  const [draft, setDraft] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: 'Vellore',
    state: 'Tamil Nadu',
    pincode: '632006',
  });

  const activeAddr =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  const etaDate = new Date(Date.now() + 3 * 86400 * 1000).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  const startEdit = (addr) => {
    setEditingId(addr.id);
    setAddingNew(false);
    setDraft({ ...addr });
  };

  const startAdd = () => {
    setEditingId(null);
    setAddingNew(true);
    setDraft({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      line1: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.fullName.trim() || !draft.line1.trim() || !draft.pincode.trim()) return;
    if (editingId) {
      onEditAddress?.(editingId, draft);
      onSelectAddress?.(editingId);
      setEditingId(null);
    } else {
      const created = { ...draft, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 };
      onAddAddress?.(created);
      onSelectAddress?.(created.id);
      setAddingNew(false);
    }
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className={`qab-one-line ${compact ? 'is-compact' : ''}`}
        onClick={() => setOpen(true)}
        aria-label="Change delivery address"
      >
        <span className="qab-pin">
          <MapPin size={15} />
        </span>
        <span className="qab-text">
          {activeAddr ? (
            <>
              Deliver to <strong>{activeAddr.fullName}</strong> · {activeAddr.city}{' '}
              <b>{activeAddr.pincode}</b>
              <em className="qab-eta-chip">
                <Truck size={12} /> Free Delivery by {etaDate}
              </em>
            </>
          ) : (
            <>
              Delivering across India · <strong>Add your address &amp; pincode</strong> for exact delivery date
            </>
          )}
        </span>
        <span className="qab-change-pill">
          <span>{activeAddr ? 'Change' : 'Add'}</span>
          <ChevronRight size={13} />
        </span>
      </button>

      {open && (
        <div className="modal-glass-backdrop" onClick={() => setOpen(false)}>
          <div className="qab-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="qab-modal-head">
              <div>
                <small>KAAVYA EXPRESS AIR DELIVERY</small>
                <h3>Select or Edit Delivery Address</h3>
              </div>
              <button type="button" className="chk-close-btn" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {!addingNew && !editingId ? (
              <div className="qab-modal-body">
                {addresses.length === 0 ? (
                  <p className="qab-empty">No saved addresses yet. Add your delivery address below — it syncs live to your profile &amp; checkout.</p>
                ) : (
                  <div className="qab-addr-list">
                    {addresses.map((addr) => {
                      const isSel = activeAddr?.id === addr.id;
                      return (
                        <div
                          key={addr.id}
                          className={`qab-addr-item ${isSel ? 'is-active' : ''}`}
                          onClick={() => {
                            onSelectAddress?.(addr.id);
                            setOpen(false);
                          }}
                        >
                          <div className="qai-main">
                            <div className="qai-top">
                              <span className="addr-badge">{addr.label || 'Home'}</span>
                              <strong>{addr.fullName}</strong>
                              {isSel && <span className="qai-sel-tag"><Check size={11} /> Selected</span>}
                            </div>
                            <p>{addr.line1}, {addr.city}, {addr.state} — <b>{addr.pincode}</b></p>
                            <small>{addr.phone}</small>
                          </div>
                          <button
                            type="button"
                            className="qai-edit-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEdit(addr);
                            }}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <button type="button" className="pdp-btn-solid" style={{ width: '100%', marginTop: 14 }} onClick={startAdd}>
                  <Plus size={15} /> Add New Delivery Address
                </button>
              </div>
            ) : (
              <form className="qab-modal-body addr-form-grid" onSubmit={handleSave}>
                <div className="addr-label-pills">
                  {['Home', 'Bridal Venue', 'Work'].map((lb) => (
                    <button
                      key={lb}
                      type="button"
                      className={draft.label === lb ? 'active' : ''}
                      onClick={() => setDraft((p) => ({ ...p, label: lb }))}
                    >
                      {lb}
                    </button>
                  ))}
                </div>
                <div className="addr-two-col">
                  <input type="text" required placeholder="Recipient Name" value={draft.fullName} onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))} />
                  <input type="tel" required placeholder="Mobile Number" value={draft.phone} onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))} />
                </div>
                <input type="text" required placeholder="House / Flat No., Street, Landmark" value={draft.line1} onChange={(e) => setDraft((p) => ({ ...p, line1: e.target.value }))} />
                <div className="addr-three-col">
                  <input type="text" required placeholder="City" value={draft.city} onChange={(e) => setDraft((p) => ({ ...p, city: e.target.value }))} />
                  <input type="text" required placeholder="State" value={draft.state} onChange={(e) => setDraft((p) => ({ ...p, state: e.target.value }))} />
                  <input type="text" required maxLength={6} placeholder="Pincode" value={draft.pincode} onChange={(e) => setDraft((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))} />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="pdp-btn-solid compact-solid">
                    <Check size={14} /> {editingId ? 'Save Updated Address' : 'Save & Select Address'}
                  </button>
                  <button
                    type="button"
                    className="foc-action-btn"
                    onClick={() => {
                      setAddingNew(false);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
