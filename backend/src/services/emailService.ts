import nodemailer from 'nodemailer';
import Booking from '../models/Booking.js';

// Email transporter configuration
// This should be configured with your email provider's SMTP details
const createTransporter = () => {
  // For development, we can use Ethereal Email (fake SMTP service)
  // For production, use your own SMTP server or email service (SendGrid, AWS SES, etc.)

  // Check if we have email configuration in environment variables
  if (process.env.EMAIL_HOST && process.env.EMAIL_PORT && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // Fallback for development - log to console
  console.warn('Email service not fully configured. Emails will be logged to console.');
  return null;
};

const transporter = createTransporter();

/**
 * Email HTML template for booking confirmation
 */
const getBookingConfirmationTemplate = (booking: any) => {
  const checkInDate = new Date(booking.checkIn).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const checkOutDate = new Date(booking.checkOut).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2d5016; color: white; padding: 20px; text-align: center; }
        .content { background-color: #f9f5f0; padding: 20px; margin-top: 20px; }
        .booking-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #d4a574; }
        .label { color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; }
        .value { font-size: 16px; margin: 5px 0 15px 0; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
        .btn { display: inline-block; background-color: #d4a574; color: white; padding: 12px 30px; text-decoration: none; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Confirmation</h1>
          <p>Heritage Stay Bookings</p>
        </div>
        
        <div class="content">
          <p>Dear ${booking.guestName},</p>
          <p>Thank you for choosing Heritage Stay Bookings! Your reservation has been confirmed and is awaiting payment.</p>
          
          <div class="booking-details">
            <div class="label">Check-in Date</div>
            <div class="value">${checkInDate}</div>
            
            <div class="label">Check-out Date</div>
            <div class="value">${checkOutDate}</div>
            
            <div class="label">Number of Guests</div>
            <div class="value">${booking.guests}</div>
            
            <div class="label">Booking Reference</div>
            <div class="value">${booking._id}</div>
            
            <div class="label">Total Amount Due</div>
            <div class="value" style="font-size: 24px; color: #d4a574; font-weight: bold;">₹${booking.totalPrice.toLocaleString()}</div>
          </div>
          
          <p>A separate payment link will be sent to you shortly. Please complete the payment to secure your reservation.</p>
          
          <p>If you have any questions or need to modify your booking, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>The Heritage Stay Bookings Team</p>
        </div>
        
        <div class="footer">
          <p>Heritage Stay Bookings | Preserving Heritage, Creating Memories</p>
          <p>© 2024 Heritage Stay Bookings. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Email HTML template for payment success
 */
const getPaymentSuccessTemplate = (booking: any) => {
  const checkInDate = new Date(booking.checkIn).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const checkOutDate = new Date(booking.checkOut).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2d5016; color: white; padding: 20px; text-align: center; }
        .success-badge { background-color: #4caf50; color: white; padding: 20px; text-align: center; margin: 20px 0; border-radius: 4px; font-size: 18px; font-weight: bold; }
        .content { background-color: #f9f5f0; padding: 20px; margin-top: 20px; }
        .booking-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #d4a574; }
        .label { color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; }
        .value { font-size: 16px; margin: 5px 0 15px 0; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Successful</h1>
          <p>Heritage Stay Bookings</p>
        </div>
        
        <div class="success-badge">✓ Your payment has been processed successfully</div>
        
        <div class="content">
          <p>Dear ${booking.guestName},</p>
          <p>Your payment has been received and your reservation is now confirmed!</p>
          
          <div class="booking-details">
            <div class="label">Booking Reference</div>
            <div class="value">${booking._id}</div>
            
            <div class="label">Check-in Date</div>
            <div class="value">${checkInDate}</div>
            
            <div class="label">Check-out Date</div>
            <div class="value">${checkOutDate}</div>
            
            <div class="label">Number of Guests</div>
            <div class="value">${booking.guests}</div>
            
            <div class="label">Amount Paid</div>
            <div class="value" style="font-size: 20px; color: #4caf50; font-weight: bold;">₹${booking.totalPrice.toLocaleString()}</div>
          </div>
          
          <p>Your reservation details have been saved and you can access them anytime from your account.</p>
          <p>You should receive a separate email with additional instructions and check-in details.</p>
          
          <p>Thank you for choosing Heritage Stay Bookings!</p>
          
          <p>Best regards,<br>The Heritage Stay Bookings Team</p>
        </div>
        
        <div class="footer">
          <p>Heritage Stay Bookings | Preserving Heritage, Creating Memories</p>
          <p>© 2024 Heritage Stay Bookings. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Email HTML template for payment failure
 */
const getPaymentFailureTemplate = (booking: any, error?: string) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2d5016; color: white; padding: 20px; text-align: center; }
        .alert { background-color: #f44336; color: white; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .content { background-color: #f9f5f0; padding: 20px; margin-top: 20px; }
        .booking-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #d4a574; }
        .label { color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; }
        .value { font-size: 16px; margin: 5px 0 15px 0; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
        .btn { display: inline-block; background-color: #d4a574; color: white; padding: 12px 30px; text-decoration: none; margin: 20px 0; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Failed</h1>
          <p>Heritage Stay Bookings</p>
        </div>
        
        <div class="alert">
          Unfortunately, your payment could not be processed. Please try again.
        </div>
        
        <div class="content">
          <p>Dear ${booking.guestName},</p>
          <p>We attempted to process your payment for your reservation, but unfortunately it was declined.</p>
          
          ${error ? `<p><strong>Reason:</strong> ${error}</p>` : ''}
          
          <div class="booking-details">
            <div class="label">Booking Reference</div>
            <div class="value">${booking._id}</div>
            
            <div class="label">Amount</div>
            <div class="value">₹${booking.totalPrice.toLocaleString()}</div>
          </div>
          
          <p><strong>Please try one of the following:</strong></p>
          <ul>
            <li>Verify your card details (number, expiry, and CVV)</li>
            <li>Check that your card has sufficient funds</li>
            <li>Try a different payment method</li>
            <li>Contact your bank to verify there are no restrictions on your card</li>
          </ul>
          
          <p>Your reservation is on hold and will be cancelled if payment is not received within 24 hours.</p>
          
          <a href="${process.env.FRONTEND_URL || 'https://heritagestay.com'}/booking" class="btn">Retry Payment</a>
          
          <p>If you continue to experience issues, please contact our support team.</p>
          
          <p>Best regards,<br>The Heritage Stay Bookings Team</p>
        </div>
        
        <div class="footer">
          <p>Heritage Stay Bookings | Preserving Heritage, Creating Memories</p>
          <p>© 2024 Heritage Stay Bookings. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Email HTML template for refund
 */
const getRefundTemplate = (booking: any, refundAmount: number) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2d5016; color: white; padding: 20px; text-align: center; }
        .success-badge { background-color: #4caf50; color: white; padding: 20px; text-align: center; margin: 20px 0; border-radius: 4px; font-size: 18px; font-weight: bold; }
        .content { background-color: #f9f5f0; padding: 20px; margin-top: 20px; }
        .refund-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #d4a574; }
        .label { color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; }
        .value { font-size: 16px; margin: 5px 0 15px 0; }
        .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Refund Processed</h1>
          <p>Heritage Stay Bookings</p>
        </div>
        
        <div class="success-badge">✓ Your refund has been processed</div>
        
        <div class="content">
          <p>Dear ${booking.guestName},</p>
          <p>Your refund has been successfully processed and will be credited back to your original payment method within 3-5 business days.</p>
          
          <div class="refund-details">
            <div class="label">Booking Reference</div>
            <div class="value">${booking._id}</div>
            
            <div class="label">Refund Amount</div>
            <div class="value" style="font-size: 20px; color: #4caf50; font-weight: bold;">₹${refundAmount.toLocaleString()}</div>
            
            <div class="label">Original Amount</div>
            <div class="value">₹${booking.totalPrice.toLocaleString()}</div>
            
            <div class="label">Processing Time</div>
            <div class="value">3-5 business days</div>
          </div>
          
          <p>If you don't see the refund in your account after 5 business days, please contact your bank or email our support team.</p>
          
          <p>We're sorry to see you go, but we hope to host you again in the future!</p>
          
          <p>Best regards,<br>The Heritage Stay Bookings Team</p>
        </div>
        
        <div class="footer">
          <p>Heritage Stay Bookings | Preserving Heritage, Creating Memories</p>
          <p>© 2024 Heritage Stay Bookings. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Send booking confirmation email
 */
export async function sendBookingConfirmationEmail(booking: any): Promise<void> {
  if (!transporter) {
    console.log('[MOCK EMAIL] Booking Confirmation sent to:', booking.guestEmail);
    return;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@heritagestay.com',
      to: booking.guestEmail,
      subject: `Booking Confirmation - Reference #${booking._id}`,
      html: getBookingConfirmationTemplate(booking),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Booking confirmation email sent to ${booking.guestEmail}`);
  } catch (error) {
    console.error('Error sending booking confirmation email:', error);
    throw error;
  }
}

/**
 * Send payment success email
 */
export async function sendPaymentSuccessEmail(booking: any): Promise<void> {
  if (!transporter) {
    console.log('[MOCK EMAIL] Payment Success sent to:', booking.guestEmail);
    return;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@heritagestay.com',
      to: booking.guestEmail,
      subject: `Payment Confirmed - Booking #${booking._id}`,
      html: getPaymentSuccessTemplate(booking),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Payment success email sent to ${booking.guestEmail}`);
  } catch (error) {
    console.error('Error sending payment success email:', error);
    throw error;
  }
}

/**
 * Send payment failure email
 */
export async function sendPaymentFailureEmail(booking: any, error?: string): Promise<void> {
  if (!transporter) {
    console.log('[MOCK EMAIL] Payment Failure sent to:', booking.guestEmail);
    return;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@heritagestay.com',
      to: booking.guestEmail,
      subject: `Payment Failed - Please Retry - Booking #${booking._id}`,
      html: getPaymentFailureTemplate(booking, error),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Payment failure email sent to ${booking.guestEmail}`);
  } catch (error) {
    console.error('Error sending payment failure email:', error);
    throw error;
  }
}

/**
 * Send refund email
 */
export async function sendRefundEmail(booking: any, refundAmount: number): Promise<void> {
  if (!transporter) {
    console.log('[MOCK EMAIL] Refund Confirmation sent to:', booking.guestEmail);
    return;
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@heritagestay.com',
      to: booking.guestEmail,
      subject: `Refund Processed - Booking #${booking._id}`,
      html: getRefundTemplate(booking, refundAmount),
    };

    await transporter.sendMail(mailOptions);
    console.log(`Refund email sent to ${booking.guestEmail}`);
  } catch (error) {
    console.error('Error sending refund email:', error);
    throw error;
  }
}

export default {
  sendBookingConfirmationEmail,
  sendPaymentSuccessEmail,
  sendPaymentFailureEmail,
  sendRefundEmail,
};
