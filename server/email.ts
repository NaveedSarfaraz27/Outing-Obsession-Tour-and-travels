import { Resend } from "resend";

export interface BookingEmailPayload {
  bookingId: string;
  name: string;
  phone: string;
  email: string;
  packageTitle: string;
  dateFrom: string;
  dateTo: string;
  adults: number;
  children: number;
  budgetRange: string;
  pickupLocation: string;
  notes: string;
  created_at: string;
}

const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  try {
    return new Resend(apiKey);
  } catch (err) {
    console.error("Failed to initialize Resend client:", err);
    return null;
  }
};

export const emailService = {
  /**
   * Send notification to agency owner when a local booking is inserted
   */
  async sendBookingNotification(payload: BookingEmailPayload): Promise<boolean> {
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "owner@outingobsession.com";
    const subject = `🚨 New Travel Enquiry: ${payload.packageTitle} from ${payload.name}`;
    
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e8ed; border-radius: 8px; background-color: #ffffff;">
        <div style="background-color: #1DA8D5; padding: 15px; border-radius: 6px 6px 0 0; text-align: center; color: #ffffff;">
          <h2 style="margin: 0; font-size: 22px;">Outing Obsession Tour & Travels</h2>
          <p style="margin: 4px 0 0 0; font-size: 14px;">Jammu & Kashmir and Ladakh Travel Experts</p>
        </div>
        <div style="padding: 20px; color: #1C2733;">
          <h3 style="color: #1DA8D5; margin-top: 0; border-bottom: 2px solid #F5F7F9; padding-bottom: 8px;">New Booking Enquiry Details</h3>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9; width: 35%;">Package:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.packageTitle}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Customer Name:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Phone Number:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;"><a href="tel:${payload.phone}" style="color: #1DA8D5; text-decoration: none;">${payload.phone}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Email Address:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;"><a href="mailto:${payload.email}" style="color: #1DA8D5; text-decoration: none;">${payload.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Travel Dates:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.dateFrom} to ${payload.dateTo}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Travelers:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.adults} Adults, ${payload.children} Children</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Budget Range:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.budgetRange}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f5f7f9;">Pickup Location:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f5f7f9;">${payload.pickupLocation}</td>
            </tr>
          </table>

          <div style="background-color: #F5F7F9; padding: 12px; border-radius: 4px; margin-bottom: 20px;">
            <p style="margin: 0 0 6px 0; font-weight: bold;">Special Notes / Custom Requirements:</p>
            <p style="margin: 0; font-style: italic; color: #555555;">${payload.notes || "None provided"}</p>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.APP_URL || "http://localhost:3000"}/admin" style="display: inline-block; background-color: #1DA8D5; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Open Admin Dashboard</a>
          </div>
        </div>
        <div style="background-color: #F5F7F9; padding: 10px; border-radius: 0 0 6px 6px; text-align: center; color: #777777; font-size: 11px;">
          Received on: ${new Date(payload.created_at).toLocaleString()}<br/>
          Reference ID: ${payload.bookingId}<br/>
          To configure real email sending, input your RESEND_API_KEY inside the Secrets/Variables.
        </div>
      </div>
    `;

    const resend = getResendClient();
    if (resend) {
      try {
        console.log(`Sending real Resend email to owner at ${adminEmail}...`);
        await resend.emails.send({
          from: "Outing Obsession <onboarding@resend.dev>", // Resend free tier sandbox domain
          to: adminEmail,
          subject: subject,
          html: htmlBody
        });
        console.log("Resend booking notification sent successfully.");
        return true;
      } catch (err) {
        console.error("Resend email dispatch failed:", err);
      }
    }

    // Console logging fallback when no API key is provided
    console.log("=========================================================");
    console.log("🔔 [SIMULATED NOTIFICATION EMAIL] - NO RESEND API KEY SET");
    console.log(`To: ${adminEmail}`);
    console.log(`Subject: ${subject}`);
    console.log("Details:");
    console.log(` - Booking ID: ${payload.bookingId}`);
    console.log(` - Customer: ${payload.name} (${payload.phone} | ${payload.email})`);
    console.log(` - Package: ${payload.packageTitle}`);
    console.log(` - Date Range: ${payload.dateFrom} to ${payload.dateTo}`);
    console.log(` - Travelers: ${payload.adults} Adults, ${payload.children} Children`);
    console.log(` - Budget: ${payload.budgetRange}`);
    console.log(` - Pickup: ${payload.pickupLocation}`);
    console.log(` - Notes: ${payload.notes}`);
    console.log("=========================================================");

    return true;
  },

  /**
   * Send password reset link to admin
   */
  async sendAdminPasswordReset(email: string, resetLink: string): Promise<boolean> {
    const subject = "🔐 Outing Obsession - Password Reset Request";
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e8ed; border-radius: 8px; background-color: #ffffff;">
        <div style="background-color: #1DA8D5; padding: 15px; border-radius: 6px 6px 0 0; text-align: center; color: #ffffff;">
          <h2 style="margin: 0; font-size: 22px;">Outing Obsession Tour & Travels</h2>
          <p style="margin: 4px 0 0 0; font-size: 14px;">Admin Access Recovery</p>
        </div>
        <div style="padding: 20px; color: #1C2733; text-align: center;">
          <h3 style="color: #1DA8D5; margin-top: 0; border-bottom: 2px solid #F5F7F9; padding-bottom: 8px;">Password Reset Request</h3>
          
          <p style="font-size: 15px; line-height: 1.5; text-align: left;">Hello Admin,</p>
          <p style="font-size: 15px; line-height: 1.5; text-align: left;">We received a request to reset the password for your administrator account at Outing Obsession Tour & Travels.</p>
          <p style="font-size: 15px; line-height: 1.5; text-align: left;">Click the button below to secure a new password. This link is valid for exactly 1 hour.</p>
          
          <div style="margin: 30px 0;">
            <a href="${resetLink}" style="display: inline-block; background-color: #1DA8D5; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Set New Password</a>
          </div>
          
          <p style="font-size: 12px; color: #777777; text-align: left;">If the button does not work, copy and paste the following URL into your browser address bar:</p>
          <p style="font-size: 12px; border: 1px dashed #cccccc; padding: 10px; background-color: #F5F7F9; word-break: break-all; text-align: left;">
            ${resetLink}
          </p>

          <p style="font-size: 13px; color: #777777; text-align: left; margin-top: 25px;">If you did not request this, you can safely ignore this email.</p>
        </div>
        <div style="background-color: #F5F7F9; padding: 10px; border-radius: 0 0 6px 6px; text-align: center; color: #777777; font-size: 11px;">
          Outing Obsession Travels Admin Terminal
        </div>
      </div>
    `;

    const resend = getResendClient();
    if (resend) {
      try {
        console.log(`Sending real password reset Resend email to ${email}...`);
        await resend.emails.send({
          from: "Outing Obsession <onboarding@resend.dev>",
          to: email,
          subject: subject,
          html: htmlBody
        });
        console.log("Resend password reset email sent successfully.");
        return true;
      } catch (err) {
        console.error("Resend email password dispatch failed:", err);
      }
    }

    // Fallback console log when no API key is provided
    console.log("=========================================================");
    console.log("🔐 [SIMULATED PASSWORD RESET EMAIL] - NO RESEND API KEY SET");
    console.log(`To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Reset Link: ${resetLink}`);
    console.log("=========================================================");

    return true;
  }
};
