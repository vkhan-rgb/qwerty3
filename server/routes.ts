import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { insertUserSchema, insertQrCodeSchema, insertScanSchema, insertNotificationSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Helper function to extract device info from user agent
const parseUserAgent = (userAgent: string) => {
  const deviceRegex = /(Mobile|Android|iPhone|iPad|Windows Phone)/i;
  const browserRegex = /(Chrome|Firefox|Safari|Edge|Opera|Internet Explorer)/i;
  const osRegex = /(Windows|Mac|Linux|Android|iOS)/i;
  
  return {
    device: deviceRegex.exec(userAgent)?.[1] || 'Desktop',
    browser: browserRegex.exec(userAgent)?.[1] || 'Unknown',
    os: osRegex.exec(userAgent)?.[1] || 'Unknown'
  };
};

// Middleware for admin activity logging
const logAdminActivity = (action: string, resource?: string) => {
  return async (req: any, res: any, next: any) => {
    if (req.user?.role === 'admin') {
      try {
        const userAgent = req.headers['user-agent'] || '';
        const { device, browser, os } = parseUserAgent(userAgent);
        
        // Get session info if available
        const token = req.headers['authorization']?.split(' ')[1];
        const session = token ? await storage.getAdminSession(token) : null;
        
        await storage.logAdminActivity({
          adminId: req.user.id,
          sessionId: session?.id,
          action,
          resource,
          resourceId: req.params.id || req.body?.id,
          details: {
            method: req.method,
            path: req.path,
            body: action === 'login' ? undefined : req.body,
            device,
            browser,
            os
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent
        });
      } catch (error) {
        console.error('Admin activity logging error:', error);
      }
    }
    next();
  };
};

// Middleware to verify JWT token
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Admin middleware
const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.put("/api/auth/profile", authenticateToken, async (req: any, res) => {
    try {
      const { fullName, email } = req.body;
      
      if (!fullName || !email) {
        return res.status(400).json({ message: "Full name and email are required" });
      }

      // Check if email is already taken by another user
      if (email !== req.user.email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== req.user.id) {
          return res.status(400).json({ message: "Email is already in use" });
        }
      }

      const updatedUser = await storage.updateUser(req.user.id, { fullName, email });
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.put("/api/auth/change-password", authenticateToken, async (req: any, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters long" });
      }

      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password
      const saltRounds = 12;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await storage.updateUser(req.user.id, { password: hashedNewPassword });

      res.json({ message: "Password updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      res.json({
        user: { ...user, password: undefined },
        token,
      });
    } catch (error) {
      console.error('Registration error:', error);
      if (error instanceof Error && error.message.includes('Validation error')) {
        res.status(400).json({ message: "Please check your input and try again. Make sure all fields are filled correctly." });
      } else {
        res.status(400).json({ message: "Invalid input. Please check all fields and try again." });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET);
      
      // Create admin session if user is admin
      if (user.role === 'admin') {
        try {
          const userAgent = req.headers['user-agent'] || '';
          const { device, browser, os } = parseUserAgent(userAgent);
          
          await storage.createAdminSession({
            adminId: user.id,
            sessionToken: token,
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent,
            device,
            browser,
            os
          });
          
          // Log admin login activity
          await storage.logAdminActivity({
            adminId: user.id,
            action: 'login',
            resource: 'auth',
            details: {
              loginTime: new Date(),
              device,
              browser,
              os
            },
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent
          });
        } catch (error) {
          console.error('Admin session creation error:', error);
        }
      }
      
      res.json({
        user: { ...user, password: undefined },
        token,
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    res.json({ user: { ...req.user, password: undefined } });
  });

  // QR Code routes
  app.get("/api/qr-codes", authenticateToken, async (req: any, res) => {
    try {
      const qrCodes = await storage.getUserQrCodes(req.user.id);
      res.json(qrCodes);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/qr-codes", authenticateToken, async (req: any, res) => {
    try {
      // Check quota
      if (req.user.usedQuota >= req.user.qrCodeQuota) {
        return res.status(400).json({ message: "QR code quota exceeded" });
      }

      console.log("Received QR Code data:", JSON.stringify(req.body, null, 2));
      console.log("insertQrCodeSchema fields:", Object.keys(insertQrCodeSchema._def.shape()));
      
      const qrCodeData = insertQrCodeSchema.parse(req.body);
      console.log("Parsed QR Code data:", JSON.stringify(qrCodeData, null, 2));
      
      const qrCode = await storage.createQrCode({
        ...qrCodeData,
        userId: req.user.id,
      });

      res.json(qrCode);
    } catch (error) {
      console.error("QR Code creation error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Validation error", 
          error: error.message,
          details: error.issues 
        });
      } else {
        res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : error });
      }
    }
  });

  app.put("/api/qr-codes/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Verify ownership
      const qrCode = await storage.getQrCode(id);
      if (!qrCode || qrCode.userId !== req.user.id) {
        return res.status(404).json({ message: "QR code not found" });
      }

      const updatedQrCode = await storage.updateQrCode(id, updates);
      res.json(updatedQrCode);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error });
    }
  });

  // PATCH endpoint for updating QR codes with validation
  app.patch("/api/qr-codes/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Verify ownership
      const qrCode = await storage.getQrCode(id);
      if (!qrCode || qrCode.userId !== req.user.id) {
        return res.status(404).json({ message: "QR code not found" });
      }

      // Validate update data using partial schema (allow partial updates)
      const updateSchema = insertQrCodeSchema.partial();
      const updateData = updateSchema.parse(req.body);

      console.log("Updating QR Code:", id, "with data:", JSON.stringify(updateData, null, 2));

      const updatedQrCode = await storage.updateQrCode(id, updateData);
      
      if (!updatedQrCode) {
        return res.status(404).json({ message: "QR code not found" });
      }

      res.json(updatedQrCode);
    } catch (error) {
      console.error("QR Code update error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Validation error", 
          error: error.message,
          details: error.issues 
        });
      } else {
        res.status(400).json({ message: "Invalid input", error: error instanceof Error ? error.message : error });
      }
    }
  });

  app.delete("/api/qr-codes/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;

      // Verify ownership
      const qrCode = await storage.getQrCode(id);
      if (!qrCode || qrCode.userId !== req.user.id) {
        return res.status(404).json({ message: "QR code not found" });
      }

      await storage.deleteQrCode(id);
      res.json({ message: "QR code deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // QR Code redirect endpoint
  app.get("/qr/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;
      const qrCode = await storage.getQrCodeByShortCode(shortCode);

      if (!qrCode || !qrCode.isActive) {
        return res.status(404).json({ message: "QR code not found" });
      }

      // Track the scan
      const userAgent = req.headers['user-agent'] || '';
      const ipAddress = req.ip || req.connection.remoteAddress;

      // Enhanced device and browser detection with specific models
      const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|Windows Phone/i.test(userAgent);
      const isTablet = /iPad|Android(?!.*Mobile)/i.test(userAgent);
      
      let device = 'Desktop';
      let deviceModel = 'Unknown';
      
      // Detect specific Android devices
      if (/Android/i.test(userAgent)) {
        device = 'Mobile';
        if (/Samsung/i.test(userAgent)) deviceModel = 'Samsung';
        else if (/Pixel/i.test(userAgent)) deviceModel = 'Google Pixel';
        else if (/Huawei/i.test(userAgent)) deviceModel = 'Huawei';
        else if (/Xiaomi/i.test(userAgent)) deviceModel = 'Xiaomi';
        else if (/OnePlus/i.test(userAgent)) deviceModel = 'OnePlus';
        else if (/LG/i.test(userAgent)) deviceModel = 'LG';
        else deviceModel = 'Android Device';
        
        if (isTablet) {
          device = 'Tablet';
          deviceModel = 'Android Tablet';
        }
      }
      // Detect specific iOS devices
      else if (/iPhone|iPad|iPod|iOS/i.test(userAgent)) {
        if (/iPad/i.test(userAgent)) {
          device = 'Tablet';
          deviceModel = 'iPad';
        } else if (/iPhone/i.test(userAgent)) {
          device = 'Mobile';
          deviceModel = 'iPhone';
        } else if (/iPod/i.test(userAgent)) {
          device = 'Mobile';
          deviceModel = 'iPod';
        } else {
          device = 'Mobile';
          deviceModel = 'iOS Device';
        }
      }
      // Other mobile devices
      else if (isTablet) {
        device = 'Tablet';
        deviceModel = 'Tablet';
      } else if (isMobile) {
        device = 'Mobile';
        deviceModel = 'Mobile Device';
      }
      
      // Better browser detection
      let browser = 'Other';
      if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) browser = 'Chrome';
      else if (userAgent.includes('Firefox')) browser = 'Firefox';
      else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
      else if (userAgent.includes('Edge')) browser = 'Edge';
      else if (userAgent.includes('Opera')) browser = 'Opera';
      
      // Enhanced mobile OS detection
      let os = 'Other';
      if (/Android/i.test(userAgent)) {
        os = 'Android';
      } else if (/iPhone|iPad|iPod|iOS/i.test(userAgent)) {
        os = 'iOS';
      } else if (/Windows NT|Windows Phone/i.test(userAgent)) {
        os = 'Windows';
      } else if (/Mac|Macintosh|macOS/i.test(userAgent)) {
        os = 'macOS';
      } else if (/Linux/i.test(userAgent) && !/Android/i.test(userAgent)) {
        os = 'Linux';
      }
      
      await storage.createScan({
        qrCodeId: qrCode.id,
        ipAddress,
        userAgent,
        country: req.headers['cf-ipcountry'] as string || 'Unknown',
        city: req.headers['cf-ipcity'] as string || 'Unknown',
        device: deviceModel, // Use specific device model instead of generic device type
        browser,
        os,
        referer: req.headers.referer,
      });

      res.redirect(qrCode.destinationUrl);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Analytics routes
  app.get("/api/analytics/dashboard", authenticateToken, async (req: any, res) => {
    try {
      const stats = await storage.getUserScanStats(req.user.id);
      const qrCodes = await storage.getUserQrCodes(req.user.id);
      
      // Calculate monthly scans (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      let monthlyScans = 0;
      for (const qrCode of qrCodes) {
        const analytics = await storage.getScanAnalytics(qrCode.id, thirtyDaysAgo, new Date());
        monthlyScans += analytics.totalScans;
      }

      res.json({
        totalQrCodes: stats.totalQrCodes,
        totalScans: stats.totalScans,
        monthlyScans,
        remainingQuota: req.user.qrCodeQuota - req.user.usedQuota,
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/analytics/qr-code/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Verify ownership
      const qrCode = await storage.getQrCode(id);
      if (!qrCode || qrCode.userId !== req.user.id) {
        return res.status(404).json({ message: "QR code not found" });
      }

      const analytics = await storage.getScanAnalytics(id);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/analytics/charts/:timeRange", authenticateToken, async (req: any, res) => {
    try {
      const { timeRange = '7d' } = req.params;
      const userId = req.user.id;
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 7;
      startDate.setDate(endDate.getDate() - days);

      const analytics = await storage.getUserChartAnalytics(userId, startDate, endDate, days);
      res.json(analytics);
    } catch (error) {
      console.error('Analytics error:', error);
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/analytics/scans/:timeRange", authenticateToken, async (req: any, res) => {
    try {
      const { timeRange = '7d' } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const userId = req.user.id;
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      const days = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 7;
      startDate.setDate(endDate.getDate() - days);

      const scans = await storage.getUserRecentScans(userId, startDate, endDate, parseInt(page as string), parseInt(limit as string));
      res.json(scans);
    } catch (error) {
      console.error('Scans error:', error);
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Activation key routes
  app.post("/api/activation-keys/use", authenticateToken, async (req: any, res) => {
    try {
      const { keyCode } = req.body;
      const success = await storage.useActivationKey(keyCode, req.user.id);
      
      if (!success) {
        return res.status(400).json({ message: "Invalid or expired activation key" });
      }

      res.json({ message: "Activation key used successfully" });
    } catch (error: any) {
      if (error.message.includes("already used an activation key")) {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/admin/users", authenticateToken, requireAdmin, logAdminActivity('view', 'users'), async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(user => ({ ...user, password: undefined }));
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/admin/activation-keys", authenticateToken, requireAdmin, logAdminActivity('create', 'activation_keys'), async (req: any, res) => {
    try {
      const keyData = z.object({
        qrCodeQuantity: z.number().min(1),
        expiresAt: z.string().optional(),
      }).parse(req.body);

      const activationKey = await storage.createActivationKey({
        qrCodeQuantity: keyData.qrCodeQuantity,
        expiresAt: keyData.expiresAt ? new Date(keyData.expiresAt) : undefined,
      });

      res.json(activationKey);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error });
    }
  });

  app.get("/api/admin/activation-keys", authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const keys = await storage.getAllActivationKeys();
      res.json(keys);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // User management CRUD operations
  app.put("/api/admin/users/:userId", authenticateToken, requireAdmin, logAdminActivity('update', 'users'), async (req: any, res) => {
    try {
      const { userId } = req.params;
      const updateData = z.object({
        fullName: z.string().optional(),
        email: z.string().email().optional(),
        role: z.enum(["user", "admin"]).optional(),
        qrCodeQuota: z.number().min(0).optional(),
      }).parse(req.body);

      const updatedUser = await storage.updateUser(userId, updateData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error });
    }
  });

  app.delete("/api/admin/users/:userId", authenticateToken, requireAdmin, logAdminActivity('delete', 'users'), async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      // Prevent admin from deleting themselves
      if (req.user.id === userId) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }

      const success = await storage.deleteUser(userId);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Password reset by admin
  app.post("/api/admin/users/:userId/reset-password", authenticateToken, requireAdmin, logAdminActivity('reset_password', 'users'), async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      // Generate a temporary password
      const tempPassword = Math.random().toString(36).slice(-8) + "Aa1!";
      
      const success = await storage.resetUserPassword(userId, tempPassword);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create notification for the user
      await storage.createNotification({
        title: "Password Reset",
        message: `Your password has been reset by an administrator. Your new temporary password is: ${tempPassword}. Please change it as soon as possible.`,
        type: "warning",
        isGlobal: false,
        userId: userId,
        isRead: false
      });

      res.json({ 
        message: "Password reset successfully", 
        tempPassword: tempPassword 
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Notification routes
  app.get("/api/notifications", authenticateToken, async (req: any, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.user.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/notifications/:id/read", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.markNotificationAsRead(id, req.user.id);
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/notifications/read-all", authenticateToken, async (req: any, res) => {
    try {
      await storage.markAllNotificationsAsRead(req.user.id);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Admin notification management
  app.post("/api/admin/notifications", authenticateToken, requireAdmin, logAdminActivity('create', 'notifications'), async (req: any, res) => {
    try {
      const notificationData = z.object({
        title: z.string(),
        message: z.string(),
        type: z.enum(["info", "success", "warning", "error"]).optional(),
        isGlobal: z.boolean(),
        userId: z.string().optional()
      }).parse(req.body);

      if (!notificationData.isGlobal && !notificationData.userId) {
        return res.status(400).json({ message: "userId is required for non-global notifications" });
      }

      const notification = await storage.createNotification({
        ...notificationData,
        isRead: false
      });

      res.json(notification);
    } catch (error) {
      res.status(400).json({ message: "Invalid input", error });
    }
  });

  app.delete("/api/admin/notifications/:id", authenticateToken, requireAdmin, logAdminActivity('delete', 'notifications'), async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteNotification(id);
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json({ message: "Notification deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  // Admin monitoring and session management endpoints
  app.get("/api/admin/activity-logs", authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const { adminId, limit } = req.query;
      const logs = await storage.getAdminActivityLogs(
        adminId as string | undefined, 
        limit ? parseInt(limit as string) : 100
      );
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/admin/sessions", authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const { adminId } = req.query;
      const sessions = await storage.getActiveAdminSessions(adminId as string | undefined);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.get("/api/admin/admin-stats", authenticateToken, requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  app.post("/api/auth/logout", authenticateToken, async (req: any, res) => {
    try {
      const token = req.headers['authorization']?.split(' ')[1];
      
      if (req.user.role === 'admin' && token) {
        // Deactivate admin session
        await storage.deactivateAdminSession(token);
        
        // Log admin logout activity
        await storage.logAdminActivity({
          adminId: req.user.id,
          action: 'logout',
          resource: 'auth',
          details: {
            logoutTime: new Date()
          },
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent'] || ''
        });
      }
      
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
