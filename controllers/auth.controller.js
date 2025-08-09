const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const crypto = require("crypto");
const { sendVerificationEmail } = require("../utils/email");
const sendEmail = require("../utils/sendEmail");

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.register = async (req, res) => {
  try {
    // Hash the user's password for security
    const hashed = await bcrypt.hash(req.body.password, 10);

    // Create a verification token
    const token = jwt.sign({ email: req.body.email }, process.env.JWT_SECRET, {
      expiresIn: "1d", // Token expires in one day
    });

    // Create the new user in the database
    const user = await User.create({
      username: req.body.username,
      email: req.body.email,
      password: hashed,
      avatar: req.file?.path, // Handle optional avatar upload
      verificationToken: token,
      isVerified: false,
    });

    // Send the verification email to the user
    await sendVerificationEmail(user.email, token);

    res.status(201).json({
      message:
        "Registration successful! Please check your email to verify your account.",
    });
  } catch (err) {
    // Handle potential errors, like a duplicate email
    res
      .status(400)
      .json({ message: "Error registering user.", error: err.message });
  }
};

/**
 * @desc    Login an existing user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res) => {
  try {
    // Find the user by their email address
    const user = await User.findOne({ where: { email: req.body.email } });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Authentication failed. User not found." });
    }

    // Check if the user has verified their email address
    if (!user.isVerified) {
      return res
        .status(403)
        .json({ message: "Please verify your email before logging in." });
    }

    // Compare the provided password with the stored hashed password
    const match = await bcrypt.compare(req.body.password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ message: "Authentication failed. Wrong password." });
    }

    // If credentials are correct, create a JWT for the session
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role, // Include user role for authorization
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d", // Token is valid for 7 days
      }
    );

    res.status(200).json({
      message: "Login successful!",
      token,
    });
  } catch (err) {
    res
      .status(500)
      .json({
        message: "An error occurred during the login process.",
        error: err.message,
      });
  }
};

/**
 * @desc    Verify user's email with a token
 * @route   GET /api/auth/verify/:token
 * @access  Public
 */
exports.verifyEmail = async (req, res) => {
  try {
    // Verify the token from the URL parameter
    const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { email: decoded.email } });

    // Check if the user exists and hasn't been verified yet
    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid verification link. User not found." });
    }
    if (user.isVerified) {
      return res
        .status(400)
        .json({ message: "This account has already been verified." });
    }

    // Update user status to verified
    user.isVerified = true;
    user.verificationToken = null; // Clear the token
    await user.save();

    // Send a user-friendly success message
    res.send(
      "✅ Email verified successfully! You can now close this tab and log in."
    );
  } catch (err) {
    // Handle expired or invalid tokens
    res.status(400).json({ message: "Invalid or expired verification link." });
  }
};

/**
 * @desc    Initiate the password reset process
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ where: { email: req.body.email } });
    if (!user) {
      // We send a generic message to prevent user enumeration
      return res
        .status(200)
        .json({
          message:
            "If a user with that email exists, a password reset link has been sent.",
        });
    }

    // Generate a secure random token
    const token = crypto.randomBytes(32).toString("hex");

    // Set the reset token and its expiry on the user object
    user.resetToken = token;
    user.resetTokenExpiry = Date.now() + 1000 * 60 * 15; // Token expires in 15 minutes
    await user.save();

    // Construct the password reset link
    const resetLink = `http://localhost:5000/api/auth/reset-password/${token}`;

    // --- Start of Modern HTML Email Template ---
    const emailHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; color: #333;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f7f6;">
            <tr>
                <td align="center">
                    <table width="600" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                        <!-- Header -->
                        <tr>
                            <td align="center" style="padding: 40px 0 30px 0; border-bottom: 1px solid #eeeeee; background-color: #2c3e50; border-radius: 8px 8px 0 0;">
                                <h1 style="color: #ffffff; font-size: 28px; margin: 0;">Bloggini</h1>
                            </td>
                        </tr>
                        <!-- Body -->
                        <tr>
                            <td style="padding: 40px 30px;">
                                <h2 style="font-size: 24px; font-weight: 500; margin: 0 0 20px 0;">Password Reset Request</h2>
                                <p style="margin: 0 0 25px 0; font-size: 16px; line-height: 1.5;">Hi ${user.username || "there"},</p>
                                <p style="margin: 0 0 25px 0; font-size: 16px; line-height: 1.5;">We received a request to reset the password for your Bloggini account. Click the button below to set a new password.</p>
                                <table border="0" cellspacing="0" cellpadding="0" width="100%">
                                    <tr>
                                        <td align="center">
                                            <!-- The CTA Button -->
                                            <a href="${resetLink}" target="_blank" style="display: inline-block; padding: 15px 35px; font-size: 16px; font-weight: bold; color: #ffffff; background-color: #007bff; text-decoration: none; border-radius: 5px;">Reset Your Password</a>
                                        </td>
                                    </tr>
                                </table>
                                <p style="margin: 25px 0 0 0; font-size: 14px; line-height: 1.5; color: #888;">This password reset link will expire in 15 minutes.</p>
                                <p style="margin: 10px 0 0 0; font-size: 14px; line-height: 1.5; color: #888;">If you did not request a password reset, you can safely ignore this email. Only a person with access to your email can reset your account password.</p>
                            </td>
                        </tr>
                        <!-- Footer -->
                        <tr>
                            <td style="padding: 20px 30px; background-color: #fafafa; border-top: 1px solid #eeeeee; text-align: center; color: #999999; font-size: 12px; border-radius: 0 0 8px 8px;">
                                <p style="margin: 0;">&copy; ${new Date().getFullYear()} Bloggini. All rights reserved.</p>
                                <p style="margin: 5px 0 0 0;">123 Blogging Lane, Content City, World</p>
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

    // Send the styled email
    await sendEmail({
      to: user.email,
      subject: "Your Bloggini Password Reset Link",
      html: emailHtml,
    });

    res
      .status(200)
      .json({
        message:
          "If a user with that email exists, a password reset link has been sent.",
      });
  } catch (err) {
    res.status(500).json({ message: "An error occurred.", error: err.message });
  }
};

/**
 * @desc    Reset password using the token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Find the user by the reset token and check if it's expired
    const user = await User.findOne({
      where: {
        resetToken: token,
        // resetTokenExpiry: { [Op.gt]: Date.now() } // Requires importing Op from sequelize
      },
    });

    // A more compatible way to check expiry without importing Op
    if (!user || user.resetTokenExpiry < Date.now()) {
      return res
        .status(400)
        .json({ message: "Token is invalid or has expired." });
    }

    // Hash the new password
    user.password = await bcrypt.hash(newPassword, 10);

    // Invalidate the token
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.status(200).json({ message: "Password has been reset successfully." });
  } catch (err) {
    res
      .status(500)
      .json({
        message: "An error occurred while resetting the password.",
        error: err.message,
      });
  }
};
