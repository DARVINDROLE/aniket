import { NextRequest, NextResponse } from 'next/server';
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

interface EmailParams {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: EmailParams = await request.json();
    const { to, subject, text, html } = body;

    if (!to || !subject || !text) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: to, subject, text' },
        { status: 400 }
      );
    }

    const msg = {
      to,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@tipashluxuries.com',
      subject,
      text,
      html: html || text,
    };

    await sgMail.send(msg);

    return NextResponse.json({ success: true, message: 'Email sent successfully' });
  } catch (error: unknown) {
    console.error('Error sending email:', error);
    // Log more details about the error
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return NextResponse.json(
      { success: false, error: 'Failed to send email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Helper function to send order confirmation email
export async function sendOrderConfirmationEmail(userEmail: string, orderDetails: {
  orderId: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  shippingAddress: string;
}) {
  const { orderId, items, total, shippingAddress } = orderDetails;
  
  const itemsHtml = items
    .map(item => `<li>${item.name} x${item.quantity} - ₹${item.price.toLocaleString('en-IN')}</li>`)
    .join('');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #723c1a;">Order Confirmation - Tipash Luxuries</h2>
      <p>Thank you for your order!</p>
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Shipping Address:</strong> ${shippingAddress}</p>
      
      <h3>Order Items:</h3>
      <ul>${itemsHtml}</ul>
      
      <h3>Total: ₹${total.toLocaleString('en-IN')}</h3>
      
      <p>We'll notify you when your order is shipped.</p>
      
      <hr>
      <p style="color: #666; font-size: 12px;">
        Tipash Luxuries - Premium Jewelry<br>
        This is an automated email. Please do not reply.
      </p>
    </div>
  `;

  const text = `
    Order Confirmation - Tipash Luxuries
    
    Thank you for your order!
    Order ID: ${orderId}
    Shipping Address: ${shippingAddress}
    
    Items:
    ${items.map(item => `- ${item.name} x${item.quantity} - ₹${item.price.toLocaleString('en-IN')}`).join('\n')}
    
    Total: ₹${total.toLocaleString('en-IN')}
    
    We'll notify you when your order is shipped.
  `;

  return fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: userEmail,
      subject: `Order Confirmation #${orderId} - Tipash Luxuries`,
      text,
      html,
    }),
  });
}

// Helper function to send order shipped email
export async function sendOrderShippedEmail(userEmail: string, orderDetails: {
  orderId: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
}) {
  const { orderId, trackingNumber, estimatedDelivery } = orderDetails;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #723c1a;">Your Order Has Been Shipped! 🎉</h2>
      <p>Great news! Your order is on its way.</p>
      <p><strong>Order ID:</strong> ${orderId}</p>
      ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
      ${estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${estimatedDelivery}</p>` : ''}
      
      <p>You can track your order in your account.</p>
      
      <hr>
      <p style="color: #666; font-size: 12px;">
        Tipash Luxuries - Premium Jewelry<br>
        This is an automated email. Please do not reply.
      </p>
    </div>
  `;

  const text = `
    Your Order Has Been Shipped! - Tipash Luxuries
    
    Great news! Your order is on its way.
    Order ID: ${orderId}
    ${trackingNumber ? `Tracking Number: ${trackingNumber}` : ''}
    ${estimatedDelivery ? `Estimated Delivery: ${estimatedDelivery}` : ''}
    
    You can track your order in your account.
  `;

  return fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: userEmail,
      subject: `Your Order #${orderId} Has Been Shipped - Tipash Luxuries`,
      text,
      html,
    }),
  });
}
