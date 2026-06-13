"use server";

import { cookies } from "next/headers";
import { jwtDecode } from "jwt-decode";
import mongoose from "mongoose";
import User from "@/models/User";

interface DecodedToken {
  id: string;
  email: string;
  role: string;
  tenantId?: string;
  iat?: number;
  exp?: number;
}

/**
 * Get the current user from session token
 */
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;

    if (!session) {
      return null;
    }

    const decoded = jwtDecode<DecodedToken>(session);

    // Check if token is expired
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return null;
    }

    return decoded;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

/**
 * Get the current user's ID
 */
export async function getUserId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.id || null;
}

/**
 * Get the current user's tenant ID
 * For admin users, this may be null
 */
export async function getTenantId(): Promise<mongoose.Types.ObjectId | null> {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  // If tenantId is in token, use it
  if (user.tenantId) {
    return new mongoose.Types.ObjectId(user.tenantId);
  }

  // If user is admin, they don't have a tenant
  if (user.role === "admin") {
    return null;
  }

  // Otherwise, fetch tenantId from user document
  try {
    const userDocRaw = await User.findById(user.id).select("tenantId").lean();
    const userDoc = userDocRaw as {
      tenantId?: mongoose.Types.ObjectId | string;
    } | null;
    if (userDoc?.tenantId) {
      return new mongoose.Types.ObjectId(userDoc.tenantId.toString());
    }
    return null;
  } catch (error) {
    console.error("Error fetching tenantId:", error);
    return null;
  }
}

/**
 * Check if user has a specific role
 */
export async function checkRole(requiredRole: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  return user.role === requiredRole;
}

/**
 * Check if user has permission to perform an action
 */
export async function checkPermission(
  action: string,
  entity: string
): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  // Admin has full access
  if (user.role === "admin") {
    return true;
  }

  // Define permissions based on role
  const permissions: Record<string, string[]> = {
    owner: ["create", "read", "update", "delete"], // Full access
    manager: ["create", "read", "update", "delete"], // Full access
    operations: ["create", "read", "update"], // Can't delete
    finance: ["read", "update"], // Read-only for most, update for finance
    maintenance: ["create", "read", "update"], // Maintenance operations
    employee: ["read"], // Read-only
  };

  const rolePermissions = permissions[user.role] || [];
  return rolePermissions.includes(action);
}

/**
 * Ensure user is authenticated, throw error if not
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

/**
 * Ensure user has tenant access
 */
export async function requireTenant() {
  const tenantId = await getTenantId();
  if (!tenantId) {
    throw new Error("Tenant access required");
  }
  return tenantId;
}
