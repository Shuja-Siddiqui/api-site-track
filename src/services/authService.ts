import { db } from '../db';
import { users, refreshTokens, type User } from '../shared/schema';
import { eq, and, gte, or } from 'drizzle-orm';
import { hashPassword, comparePassword } from '../utils/password';
import { generateTokenPair, verifyRefreshToken, type TokenPayload } from '../utils/jwt';

export const authService = {
  // Login with email or phone
  async login(identifier: string, password: string): Promise<{
    user: Omit<User, 'password'>;
    accessToken: string;
    refreshToken: string;
  } | null> {
    try {
      // Find user by email or phone
      // First try email, then phone if email doesn't match
      let [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, identifier))
        .limit(1);

      // If not found by email, try phone (only if identifier looks like a phone number or if email didn't match)
      if (!user) {
        [user] = await db
          .select()
          .from(users)
          .where(eq(users.phone, identifier))
          .limit(1);
      }

      if (!user) {
        return null;
      }

      // Check if user is active
      if (user.status !== 'active') {
        throw new Error('User account is inactive');
      }

      // Verify password
      const isPasswordValid = await comparePassword(password, user.password);
      if (!isPasswordValid) {
        return null;
      }

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const { accessToken, refreshToken } = generateTokenPair(tokenPayload);

      // Store refresh token in database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

      await db.insert(refreshTokens).values({
        user_id: user.id,
        token: refreshToken,
        expires_at: expiresAt,
      });

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;

      return {
        user: userWithoutPassword,
        accessToken,
        refreshToken,
      };
    } catch (error) {
      console.error('Error in login service:', error);
      throw error;
    }
  },

  // Refresh access token
  async refreshAccessToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  } | null> {
    try {
      // Verify refresh token
      const payload = verifyRefreshToken(refreshToken);
      if (!payload) {
        return null;
      }

      // Check if refresh token exists in database and is not expired
      const [tokenRecord] = await db
        .select()
        .from(refreshTokens)
        .where(
          and(
            eq(refreshTokens.token, refreshToken),
            eq(refreshTokens.user_id, payload.userId),
            gte(refreshTokens.expires_at, new Date())
          )
        )
        .limit(1);

      if (!tokenRecord) {
        return null;
      }

      // Get user to verify they're still active
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.userId))
        .limit(1);

      if (!user || user.status !== 'active') {
        // Delete invalid token
        await db.delete(refreshTokens).where(eq(refreshTokens.token, refreshToken));
        return null;
      }

      // Generate new token pair
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const newTokenPair = generateTokenPair(tokenPayload);

      // Delete old refresh token
      await db.delete(refreshTokens).where(eq(refreshTokens.token, refreshToken));

      // Store new refresh token
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await db.insert(refreshTokens).values({
        user_id: user.id,
        token: newTokenPair.refreshToken,
        expires_at: expiresAt,
      });

      return newTokenPair;
    } catch (error) {
      console.error('Error in refreshAccessToken service:', error);
      throw error;
    }
  },

  // Logout (invalidate refresh token)
  async logout(refreshToken: string): Promise<boolean> {
    try {
      await db.delete(refreshTokens).where(eq(refreshTokens.token, refreshToken));
      return true;
    } catch (error) {
      console.error('Error in logout service:', error);
      throw error;
    }
  },

  // Get current user
  async getCurrentUser(userId: string): Promise<Omit<User, 'password'> | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return null;
      }

      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error('Error in getCurrentUser service:', error);
      throw error;
    }
  },
};

