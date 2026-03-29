const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
// Generic Email Sender
const sendEmail = async (to, subject, text, html) => {
  try {
    if (!to) throw new Error("Recipient email is required");
    if (!subject) throw new Error("Email subject is required");

    const info = await transporter.sendMail({
      from: `"Backend Ledger" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("[EMAIL_SENT]", {
      messageId: info.messageId,
      to,
      subject,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("[EMAIL_ERROR]", {
      message: error.message,
      stack: error.stack,
      to,
    });

    throw new Error("Failed to send email");
  }
};
// Registration Email Sender
async function sendRegistrationEmail(userEmail, name) {
  try {
    if (!userEmail || !name) {
      throw new Error("userEmail and name are required");
    }

    const subject = "Welcome to Backend Ledger | You're all set 🚀";

    const text = `Hello ${name},

Welcome to Backend Ledger!

Your account has been successfully created. We're excited to have you onboard.

If you did not create this account, please contact our support team immediately.

Best regards,  
Backend Ledger Team  
support@backendledger.com`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Welcome to Backend Ledger</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, sans-serif;">
      
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
          <td align="center">
            
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background:#0f172a; color:#ffffff; padding:20px; text-align:center;">
                  <h1 style="margin:0; font-size:22px;">Backend Ledger</h1>
                  <p style="margin:5px 0 0; font-size:12px; opacity:0.8;">Secure • Reliable • Scalable</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:30px;">
                  <h2 style="margin-top:0; color:#111827;">Welcome, ${name}! 👋</h2>
                  
                  <p style="color:#4b5563; line-height:1.6;">
                    Your account has been successfully created. We're excited to have you onboard and ready to go.
                  </p>

                  <p style="color:#4b5563; line-height:1.6;">
                    You can now start using Backend Ledger to manage your workflows efficiently and securely.
                  </p>

                  <!-- CTA Button -->
                  <div style="text-align:center; margin:30px 0;">
                    <a href="https://yourapp.com/login" 
                       style="background:#2563eb; color:#ffffff; padding:12px 20px; 
                              text-decoration:none; border-radius:6px; font-weight:bold;">
                      Get Started
                    </a>
                  </div>

                  <p style="color:#9ca3af; font-size:12px;">
                    If you did not create this account, please contact our support team immediately.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb; padding:20px; text-align:center; font-size:12px; color:#6b7280;">
                  <p style="margin:0;">© ${new Date().getFullYear()} Backend Ledger</p>
                  <p style="margin:5px 0;">All rights reserved.</p>
                  <p style="margin:5px 0;">support@backendledger.com</p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
    `;

    return await sendEmail(userEmail, subject, text, html);
  } catch (error) {
    console.error("[REGISTRATION_EMAIL_ERROR]", {
      message: error.message,
      email: userEmail,
    });

    throw error;
  }
}
async function sendLoginAlertEmail(userEmail, name, meta = {}) {
  try {
    if (!userEmail || !name) {
      throw new Error("userEmail and name are required");
    }

    const { ip = "Unknown", device = "Unknown Device", location = "Unknown Location" } = meta;

    const subject = "New Login Detected on Your Backend Ledger Account";

    const text = `Hello ${name},

We detected a new login to your Backend Ledger account.

Details:
- Device: ${device}
- Location: ${location}
- IP Address: ${ip}

If this was you, you can safely ignore this email.

If you did not log in, please secure your account immediately.

Best regards,  
Backend Ledger Security Team  
support@backendledger.com`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Login Alert</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, sans-serif;">
      
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
          <td align="center">
            
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background:#0f172a; color:#ffffff; padding:20px; text-align:center;">
                  <h1 style="margin:0; font-size:22px;">Backend Ledger</h1>
                  <p style="margin:5px 0 0; font-size:12px; opacity:0.8;">Account Security Notification</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:30px;">
                  <h2 style="margin-top:0; color:#111827;">New Login Detected 🔐</h2>
                  
                  <p style="color:#4b5563; line-height:1.6;">
                    Hello <strong>${name}</strong>, we noticed a new login to your account.
                  </p>

                  <!-- Info Box -->
                  <div style="background:#f9fafb; padding:15px; border-radius:6px; margin:20px 0;">
                    <p style="margin:5px 0;"><strong>Device:</strong> ${device}</p>
                    <p style="margin:5px 0;"><strong>Location:</strong> ${location}</p>
                    <p style="margin:5px 0;"><strong>IP Address:</strong> ${ip}</p>
                  </div>

                  <p style="color:#4b5563;">
                    If this was you, no further action is needed.
                  </p>

                  <p style="color:#ef4444; font-weight:bold;">
                    If this wasn't you, we strongly recommend resetting your password immediately.
                  </p>

                  <!-- CTA -->
                  <div style="text-align:center; margin:30px 0;">
                    <a href="https://yourapp.com/reset-password" 
                       style="background:#dc2626; color:#ffffff; padding:12px 20px; 
                              text-decoration:none; border-radius:6px; font-weight:bold;">
                      Secure My Account
                    </a>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb; padding:20px; text-align:center; font-size:12px; color:#6b7280;">
                  <p style="margin:0;">© ${new Date().getFullYear()} Backend Ledger</p>
                  <p style="margin:5px 0;">Security Team</p>
                  <p style="margin:5px 0;">support@backendledger.com</p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
    `;

    return await sendEmail(userEmail, subject, text, html);
  } catch (error) {
    console.error("[LOGIN_ALERT_EMAIL_ERROR]", {
      message: error.message,
      email: userEmail,
    });

    throw error;
  }
}

async function sendTransactionEmail(
  userEmail,
  name,
  amount,
  toAccount,
  meta = {}
) {
  try {
    if (!userEmail || !name || !amount || !toAccount) {
      throw new Error("userEmail, name, amount, and toAccount are required");
    }

    const {
      transactionId = "N/A",
      date = new Date().toLocaleString(),
      status = "Successful",
    } = meta;

    const subject = "Transaction Confirmation - Backend Ledger 💸";

    const text = `Hello ${name},

Your transaction has been processed successfully.

Details:
- Amount: ₹${amount}
- To Account: ${toAccount}
- Transaction ID: ${transactionId}
- Date: ${date}
- Status: ${status}

If you did not authorize this transaction, please contact support immediately.

Best regards,  
Backend Ledger Team  
support@backendledger.com`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Transaction Confirmation</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, sans-serif;">
      
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
          <td align="center">
            
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background:#0f172a; color:#ffffff; padding:20px; text-align:center;">
                  <h1 style="margin:0; font-size:22px;">Backend Ledger</h1>
                  <p style="margin:5px 0 0; font-size:12px; opacity:0.8;">Transaction Notification</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:30px;">
                  <h2 style="margin-top:0; color:#111827;">Payment Successful ✅</h2>
                  
                  <p style="color:#4b5563; line-height:1.6;">
                    Hello <strong>${name}</strong>, your transaction was completed successfully.
                  </p>

                  <!-- Info Box -->
                  <div style="background:#f9fafb; padding:15px; border-radius:6px; margin:20px 0;">
                    <p style="margin:5px 0;"><strong>Amount:</strong> ₹${amount}</p>
                    <p style="margin:5px 0;"><strong>To:</strong> ${toAccount}</p>
                    <p style="margin:5px 0;"><strong>Transaction ID:</strong> ${transactionId}</p>
                    <p style="margin:5px 0;"><strong>Date:</strong> ${date}</p>
                    <p style="margin:5px 0;"><strong>Status:</strong> 
                      <span style="color:${
                        status === "Successful" ? "#16a34a" : "#dc2626"
                      }; font-weight:bold;">
                        ${status}
                      </span>
                    </p>
                  </div>

                  <p style="color:#4b5563;">
                    If this was you, no further action is needed.
                  </p>

                  <p style="color:#ef4444; font-weight:bold;">
                    If you did not make this transaction, contact support immediately.
                  </p>

                  <!-- CTA -->
                  <div style="text-align:center; margin:30px 0;">
                    <a href="https://yourapp.com/transactions" 
                       style="background:#0f172a; color:#ffffff; padding:12px 20px; 
                              text-decoration:none; border-radius:6px; font-weight:bold;">
                      View Transaction
                    </a>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb; padding:20px; text-align:center; font-size:12px; color:#6b7280;">
                  <p style="margin:0;">© ${new Date().getFullYear()} Backend Ledger</p>
                  <p style="margin:5px 0;">Finance & Security Team</p>
                  <p style="margin:5px 0;">support@backendledger.com</p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
    `;

    return await sendEmail(userEmail, subject, text, html);
  } catch (error) {
    console.error("[TRANSACTION_EMAIL_ERROR]", {
      message: error.message,
      email: userEmail,
    });

    throw error;
  }
}
async function sendTransactionFailureEmail(
  userEmail,
  name,
  amount,
  toAccount,
  meta = {}
) {
  try {
    if (!userEmail || !name || !amount || !toAccount) {
      throw new Error("userEmail, name, amount, and toAccount are required");
    }

    const {
      transactionId = "N/A",
      date = new Date().toLocaleString(),
      reason = "Unknown error",
      status = "Failed",
    } = meta;

    const subject = "Transaction Failed - Immediate Attention Required ⚠️";

    const text = `Hello ${name},

Unfortunately, your recent transaction could not be completed.

Details:
- Amount: ₹${amount}
- To Account: ${toAccount}
- Transaction ID: ${transactionId}
- Date: ${date}
- Status: ${status}
- Reason: ${reason}

No money has been deducted if the transaction failed.

You may retry the payment or contact support if the issue persists.

Best regards,  
Backend Ledger Support Team  
support@backendledger.com`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Transaction Failed</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f4f6f8; font-family: Arial, sans-serif;">
      
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f8; padding:20px 0;">
        <tr>
          <td align="center">
            
            <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background:#0f172a; color:#ffffff; padding:20px; text-align:center;">
                  <h1 style="margin:0; font-size:22px;">Backend Ledger</h1>
                  <p style="margin:5px 0 0; font-size:12px; opacity:0.8;">Transaction Alert</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:30px;">
                  <h2 style="margin-top:0; color:#dc2626;">Transaction Failed ❌</h2>
                  
                  <p style="color:#4b5563; line-height:1.6;">
                    Hello <strong>${name}</strong>, we were unable to process your transaction.
                  </p>

                  <!-- Info Box -->
                  <div style="background:#fef2f2; padding:15px; border-radius:6px; margin:20px 0;">
                    <p style="margin:5px 0;"><strong>Amount:</strong> ₹${amount}</p>
                    <p style="margin:5px 0;"><strong>To:</strong> ${toAccount}</p>
                    <p style="margin:5px 0;"><strong>Transaction ID:</strong> ${transactionId}</p>
                    <p style="margin:5px 0;"><strong>Date:</strong> ${date}</p>
                    <p style="margin:5px 0;"><strong>Status:</strong> 
                      <span style="color:#dc2626; font-weight:bold;">${status}</span>
                    </p>
                    <p style="margin:5px 0;"><strong>Reason:</strong> ${reason}</p>
                  </div>

                  <p style="color:#4b5563;">
                    Don’t worry — if the transaction failed, no money has been deducted.
                  </p>

                  <p style="color:#111827; font-weight:500;">
                    You can try again or use a different payment method.
                  </p>

                  <!-- CTA -->
                  <div style="text-align:center; margin:30px 0;">
                    <a href="https://yourapp.com/retry-payment" 
                       style="background:#dc2626; color:#ffffff; padding:12px 20px; 
                              text-decoration:none; border-radius:6px; font-weight:bold;">
                      Retry Payment
                    </a>
                  </div>

                  <p style="color:#6b7280; font-size:12px; text-align:center;">
                    If the issue continues, please contact our support team.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f9fafb; padding:20px; text-align:center; font-size:12px; color:#6b7280;">
                  <p style="margin:0;">© ${new Date().getFullYear()} Backend Ledger</p>
                  <p style="margin:5px 0;">Support & Security Team</p>
                  <p style="margin:5px 0;">support@backendledger.com</p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
    `;

    return await sendEmail(userEmail, subject, text, html);
  } catch (error) {
    console.error("[TRANSACTION_FAILURE_EMAIL_ERROR]", {
      message: error.message,
      email: userEmail,
    });

    throw error;
  }
}
module.exports = {
    sendRegistrationEmail,
    sendLoginAlertEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail,
};