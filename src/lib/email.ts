import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

const FROM = process.env.EMAIL_FROM || 'Aura Artisan Cafe <noreply@auracafe.com>';

export interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  email: string;
  totalAmount: number;
  paymentMethod: string;
  type: string;
  items?: { name: string; quantity: number; unitPrice: number }[];
}

export interface ReservationEmailData {
  resNumber: string;
  name: string;
  email: string;
  date: string;
  time: string;
  partySize: number;
  seatingArea: string;
}

function formatPrice(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export async function sendOrderConfirmationEmail(order: OrderEmailData) {
  const itemsHtml = order.items
    ?.map(
      (item) =>
        `<tr>
          <td style="padding:6px 0;color:#57534e;">${item.quantity}x ${item.name}</td>
          <td style="padding:6px 0;text-align:right;font-weight:bold;color:#d97706;">${formatPrice(item.unitPrice * item.quantity)}</td>
        </tr>`
    )
    .join('') || '';

  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#fafaf9;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#b45309,#d97706);padding:32px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:26px;letter-spacing:-0.5px;">☕ Order Confirmed!</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Aura Artisan Cafe & Specialty Roastery</p>
      </div>
      <div style="padding:32px;">
        <p style="color:#292524;font-size:15px;">Hi <strong>${order.customerName}</strong>,</p>
        <p style="color:#57534e;font-size:14px;line-height:1.6;">Your order has been received and is being prepared by our baristas.</p>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px;margin:20px 0;">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Order Number</span>
            <span style="color:#d97706;font-weight:bold;font-size:14px;">${order.orderNumber}</span>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Type</span>
            <span style="color:#292524;font-weight:bold;font-size:14px;text-transform:capitalize;">${order.type}</span>
          </div>
        </div>
        ${itemsHtml ? `<table style="width:100%;border-top:1px solid #e7e5e4;padding-top:16px;">${itemsHtml}</table>` : ''}
        <div style="border-top:2px solid #d97706;margin-top:16px;padding-top:16px;display:flex;justify-content:space-between;">
          <span style="font-weight:bold;font-size:16px;color:#292524;">Total Paid</span>
          <span style="font-weight:bold;font-size:18px;color:#d97706;">${formatPrice(order.totalAmount)}</span>
        </div>
        <p style="color:#78716c;font-size:13px;margin-top:24px;">Payment via: <strong>${order.paymentMethod}</strong></p>
        <p style="color:#57534e;font-size:14px;margin-top:8px;">We'll notify you when your order is ready. Thank you for choosing Aura!</p>
      </div>
      <div style="background:#1c1917;padding:20px;text-align:center;">
        <p style="color:#78716c;font-size:12px;margin:0;">© 2026 Aura Artisan Cafe · Crafted with ♥</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    await transporter.sendMail({
      from: FROM,
      to: order.email,
      subject: `✅ Order Confirmed: ${order.orderNumber} — Aura Artisan Cafe`,
      html,
    });
    console.log(`Order confirmation email sent to ${order.email}`);
    return true;
  } catch (err) {
    console.error('Failed to send order confirmation email:', err);
    return false;
  }
}

export async function sendOrderStatusEmail(
  email: string,
  customerName: string,
  orderNumber: string,
  newStatus: string
) {
  const statusMessages: Record<string, string> = {
    preparing: '👨‍🍳 Our baristas are crafting your order right now!',
    ready: '🎉 Your order is ready! Please collect it from the counter.',
    completed: '✅ Your order has been completed. Enjoy!',
    delivered: '🚀 Your order has been delivered. Enjoy your coffee!',
  };

  const statusColors: Record<string, string> = {
    preparing: '#f59e0b',
    ready: '#10b981',
    completed: '#6366f1',
    delivered: '#10b981',
  };

  const message = statusMessages[newStatus] || `Your order status is now: ${newStatus}`;
  const color = statusColors[newStatus] || '#d97706';

  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#fafaf9;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:${color};padding:32px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:24px;">Order Update</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">${orderNumber}</p>
      </div>
      <div style="padding:32px;">
        <p style="color:#292524;font-size:15px;">Hi <strong>${customerName}</strong>,</p>
        <p style="color:#57534e;font-size:15px;line-height:1.6;">${message}</p>
        <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/orders" style="display:inline-block;margin-top:20px;background:${color};color:white;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:bold;font-size:14px;">Track Your Order</a>
      </div>
      <div style="background:#1c1917;padding:20px;text-align:center;">
        <p style="color:#78716c;font-size:12px;margin:0;">© 2026 Aura Artisan Cafe</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    await transporter.sendMail({
      from: FROM,
      to: email,
      subject: `Order ${orderNumber} — Status Update: ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
      html,
    });
    return true;
  } catch (err) {
    console.error('Failed to send order status email:', err);
    return false;
  }
}

export async function sendReservationConfirmationEmail(res: ReservationEmailData) {
  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#fafaf9;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#b45309,#d97706);padding:32px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:26px;">🪑 Reservation Confirmed</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Aura Artisan Cafe & Specialty Roastery</p>
      </div>
      <div style="padding:32px;">
        <p style="color:#292524;font-size:15px;">Hi <strong>${res.name}</strong>,</p>
        <p style="color:#57534e;font-size:14px;line-height:1.6;">Your table reservation is confirmed. We look forward to welcoming you!</p>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:20px;margin:20px 0;display:grid;gap:10px;">
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;">Reservation</span>
            <span style="color:#d97706;font-weight:bold;">${res.resNumber}</span>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;">Date</span>
            <span style="color:#292524;font-weight:bold;">${res.date}</span>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;">Time</span>
            <span style="color:#292524;font-weight:bold;">${res.time}</span>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;">Party Size</span>
            <span style="color:#292524;font-weight:bold;">${res.partySize} Guests</span>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="color:#78716c;font-size:12px;font-weight:bold;text-transform:uppercase;">Seating</span>
            <span style="color:#292524;font-weight:bold;text-transform:capitalize;">${res.seatingArea}</span>
          </div>
        </div>
        <p style="color:#78716c;font-size:13px;">Please arrive 5 minutes early. Contact us if you need to modify your reservation.</p>
      </div>
      <div style="background:#1c1917;padding:20px;text-align:center;">
        <p style="color:#78716c;font-size:12px;margin:0;">© 2026 Aura Artisan Cafe · Crafted with ♥</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    await transporter.sendMail({
      from: FROM,
      to: res.email,
      subject: `🪑 Reservation Confirmed: ${res.resNumber} — Aura Artisan Cafe`,
      html,
    });
    return true;
  } catch (err) {
    console.error('Failed to send reservation confirmation email:', err);
    return false;
  }
}

export async function sendGiftCardEmail(
  recipientEmail: string,
  senderName: string,
  code: string,
  amount: number,
  message?: string
) {
  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#fafaf9;font-family:Georgia,serif;">
    <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#b45309,#d97706);padding:32px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:26px;">🎁 You've Received a Gift!</h1>
        <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Aura Artisan Cafe Digital Gift Card</p>
      </div>
      <div style="padding:32px;text-align:center;">
        <p style="color:#292524;font-size:15px;"><strong>${senderName}</strong> sent you a gift card!</p>
        ${message ? `<p style="color:#57534e;font-style:italic;padding:16px;background:#fef3c7;border-radius:10px;font-size:14px;">"${message}"</p>` : ''}
        <div style="background:#1c1917;border-radius:16px;padding:24px;margin:24px 0;">
          <p style="color:#d97706;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px;">Gift Card Code</p>
          <p style="color:#fbbf24;font-family:monospace;font-size:24px;font-weight:bold;margin:0;letter-spacing:4px;">${code}</p>
          <p style="color:#78716c;font-size:14px;margin:12px 0 0;">Value: <strong style="color:#d97706;font-size:18px;">${formatPrice(amount)}</strong></p>
        </div>
        <p style="color:#57534e;font-size:14px;">Use this code at checkout on your next order at Aura Artisan Cafe.</p>
        <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/menu" style="display:inline-block;margin-top:20px;background:linear-gradient(135deg,#b45309,#d97706);color:white;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:bold;font-size:14px;">Order Now ☕</a>
      </div>
      <div style="background:#1c1917;padding:20px;text-align:center;">
        <p style="color:#78716c;font-size:12px;margin:0;">© 2026 Aura Artisan Cafe · Crafted with ♥</p>
      </div>
    </div>
  </body>
  </html>`;

  try {
    await transporter.sendMail({
      from: FROM,
      to: recipientEmail,
      subject: `🎁 You've received a ${formatPrice(amount)} Gift Card from ${senderName}!`,
      html,
    });
    return true;
  } catch (err) {
    console.error('Failed to send gift card email:', err);
    return false;
  }
}
