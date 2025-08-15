import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import type { Request, Response, NextFunction } from "express";
import { storage } from "./storage";

// Initialize Firebase Admin SDK with service account credentials
// Note: In production, you should use a proper service account key
// For now, we'll use the web config as a fallback
let admin: any;

try {
  // Try to initialize with service account (for production)
  admin = initializeApp({
    // Add service account key here in production
  });
} catch (error) {
  // Fallback for development - this won't verify tokens but allows development
  console.warn("Firebase Admin not properly configured. Using development mode.");
  admin = null;
}

export interface FirebaseUser {
  uid: string;
  email?: string;
  emailVerified?: boolean;
}

export const authenticateFirebaseToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    const token = authHeader.split(' ')[1];
    
    if (!admin) {
      // Development mode - extract user info from token payload (not secure, for dev only)
      try {
        // Simple base64 decode for development (NOT for production)
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        (req as any).firebaseUser = {
          uid: payload.sub || payload.user_id,
          email: payload.email,
          emailVerified: payload.email_verified || false,
        };
      } catch (error) {
        return res.status(401).json({ message: "Unauthorized: Invalid token format" });
      }
    } else {
      // Production mode - verify token with Firebase Admin
      const decodedToken = await getAuth(admin).verifyIdToken(token);
      (req as any).firebaseUser = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified || false,
      };
    }

    // Ensure user exists in our database
    const firebaseUser = (req as any).firebaseUser as FirebaseUser;
    if (firebaseUser) {
      let user = await storage.getUser(firebaseUser.uid);
      if (!user) {
        // Create user in our database if they don't exist
        const [firstName, lastName] = (firebaseUser.email?.split('@')[0] || '').split('.');
        user = await storage.upsertUser({
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          firstName: firstName || 'User',
          lastName: lastName || '',
          profileImageUrl: null,
        });
      }
    }

    next();
  } catch (error) {
    console.error("Firebase token verification error:", error);
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};

export const isAuthenticated = authenticateFirebaseToken;