// ============================================================================
// KAAVYA SILKS · ZERO-HANG INSTANT PDF INVOICE & ADMIN SALES REPORT GENERATOR
// Uses an isolated hidden print iframe so modals & overflow:hidden overlays
// NEVER hang Chrome's Print-to-PDF preview!
// ============================================================================

function triggerCleanPrintHtml(htmlContent, docTitle = 'Kaavya-Silks-Document') {
  try {
    const existing = document.getElementById('kaavya-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'kaavya-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) throw new Error('Print iframe unavailable');

    doc.open();
    doc.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${docTitle}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
  body { margin: 0; color: #1c1316; background: #fff; font-size: 13px; line-height: 1.5; }
  .sheet { max-width: 780px; margin: 0 auto; border: 1px solid #e5ddd3; border-radius: 12px; padding: 26px 28px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #5b1024; padding-bottom: 16px; margin-bottom: 18px; }
  .brand { font-size: 22px; font-weight: 800; letter-spacing: 0.14em; color: #5b1024; }
  .sub { font-size: 11px; color: #6b5a5f; margin-top: 3px; }
  .meta { text-align: right; font-size: 12px; }
  .meta strong { display: block; font-size: 15px; color: #1c1316; }
  .badge { display: inline-block; margin-top: 4px; padding: 3px 10px; border-radius: 999px; background: #ecfdf5; color: #065f46; font-weight: 700; font-size: 11px; border: 1px solid #a7f3d0; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; background: #faf7f2; padding: 14px 16px; border-radius: 10px; }
  .grid2 small { display: block; font-size: 10px; font-weight: 800; letter-spacing: 0.12em; color: #8c6a5d; text-transform: uppercase; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b5a5f; padding: 10px 8px; border-bottom: 1.5px solid #dfd6cb; }
  td { padding: 11px 8px; border-bottom: 1px solid #f0e9df; vertical-align: top; }
  .num { text-align: right; white-space: nowrap; }
  .totals { margin-left: auto; width: 290px; margin-top: 10px; }
  .trow { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
  .trow.grand { border-top: 2px solid #5b1024; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 800; color: #5b1024; }
  .foot { margin-top: 22px; padding-top: 14px; border-top: 1px dashed #d6cbc0; display: flex; justify-content: space-between; font-size: 11px; color: #6b5a5f; }
</style>
</head>
<body>${htmlContent}</body>
</html>`);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 3500);
    }, 120);
    return true;
  } catch {
    window.print();
    return false;
  }
}

export function printTaxInvoicePdf(order) {
  if (!order) return;
  const total = Number(order.total || 0);
  const taxable = Number((total / 1.05).toFixed(2));
  const gstHalf = Number(((total - taxable) / 2).toFixed(2));
  const isCod = /cash|cod/i.test(order.paymentMethod || '');

  const rowsHtml = (order.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>
          <strong>${it.name || 'Kaavya Handloom Piece'}</strong>
          <div style="font-size:11px;color:#6b5a5f;">${it.tag || 'Kaavya Couture'}${it.blouseSize ? ` · ${it.blouseSize}` : ''}</div>
        </td>
        <td class="num">${it.qty || 1}</td>
        <td class="num">₹${Number(it.price || 0).toLocaleString('en-IN')}</td>
        <td class="num"><strong>₹${Number((it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}</strong></td>
      </tr>`
    )
    .join('');

  const body = `
    <div class="sheet">
      <div class="top">
        <div>
          <div class="brand">KAAVYA SILKS</div>
          <div class="sub">Kanchipuram Loom House &amp; Nungambakkam Flagship, Chennai · Est. 1968</div>
          <div class="sub">GSTIN: 33AABCK1968L1Z5 · Silk Mark License: CSB-TN-KNC-1968-0412</div>
          <div class="sub">Concierge WhatsApp &amp; Support: +91 73051 57325 · lokesh152005@gmail.com</div>
        </div>
        <div class="meta">
          <strong>TAX INVOICE</strong>
          <div>Invoice / Order ID: <b>${order.id}</b></div>
          <div>Date: ${order.createdAt || new Date().toLocaleDateString('en-IN')}</div>
          <span class="badge">${isCod ? 'CASH ON DELIVERY' : `PAID · ${order.paymentId || 'RAZORPAY LIVE'}`}</span>
        </div>
      </div>

      <div class="grid2">
        <div>
          <small>Billed &amp; Shipped To</small>
          <strong>${order.address?.fullName || order.userName || 'Valued Client'}</strong><br/>
          ${order.address?.line1 || ''}<br/>
          ${order.address?.city || ''}, ${order.address?.state || ''} — <b>${order.address?.pincode || ''}</b><br/>
          Phone: ${order.address?.phone || '—'} · ${order.userEmail || ''}
        </div>
        <div>
          <small>Dispatch &amp; Courier Telemetry</small>
          <div><strong>Courier:</strong> ${order.courierPartner || 'Kaavya Insured Express Air'}</div>
          <div><strong>AWB Number:</strong> ${order.awbNumber || 'Assigned at Vault Packing'}</div>
          <div><strong>Delivery Handover OTP:</strong> <b style="letter-spacing:2px;">${order.deliveryOtp || '—'}</b></div>
          <div><strong>Payment Mode:</strong> ${order.paymentMethod || 'Razorpay Live'}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr><th>#</th><th>Couture Piece &amp; Spec</th><th class="num">Qty</th><th class="num">Unit Rate</th><th class="num">Amount</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="totals">
        <div class="trow"><span>Taxable Value</span><span>₹${taxable.toLocaleString('en-IN')}</span></div>
        <div class="trow"><span>CGST (2.5%)</span><span>₹${gstHalf.toLocaleString('en-IN')}</span></div>
        <div class="trow"><span>SGST (2.5%)</span><span>₹${gstHalf.toLocaleString('en-IN')}</span></div>
        <div class="trow"><span>Insured Express Shipping</span><span style="color:#065f46;font-weight:700;">FREE</span></div>
        <div class="trow grand"><span>${isCod ? 'Amount Due on Delivery' : 'Total Paid (Incl. GST)'}</span><span>₹${total.toLocaleString('en-IN')}</span></div>
      </div>

      <div class="foot">
        <div>7-Day Sealed Silk Mark Exchange &amp; Replacement · Subject to Kanchipuram Jurisdiction</div>
        <div><strong>Authorised Signatory · Kaavya Silks Direct</strong></div>
      </div>
    </div>
  `;

  return triggerCleanPrintHtml(body, `Kaavya-Tax-Invoice-${order.id}`);
}

export function printPackingSlipPdf(order) {
  if (!order) return;
  const rowsHtml = (order.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${it.name}</strong> ${it.blouseSize ? `(${it.blouseSize})` : ''}</td>
        <td class="num">${it.qty || 1}</td>
        <td class="num">₹${Number((it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}</td>
      </tr>`
    )
    .join('');

  const body = `
    <div class="sheet">
      <div class="top">
        <div>
          <div class="brand">KAAVYA SILKS · PACKING SLIP</div>
          <div class="sub">Kanchipuram Flagship Dispatch Vault · Insured Air Fragile Silk Handling</div>
        </div>
        <div class="meta">
          <strong>${order.id}</strong>
          <div>AWB: <b>${order.awbNumber || 'READY FOR SCAN'}</b></div>
          <div>Handover OTP: <b>${order.deliveryOtp || '—'}</b></div>
        </div>
      </div>
      <div class="grid2">
        <div>
          <small>Ship To (Customer)</small>
          <strong>${order.address?.fullName || 'Client'}</strong><br/>
          ${order.address?.line1 || ''}<br/>
          ${order.address?.city || ''}, ${order.address?.state || ''} — <b>${order.address?.pincode || ''}</b><br/>
          Mobile: <b>${order.address?.phone || '—'}</b>
        </div>
        <div>
          <small>Payment &amp; Zone Assignment</small>
          <div><strong>Mode:</strong> ${order.paymentMethod || 'Prepaid'}</div>
          <div><strong>Collect / Paid:</strong> ₹${Number(order.total || 0).toLocaleString('en-IN')}</div>
          <div><strong>Delivery Zone:</strong> ${order.deliveryZone || order.address?.city || 'Express National'}</div>
          <div><strong>Courier:</strong> ${order.courierPartner || 'BlueDart Insured Air'}</div>
        </div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Item &amp; Sizing</th><th class="num">Qty</th><th class="num">Value</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="foot">
        <div>Verify Customer 4-Digit OTP before handover · Silk Mark Seal Intact</div>
        <div>Printed: ${new Date().toLocaleString('en-IN')}</div>
      </div>
    </div>
  `;

  return triggerCleanPrintHtml(body, `Kaavya-Packing-Slip-${order.id}`);
}

export function printDailySalesReportPdf({ windowLabel, orders, transactions }) {
  const rev = (transactions || [])
    .filter((t) => t.status === 'Captured')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const codTotal = (orders || [])
    .filter((o) => /cash|cod/i.test(o.paymentMethod || '') && o.status !== 'cancelled')
    .reduce((s, o) => s + Number(o.total || 0), 0);

  const rowsHtml = (orders || [])
    .map(
      (o) => `
      <tr>
        <td><b>${o.id}</b><div style="font-size:11px;color:#6b5a5f;">${o.createdAt || ''}</div></td>
        <td>${o.address?.fullName || o.userName || 'Client'}<div style="font-size:11px;color:#6b5a5f;">${o.address?.city || ''}</div></td>
        <td>${o.paymentMethod || 'Online'}</td>
        <td>${o.status === 'cancelled' ? 'Cancelled' : (o.statusStage ?? 0) >= 4 ? 'Delivered' : 'Active'}</td>
        <td class="num"><strong>₹${Number(o.total || 0).toLocaleString('en-IN')}</strong></td>
      </tr>`
    )
    .join('');

  const body = `
    <div class="sheet">
      <div class="top">
        <div>
          <div class="brand">KAAVYA EXECUTIVE SALES SLIP</div>
          <div class="sub">Period: ${windowLabel} · Live Firebase + Razorpay Audit Export</div>
        </div>
        <div class="meta">
          <strong>₹${(rev + codTotal).toLocaleString('en-IN')}</strong>
          <div>Razorpay Paid: ₹${rev.toLocaleString('en-IN')} · COD: ₹${codTotal.toLocaleString('en-IN')}</div>
          <div>Total Orders: ${(orders || []).length}</div>
        </div>
      </div>
      <table>
        <thead><tr><th>Order ID</th><th>Customer</th><th>Payment</th><th>Status</th><th class="num">Total</th></tr></thead>
        <tbody>${rowsHtml || '<tr><td colspan="5" style="text-align:center;">No orders recorded in this window.</td></tr>'}</tbody>
      </table>
      <div class="foot">
        <div>Kaavya Silks Direct Flagship · Confidential Operations Export</div>
        <div>Generated: ${new Date().toLocaleString('en-IN')}</div>
      </div>
    </div>
  `;

  return triggerCleanPrintHtml(body, `Kaavya-Sales-Report-${windowLabel.replace(/\s+/g, '-')}`);
}
