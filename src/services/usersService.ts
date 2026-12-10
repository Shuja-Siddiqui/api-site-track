import { users, type User, type InsertUser, type UserRoleValue } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like } from 'drizzle-orm';
import { hashPassword } from '../utils/password';

export const usersService = {
  // Get all users with optional filtering
  async getAllUsers(filters?: {
    search?: string;
    status?: string;
    role?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db.select().from(users).orderBy(desc(users.created_at)).$dynamic();

      // Apply filters
      if (filters?.search) {
        query = query.where(
          or(
            like(users.name, `%${filters.search}%`),
            like(users.email, `%${filters.search}%`),
            like(users.phone, `%${filters.search}%`)
          )
        );
      }

      if (filters?.status) {
        query = query.where(eq(users.status, filters.status as 'active' | 'inactive'));
      }

      if (filters?.role) {
        query = query.where(eq(users.role, filters.role as UserRoleValue));
      }

      // Apply pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      const usersList = await query;
      
      // Remove password from all users
      return usersList.map(({ password: _, ...userWithoutPassword }) => userWithoutPassword);
    } catch (error) {
      console.error('Error in getAllUsers service:', error);
      throw error;
    }
  },

  // Get user statistics
  async getUserStats() {
    try {
      const [totalResult] = await db.select({ count: count() }).from(users);
      const [activeResult] = await db.select({ count: count() }).from(users).where(eq(users.status, 'active'));
      
      const roleBreakdown = await db
        .select({
          role: users.role,
          count: count(),
        })
        .from(users)
        .groupBy(users.role);

      const statusBreakdown = await db
        .select({
          status: users.status,
          count: count(),
        })
        .from(users)
        .groupBy(users.status);

      return {
        totalUsers: totalResult?.count || 0,
        activeUsers: activeResult?.count || 0,
        inactiveUsers: (totalResult?.count || 0) - (activeResult?.count || 0),
        roleBreakdown,
        statusBreakdown,
      };
    } catch (error) {
      console.error('Error in getUserStats service:', error);
      throw error;
    }
  },

  // Get user by ID
  async getUserById(id: string): Promise<Omit<User, 'password'> | null> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      if (!user) {
        return null;
      }
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error('Error in getUserById service:', error);
      throw error;
    }
  },

  // Create new user
  async createUser(userData: InsertUser): Promise<Omit<User, 'password'>> {
    try {
      // Hash password
      const hashedPassword = await hashPassword(userData.password);
      
      // Prepare user data with defaults
      const purchaserId =
        userData.purchaser_id && String(userData.purchaser_id).trim() !== ''
          ? String(userData.purchaser_id)
          : null;
      const role = (userData.role || 'accountant') as UserRoleValue;
      const userToInsert = {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || null,
        password: hashedPassword,
        role,
        status: userData.status || 'active',
        purchaser_id: purchaserId,
        cnic: userData.cnic != null ? String(userData.cnic) : '',
        gender: userData.gender != null ? String(userData.gender) : '',
        purchaser_all_products:
          role === 'purchaser' ? Boolean(userData.purchaser_all_products) : false,
        already_assigned: Boolean(userData.already_assigned),
        is_edit: Boolean(userData.is_edit),
      };

      const [newUser] = await db
        .insert(users)
        .values(userToInsert)
        .returning();

      const { password: _, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      console.error('Error in createUser service:', error);
      throw error;
    }
  },

  // Update user
  async updateUser(id: string, userData: Partial<InsertUser>): Promise<Omit<User, 'password'> | null> {
    try {
      // Build update data excluding password initially
      const { password, ...dataWithoutPassword } = userData;
      const updateData: any = {
        ...dataWithoutPassword,
        updated_at: sql`now()`,
      };

      if ('purchaser_id' in updateData) {
        updateData.purchaser_id =
          updateData.purchaser_id && String(updateData.purchaser_id).trim() !== ''
            ? String(updateData.purchaser_id)
            : null;
      }
      if ('cnic' in updateData && updateData.cnic != null) {
        updateData.cnic = String(updateData.cnic);
      }
      if ('gender' in updateData && updateData.gender != null) {
        updateData.gender = String(updateData.gender);
      }
      if ('role' in updateData || 'purchaser_all_products' in updateData) {
        const nextRole = (updateData.role as string | undefined) || undefined;
        if (nextRole && nextRole !== 'purchaser') {
          updateData.purchaser_all_products = false;
        } else if ('purchaser_all_products' in updateData) {
          updateData.purchaser_all_products = Boolean(updateData.purchaser_all_products);
        }
      }
      if ('already_assigned' in updateData) {
        updateData.already_assigned = Boolean(updateData.already_assigned);
      }
      if ('is_edit' in updateData) {
        updateData.is_edit = Boolean(updateData.is_edit);
      }

      // If password is being updated, hash it
      if (password && password.trim() !== '') {
        updateData.password = await hashPassword(password);
      }

      const [updatedUser] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, id))
        .returning();

      if (!updatedUser) {
        return null;
      }

      const { password: _, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword;
    } catch (error) {
      console.error('Error in updateUser service:', error);
      throw error;
    }
  },

  // Delete user
  async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    try {
      // First check if user exists
      const existingUser = await this.getUserById(id);
      if (!existingUser) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      // Delete the user
      await db.delete(users).where(eq(users.id, id));
      
      return {
        success: true,
        message: 'User deleted successfully'
      };
    } catch (error) {
      console.error('Error in deleteUser service:', error);
      throw error;
    }
  },
};

