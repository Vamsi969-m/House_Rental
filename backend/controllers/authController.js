const House_Rental_User = require("../models/User");
const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
const generateToken = require("../utils/generateToken");

const getGoogleClient = () => {
  const clientId =
    process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return { client: null, clientId: "" };
  }

  return {
    client: new OAuth2Client(clientId),
    clientId,
  };
};

const serializeUser = (user) => ({
  id: user._id,
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  profilePhoto: user.profilePhoto || "",
  isVerified: Boolean(user.isVerified),
  authProvider: user.authProvider || "local",
  favorites: (user.favorites || []).map((fav) => fav.toString()),
});

// Register User
const registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      role,
    } = req.body || {};

    // Check required fields
    if (
      [fullName, email, password, phone].some(
        (value) => typeof value !== "string" || !value.trim()
      )
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    // Validate role
    const selectedRole = role || "user";

    if (!["user", "owner"].includes(selectedRole)) {
      return res.status(400).json({
        message: "Invalid account role",
      });
    }

    // Check existing user
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await House_Rental_User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await House_Rental_User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone.trim(),
      role: selectedRole,
      authProvider: "local",
    });

    // Generate JWT
    const token = generateToken(user._id);

    return res.status(201).json({
      message: "Registration successful",
      user: serializeUser(user),
      token,
    });
  } catch (error) {
    console.error("Registration Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    return res.status(500).json({
      message: "Server error during registration",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Check required fields
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find user by email
    const user = await House_Rental_User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        message:
          "This account was created with Google. Please continue with Google Sign-In.",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Login successful",
      user: serializeUser(user),
      token,
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      message: "Server error during login",
    });
  }
};

const googleAuth = async (req, res) => {
  try {
    const { credential, role } = req.body || {};

    if (typeof credential !== "string" || !credential.trim()) {
      return res.status(400).json({
        message: "Google credential token is required",
      });
    }

    const { client, clientId } = getGoogleClient();

    if (!client || !clientId) {
      return res.status(503).json({
        message:
          "Google login is not configured on the server yet. Add GOOGLE_CLIENT_ID to backend/.env.",
      });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      return res.status(401).json({
        message: "Unable to verify Google account details",
      });
    }

    const normalizedEmail = payload.email.toLowerCase().trim();
    const googleId = payload.sub;
    const fullName = payload.name?.trim() || normalizedEmail.split("@")[0];
    const picture = payload.picture || "";

    let user = await House_Rental_User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    });

    let isNewUser = false;

    if (!user) {
      const selectedRole = role || "user";
      if (!["user", "owner"].includes(selectedRole)) {
        return res.status(400).json({
          message: "Invalid account role",
        });
      }

      user = await House_Rental_User.create({
        fullName,
        email: normalizedEmail,
        googleId,
        profilePhoto: picture,
        isVerified: Boolean(payload.email_verified),
        authProvider: "google",
        role: selectedRole,
        phone: "",
      });
      isNewUser = true;
    } else {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.profilePhoto && picture) {
        user.profilePhoto = picture;
        dirty = true;
      }
      if (!user.isVerified && payload.email_verified) {
        user.isVerified = true;
        dirty = true;
      }
      if (dirty) {
        await user.save();
      }
    }

    const token = generateToken(user._id);

    return res.status(isNewUser ? 201 : 200).json({
      message: isNewUser
        ? "Google account registered successfully"
        : "Google login successful",
      user: serializeUser(user),
      token,
      isNewUser,
    });
  } catch (error) {
    console.error("Google Auth Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired Google sign-in token",
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await House_Rental_User.findById(req.user._id).select(
      "-password"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Profile Error:", error.message);

    return res.status(500).json({
      message: "Server error while retrieving profile",
    });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await House_Rental_User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { fullName, phone } = req.body || {};

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          message: "Full name cannot be empty",
        });
      }

      user.fullName = fullName.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || !phone.trim()) {
        return res.status(400).json({
          message: "Phone number cannot be empty",
        });
      }

      user.phone = phone.trim();
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Update Profile Error:", error.message);

    return res.status(500).json({
      message: "Server error while updating profile",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleAuth,
  getUserProfile,
  updateUserProfile,
};
