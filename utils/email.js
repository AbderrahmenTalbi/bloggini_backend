const nodemailer = require("nodemailer");

/**
 * @desc    Sends a styled email for account verification.
 * @param   {string} email - The recipient's email address.
 * @param   {string} token - The unique verification token.
 */
const sendVerificationEmail = async (email, token) => {

  const verifyUrl = `${process.env.VERIFICATION_URL || "http://localhost:5000/api/auth/verify"}/${token}`;

  const emailHtml = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; color: #333;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f7f6;">
          <tr>
              <td align="center">
                  <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                      <!-- Header -->
                      <tr>
                          <td align="center" style="padding: 40px 0 30px 0; border-bottom: 1px solid #eeeeee; background-color: #2c3e50; border-radius: 8px 8px 0 0;">
                              <h1 style="color: #ffffff; font-size: 28px; margin: 0;">Welcome to Bloggini!</h1>
                          </td>
                      </tr>
                      <!-- Body -->
                      <tr>
                          <td style="padding: 40px 30px;">
                              <h2 style="font-size: 24px; font-weight: 500; margin: 0 0 20px 0;">Just One More Step...</h2>
                              <p style="margin: 0 0 25px 0; font-size: 16px; line-height: 1.5;">Thank you for registering. Please verify your email address by clicking the button below.</p>
                              <table border="0" cellspacing="0" cellpadding="0" width="100%">
                                  <tr>
                                      <td align="center">
                                          <!-- The CTA Button -->
                                          <a href="${verifyUrl}" target="_blank" style="display: inline-block; padding: 15px 35px; font-size: 16px; font-weight: bold; color: #ffffff; background-color: #28a745; text-decoration: none; border-radius: 5px;">Verify My Email</a>
                                      </td>
                                  </tr>
                              </table>
                              <p style="margin: 25px 0 0 0; font-size: 14px; line-height: 1.5; color: #888;">This verification link will expire in 24 hours.</p>
                              <p style="margin: 10px 0 0 0; font-size: 14px; line-height: 1.5; color: #888;">If you did not sign up for a Bloggini account, you can safely ignore this email.</p>
                          </td>
                      </tr>
                      <!-- Footer -->
                      <tr>
                          <td style="padding: 20px 30px; background-color: #fafafa; border-top: 1px solid #eeeeee; text-align: center; color: #999999; font-size: 12px; border-radius: 0 0 8px 8px;">
                              <p style="margin: 0;">&copy; ${new Date().getFullYear()} Bloggini. All rights reserved.</p>
                          </td>
                      </tr>
                  </table>
              </td>
          </tr>
      </table>
  </body>
  </html>
  `;
  // --- End of Modern HTML Email Template ---

  try {
    // Configure the email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail", // Or your preferred email service
      auth: {
        user: process.env.EMAIL_USER, // Your email address from .env
        pass: process.env.EMAIL_PASS, // Your email password or app password from .env
      },
    });

    // Define email options
    const mailOptions = {
      from: `"Bloggini" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your Email for Bloggini",
      html: emailHtml,
    };

    // Send the email
    await transporter.sendMail(mailOptions);

    console.log("✅ Verification email sent successfully to", email);
  } catch (error) {
    console.error("❌ Failed to send verification email.");
    console.error("🛑 Error:", error.message || error);
    throw new Error("Failed to send verification email.");
  }
};

module.exports = { sendVerificationEmail };
