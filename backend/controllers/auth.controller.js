const User = require('../models/User');
const Session = require('../models/Session');
const Message = require('../models/Message');
const AuditLog = require('../models/AuditLog');
const AccessRequest = require('../models/AccessRequest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

const addLog = async (user, action, status, details, ipAddress = '::1', device = 'Server', browser = 'API') => {
  try {
    await AuditLog.create({
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user,
      action,
      ipAddress,
      status,
      details,
      device,
      browser
    });
  } catch (error) {
    console.error('Logging failed', error);
  }
};
// ---- Mobile App: Citizen Registration ----
exports.register = async (req, res) => {
  const { fullName, email, phoneNumber, password, cnic, registrationType, department } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ status: 'error', message: 'Full name, email, and password are required' });
  }

  try {
    // Check if email already exists
    let existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser && registrationType !== 'PERSONNEL') {
      if (existingUser.role !== 'PENDING') {
        return res.status(400).json({ status: 'error', message: 'Email already registered and verified.' });
      }
      // If role IS pending, we will overwrite their data
    } else if (existingUser && registrationType === 'PERSONNEL') {
      if (existingUser.role !== 'PENDING') {
        return res.status(400).json({ status: 'error', message: 'Email already registered to an active account.' });
      }
      // Since it's a PENDING citizen, we'll delete the citizen record so they can become personnel
      await User.deleteOne({ _id: existingUser._id });
    }

    // Check if there is already a pending personnel request
    if (registrationType === 'PERSONNEL') {
        const existingReq = await AccessRequest.findOne({ email: email.toLowerCase(), status: 'PENDING' });
        if (existingReq) {
            return res.status(400).json({ status: 'error', message: 'An application is already pending for this email.' });
        }
    }

    // Check if CNIC already exists
    if (cnic) {
      const cnicUser = await User.findOne({ cnic });
      if (cnicUser) {
        // If it's a different user account holding this CNIC
        if (!existingUser || cnicUser._id.toString() !== existingUser._id.toString()) {
          if (cnicUser.role !== 'PENDING') {
            return res.status(400).json({
              status: 'error',
              message: 'This CNIC is already registered to an active account.'
            });
          } else {
            // The CNIC is held by a PENDING account (e.g., user typed the wrong email previously).
            // We delete that old pending account to free up the CNIC for this new registration.
            await User.deleteOne({ _id: cnicUser._id });
          }
        }
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate unique citizen ID
    const citizenId = `CIT-${Date.now().toString().slice(-6)}`;

    // Generate verification OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationOtp = crypto.createHash('sha256').update(otp).digest('hex');
    const verificationOtpExpire = Date.now() + 5 * 60 * 1000; // 5 minutes

    if (registrationType === 'PERSONNEL') {
      const prefixMap = {
        'POLICE': 'POL',
        'AMBULANCE': 'AMB',
        'FIRE': 'FIR',
        'RESCUE': 'RSC'
      };
      const deptPrefix = prefixMap[department] || 'REQ';
      const random3Digit = Math.floor(100 + Math.random() * 900);
      const reqId = `${deptPrefix}-${random3Digit}`;
      
      const newRequest = await AccessRequest.create({
        id: reqId,
        fullName,
        badgeId: reqId, // Temporary badge ID until approved
        email: email.toLowerCase(),
        password: hashedPassword, // Store temporarily
        phoneNumber: phoneNumber || '',
        cnic: cnic || undefined,
        department: department || 'POLICE',
        reason: 'Registered via Mobile App',
        status: 'PENDING',
        timestamp: new Date().toISOString()
      });
      
      await addLog(fullName, 'Personnel Application', 'SUCCESS', `New personnel application submitted (Ref: ${reqId})`);

      return res.status(201).json({
        status: 'success',
        message: 'Application submitted successfully. Waiting for Admin Approval.',
        data: {
          id: reqId,
          fullName,
          department: newRequest.department,
          role: 'PENDING_PERSONNEL',
        }
      });
    }

    let targetUser;

    if (existingUser) {
      // Overwrite the pending user
      existingUser.fullName = fullName;
      existingUser.phoneNumber = phoneNumber || '';
      existingUser.password = hashedPassword;
      existingUser.cnic = cnic || undefined;
      existingUser.verificationOtp = verificationOtp;
      existingUser.verificationOtpExpire = verificationOtpExpire;
      await existingUser.save();
      targetUser = existingUser;
    } else {
      // Create new pending user
      targetUser = await User.create({
        id: citizenId,
        fullName,
        badgeId: citizenId, // Use citizen ID as badge for compatibility
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'PENDING',
        department: 'DISPATCH', // Default department for citizens
        phoneNumber: phoneNumber || '',
        cnic: cnic || undefined,
        status: 'On-Duty',
        verificationOtp,
        verificationOtpExpire
      });
    }

    // Generate auth token
    const token = generateToken(targetUser._id);

    // Log registration event
    await addLog(targetUser.fullName, 'Registration', 'SUCCESS', 'New citizen registered/updated via mobile app');

    // Respond with user data and token (include OTP for debugging)
    res.status(201).json({
      status: 'success',
      data: {
        id: targetUser.id,
        fullName: targetUser.fullName,
        email: targetUser.email,
        role: targetUser.role,
        phoneNumber: targetUser.phoneNumber,
        isEmailVerified: targetUser.isEmailVerified,
        isPhoneVerified: targetUser.isPhoneVerified,
        // Debug OTP (remove in production)
        otp: otp,
      },
      token,
    });

  } catch (error) {
    if (error.code === 11000) {
      // Handle MongoDB duplicate key errors generically
      const duplicateField = Object.keys(error.keyPattern)[0];
      const friendlyName = duplicateField === 'cnic' ? 'CNIC' : duplicateField === 'badgeId' ? 'Responder ID' : duplicateField;
      return res.status(400).json({ status: 'error', message: `This ${friendlyName} is already registered.` });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.login = async (req, res) => {
  const { adminId, password } = req.body;
  if (!adminId || !password) return res.status(400).json({ status: 'error', message: 'Missing credentials' });

  try {
    // Capture IP address from request (handle proxy/forwarded IPs)
    const ipAddress = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
      req.headers['x-real-ip'] ||
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      req.ip ||
      '::1';

    // Extract user agent for device/browser info
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const device = /mobile/i.test(userAgent) ? 'Mobile Device' : 'Desktop Station';
    const browser = userAgent.split('/')[0] || 'Web Client';

    const normalizedId = adminId.trim().toLowerCase();

    // Search by ID, BadgeID, Email, or CNIC
    const user = await User.findOne({
      $or: [
        { id: { $regex: new RegExp(`^${normalizedId}$`, 'i') } },
        { badgeId: { $regex: new RegExp(`^${normalizedId}$`, 'i') } },
        { email: { $regex: new RegExp(`^${normalizedId}$`, 'i') } },
        { cnic: { $regex: new RegExp(`^${normalizedId}$`, 'i') } }
      ]
    });

    if (!user) {
      // Check if they are a pending personnel in AccessRequest
      const pendingRequest = await AccessRequest.findOne({
        $or: [
          { id: { $regex: new RegExp(`^${normalizedId}$`, 'i') } },
          { email: { $regex: new RegExp(`^${normalizedId}$`, 'i') } }
        ],
        status: 'PENDING'
      });

      if (pendingRequest) {
        return res.status(403).json({ 
          status: 'error', 
          message: 'Your application is still pending approval.',
          pendingRequest: true,
          referenceNumber: pendingRequest.id
        });
      }

      return res.status(404).json({ status: 'error', message: 'User does not exist' });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    if (user.status === 'Suspended') {
      await addLog(user.fullName, 'Login Blocked', 'ERROR', 'Suspended user attempted access', ipAddress, device, browser);
      return res.status(403).json({ status: 'error', message: 'your access is suspended by the admin contact admin wait until your access is resumed', suspended: true });
    }

    await addLog(user.fullName, 'Login', 'SUCCESS', 'User logged in successfully', ipAddress, device, browser);

    // Generate token
    const token = generateToken(user._id);

    /**
     * Create session for online status tracking
     */
    try {
      await Session.create({
        userId: user.id,
        token,
        ipAddress,
        userAgent,
        lastActivity: new Date()
      });
    } catch (sessionError) {
      console.error('Session creation error:', sessionError);
      // Continue even if session creation fails
    }

    res.json({
      status: 'success',
      data: {
        id: user.id,
        fullName: user.fullName,
        badgeId: user.badgeId,
        email: user.email,
        cnic: user.cnic,
        role: user.role,
        department: user.department,
        designation: user.designation,
        avatar: user.avatar,
        status: user.status,
        mustResetPassword: user.mustResetPassword,
        phoneNumber: user.phoneNumber,
        shiftSchedule: user.shiftSchedule,
        twoFactorEnabled: user.twoFactorEnabled,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
      },
      // CRITICAL FIX: Use user._id (MongoDB ObjectId) for the token
      token
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.logout = async (req, res) => {
  try {
    // Delete session on logout
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      await Session.deleteOne({ token });
    }
    res.json({ status: 'success' });
  } catch (error) {
    console.error('Logout error:', error);
    res.json({ status: 'success' }); // Still return success even if session deletion fails
  }
};

exports.getProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ status: 'error', message: 'Unauthorized' });

    // CRITICAL FIX: Use req.user._id to find the user
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ status: 'error', message: 'Account Suspended', suspended: true });
    }

    res.json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  const { userId, data } = req.body;
  try {
    const user = await User.findOne({ $or: [{ id: userId }, { _id: userId.length === 24 ? userId : null }] });
    if (user) {
      const { avatar, email, ...profileData } = data;

      if (!profileData.emergencyContacts && data.hasOwnProperty('emergencyContacts')) {
        profileData.emergencyContacts = [];
      }

      Object.assign(user, profileData);
      await user.save();

      // If the mobile app is updating its availability status, sync it with the Fleet Unit collection
      if (profileData.status) {
        const Unit = require('../models/Unit');
        let unitStatus = 'Available';
        if (profileData.status === 'Busy (Active)' || profileData.status === 'Busy') {
          unitStatus = 'Busy (Active)';
        } else if (profileData.status === 'Out of Service') {
          unitStatus = 'Out of Service';
        }
        
        await Unit.updateOne(
          { id: user.id }, 
          { $set: { status: unitStatus } }
        );

        // Broadcast to clients so Dashboard can potentially update live
        const socketService = require('../utils/socket');
        try {
          socketService.getIO().emit('unitStatusChanged', { id: user.id, status: unitStatus });
        } catch(e) {}
      }

      // If user is being suspended by admin, we must kill their sessions and emit a live logout event
      if (profileData.status === 'Suspended') {
        const Session = require('../models/Session');
        await Session.deleteMany({ userId: user.id });

        const socketService = require('../utils/socket');
        try {
          socketService.getIO().emit('userSuspended', { id: user.id });
        } catch(e) {}
      }

      const safeUser = user.toObject();
      delete safeUser.password;

      res.json({ status: 'success', data: safeUser });
    } else {
      res.status(404).json({ status: 'error', message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateEmergencyContacts = async (req, res) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts)) {
      return res.status(400).json({ status: 'error', message: 'Contacts must be an array' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    user.emergencyContacts = contacts;
    await user.save();

    res.json({ status: 'success', data: user.emergencyContacts });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    // CRITICAL FIX: Use req.user._id (from middleware) to find the user
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ status: 'error', message: 'Incorrect current password' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ status: 'error', message: 'New password must be at least 8 characters' });
    }

    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) {
      return res.status(400).json({ status: 'error', message: 'New password cannot match old password' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    await addLog(user.fullName, 'Password Changed', 'SUCCESS', 'User updated credentials manually');

    res.json({ status: 'success', message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.initiateReset = async (req, res) => {
  const { adminId } = req.body;
  try {
    if (!adminId) return res.status(400).json({ status: 'error', message: 'Please provide user ID or Email' });

    const user = await User.findOne({
      $or: [{ id: adminId }, { email: adminId }, { badgeId: adminId }]
    });

    if (!user) {
      return res.status(404).json({ status: 'error', message: 'ID does not exist. Please enter a correct ID.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordToken = crypto.createHash('sha256').update(otp).digest('hex');
    user.resetPasswordExpire = Date.now() + 2 * 60 * 1000;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: 'Sahulat 911 - Secure OTP',
        message: `Your OTP is: ${otp}. It expires in 2 minutes.`
      });
      // FIXED: Return the email in the data object
      res.json({
        status: 'success',
        message: 'OTP dispatched to registered email.',
        data: { email: user.email, otp: otp }
      });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(500).json({ status: 'error', message: 'Email could not be sent' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'System relay failure.' });
  }
};

exports.verifyOtp = async (req, res) => {
  const { adminId, code } = req.body;
  try {
    if (!adminId || !code) return res.status(400).json({ status: 'error', message: 'Missing parameters' });

    const resetPasswordToken = crypto.createHash('sha256').update(code).digest('hex');
    const user = await User.findOne({
      $or: [{ id: adminId }, { email: adminId }, { badgeId: adminId }],
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ status: 'error', message: 'Invalid or expired OTP.' });
    res.json({ status: 'success', message: 'Identity authorized.' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Verification error.' });
  }
};

exports.resetPassword = async (req, res) => {
  const { adminId, code, newPassword, confirmPassword, forcedUserId } = req.body;
  try {
    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ status: 'error', message: 'Passwords do not match.' });
    }
    const specialCharRegex = /[!@#$%^&*]/;
    if (newPassword.length < 8 || !specialCharRegex.test(newPassword)) {
      return res.status(400).json({ status: 'error', message: 'Password must be 8+ characters and contain a special character.' });
    }

    let user;
    if (forcedUserId) {
      user = await User.findOne({ id: forcedUserId });
      if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });
      if (!user.mustResetPassword) return res.status(400).json({ status: 'error', message: 'Password reset not required' });
    } else {
      if (!adminId || !code) return res.status(400).json({ status: 'error', message: 'Missing credentials.' });
      const resetPasswordToken = crypto.createHash('sha256').update(code).digest('hex');
      user = await User.findOne({
        $or: [{ id: adminId }, { email: adminId }, { badgeId: adminId }],
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() }
      });
      if (!user) return res.status(400).json({ status: 'error', message: 'Invalid session or OTP.' });
    }

    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) return res.status(400).json({ status: 'error', message: 'New password cannot match old password.' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    if (forcedUserId) {
      user.mustResetPassword = false;
      user.status = 'On-Duty';
      await addLog(user.fullName, 'Password Changed', 'SUCCESS', 'User updated credentials');
    } else {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      user.mustResetPassword = false;
    }
    await user.save();

    res.json({ status: 'success', message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const msg = await Message.create({ ...req.body, id: `MSG-${Date.now()}` });
    res.status(201).json({ status: 'success', data: msg });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
exports.verifySafetyPin = async (req, res) => {
  const { pin } = req.body;
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    if (!pin) {
      return res.status(400).json({ status: 'error', message: 'PIN is required' });
    }

    if (!user.safetyPin) {
      // In a real scenario, users would set this up in their profile.
      // For emergency use-cases where it wasn't set, default to a fallback validation or prompt setup.
      // Here we assume it will be set, but if not we fail closed for security.
      return res.status(400).json({ status: 'error', message: 'Safety PIN not configured for this account' });
    }

    const isMatch = await bcrypt.compare(pin, user.safetyPin);
    if (!isMatch) {
      return res.status(400).json({ status: 'error', message: 'Invalid Safety PIN' });
    }

    res.status(200).json({ status: 'success', message: 'PIN verified successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Server error during verification' });
  }
};

exports.resetSafetyPin = async (req, res) => {
  const { password, newPin } = req.body;
  try {
    if (!password || !newPin) {
      return res.status(400).json({ status: 'error', message: 'Password and new PIN are required' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    // Verify current account password to ensure security
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ status: 'error', message: 'Invalid account password. Cannot reset PIN.' });
    }

    // Hash and save new PIN
    const salt = await bcrypt.genSalt(10);
    user.safetyPin = await bcrypt.hash(newPin, salt);
    await user.save();

    await addLog(user.fullName, 'Safety PIN Reset', 'SUCCESS', 'User successfully reset their Safety PIN');

    res.json({ status: 'success', message: 'Safety PIN successfully reset' });
  } catch (error) {
    console.error('Reset PIN Error:', error);
    res.status(500).json({ status: 'error', message: `DEBUG: ${error.message} - ${error.stack}` });
  }
};

exports.sendVerificationOtp = async (req, res) => {
  const { type } = req.body; // 'email' or 'phone'
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationOtp = crypto.createHash('sha256').update(otp).digest('hex');
    user.verificationOtpExpire = Date.now() + 5 * 60 * 1000; // 5 minutes
    await user.save();

    if (type === 'email') {
      try {
        await sendEmail({
          email: user.email,
          subject: 'Sahulat 911 - Account Verification OTP',
          message: `Your verification OTP is: ${otp}. It expires in 5 minutes.`
        });
        res.json({
          status: 'success',
          message: `OTP sent to ${user.email}`,
          data: { otp: otp }
        });
      } catch (err) {
        user.verificationOtp = undefined;
        user.verificationOtpExpire = undefined;
        await user.save();
        return res.status(500).json({ status: 'error', message: 'Could not send email' });
      }
    } else if (type === 'phone') {
      // Send SMS via Twilio
      try {
        const twilio = require('twilio');
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

        // Normalize phone number to E.164 format
        let toNumber = user.phoneNumber.replace(/[\s\-\(\)]/g, ''); // strip spaces/dashes/parens
        if (toNumber.startsWith('0')) {
          // Pakistani local format (e.g., 03327956914) -> +923327956914
          toNumber = '+92' + toNumber.substring(1);
        } else if (!toNumber.startsWith('+')) {
          toNumber = '+' + toNumber;
        }

        await client.messages.create({
          body: `Your Sahulat 911 OTP is ${otp}. It expires in 5 minutes.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: toNumber,
        });

        console.log(`[SMS SENT to ${toNumber}]: OTP delivered successfully`);
        res.json({ status: 'success', message: `OTP sent to ${user.phoneNumber}` });
      } catch (smsErr) {
        console.error('Twilio SMS Error:', smsErr.message);
        user.verificationOtp = undefined;
        user.verificationOtpExpire = undefined;
        await user.save();
        return res.status(500).json({ status: 'error', message: `Could not send SMS: ${smsErr.message}` });
      }
    } else {
      res.status(400).json({ status: 'error', message: 'Invalid verification type' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.verifyAccountOtp = async (req, res) => {
  const { type, code } = req.body;
  try {
    const hashedOtp = crypto.createHash('sha256').update(code).digest('hex');
    const user = await User.findOne({
      _id: req.user._id,
      verificationOtp: hashedOtp,
      verificationOtpExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ status: 'error', message: 'Invalid or expired OTP' });
    }

    if (type === 'email') {
      user.isEmailVerified = true;
    } else if (type === 'phone') {
      user.isPhoneVerified = true;
    }

    if (user.isEmailVerified || user.isPhoneVerified) {
      user.status = 'On-Duty';
      user.role = 'CITIZEN'; // Optional: if role was PENDING, promote them. Assuming 'PENDING' was used.
    }

    user.verificationOtp = undefined;
    user.verificationOtpExpire = undefined;
    await user.save();

    res.json({
      status: 'success',
      message: `${type === 'email' ? 'Email' : 'Phone'} verified successfully`,
      data: {
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.requestEmailChange = async (req, res) => {
  try {
    const { newEmail } = req.body;
    if (!newEmail) return res.status(400).json({ status: 'error', message: 'New email is required' });

    const lowerEmail = newEmail.toLowerCase();

    // Check if new email is already used by someone else
    const existingUser = await User.findOne({ email: lowerEmail });
    if (existingUser) {
      if (existingUser._id.toString() !== req.user._id.toString()) {
        return res.status(400).json({ status: 'error', message: 'This email is already registered to another account.' });
      }
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    user.pendingEmail = lowerEmail;
    user.emailVerificationOtp = hashedOtp;
    user.emailVerificationOtpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send email
    try {
      await sendEmail({
        email: lowerEmail,
        subject: 'Sahulat 911 - Email Verification OTP',
        message: `Your verification OTP to change your email is: ${otp}. It expires in 10 minutes.`
      });
    } catch (err) {
      console.error('Email change OTP send failed:', err);
      return res.status(500).json({ status: 'error', message: 'Failed to send verification email.' });
    }

    res.json({ status: 'success', message: 'OTP sent to new email address', debugOtp: otp });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.verifyEmailChange = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ status: 'error', message: 'OTP code is required' });

    const user = await User.findById(req.user._id);
    if (!user || !user.emailVerificationOtp || !user.pendingEmail) {
      return res.status(400).json({ status: 'error', message: 'No pending email change request found' });
    }

    if (user.emailVerificationOtpExpire < Date.now()) {
      return res.status(400).json({ status: 'error', message: 'OTP has expired' });
    }

    const hashedOtp = crypto.createHash('sha256').update(code).digest('hex');
    if (hashedOtp !== user.emailVerificationOtp) {
      return res.status(400).json({ status: 'error', message: 'Invalid OTP' });
    }

    // Success - update email
    user.email = user.pendingEmail;
    user.isEmailVerified = true;
    user.pendingEmail = undefined;
    user.emailVerificationOtp = undefined;
    user.emailVerificationOtpExpire = undefined;
    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({ status: 'success', message: 'Email updated successfully', data: safeUser });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
