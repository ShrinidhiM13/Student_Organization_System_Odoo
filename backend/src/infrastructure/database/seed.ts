import { prisma } from "./prisma.client";
import { logger } from "../../config/logger";

export const INITIAL_ROLES = [
  { name: "ADMIN", description: "Full system administration and control" },
  { name: "PRESIDENT", description: "Executive leadership, approvals, and organization governance" },
  { name: "SECRETARY", description: "Member records, communications, and organizational archives" },
  { name: "TREASURER", description: "Financial management, payments, and reimbursement approvals" },
  { name: "EVENT_MANAGER", description: "Events organization, ticketing, and check-in management" },
  { name: "INVENTORY_MANAGER", description: "Merchandise catalog and inventory stock control" },
  { name: "VOLUNTEER", description: "Event operations and volunteer task execution" },
  { name: "MEMBER", description: "Standard student member with portal access" },
];

export const INITIAL_PERMISSIONS = [
  // Organization
  { key: "organization.view", description: "View organization profile" },
  { key: "organization.update", description: "Update organization details and settings" },

  // User Management
  { key: "users.view", description: "View user accounts" },
  { key: "users.manage", description: "Manage user accounts and statuses" },
  { key: "roles.manage", description: "Assign and revoke roles" },

  // Members & Memberships
  { key: "members.read", description: "View member directory and profiles" },
  { key: "members.write", description: "Create and update member records" },
  { key: "members.delete", description: "Deactivate member accounts" },
  { key: "memberships.view", description: "View membership plans and records" },
  { key: "memberships.manage", description: "Configure membership tiers and renewal workflows" },

  // Events & Ticketing
  { key: "events.view", description: "View event listings" },
  { key: "events.create", description: "Create events" },
  { key: "events.update", description: "Edit event parameters" },
  { key: "events.delete", description: "Cancel or delete events" },
  { key: "tickets.manage", description: "Configure ticket tiers and pricing" },
  { key: "tickets.checkin", description: "Perform attendee ticket check-in" },

  // Finance & Expenses
  { key: "finance.read", description: "View financial reports and transactions" },
  { key: "finance.manage", description: "Record manual transactions and adjustments" },
  { key: "expenses.approve", description: "Review and approve expense reimbursements" },

  // Merchandise & Inventory
  { key: "merchandise.manage", description: "Manage merchandise products and pricing" },
  { key: "inventory.manage", description: "Adjust and audit inventory stock" },

  // Fundraising & Tasks
  { key: "fundraising.manage", description: "Create and administer fundraising campaigns" },
  { key: "tasks.manage", description: "Assign and track volunteer duties" },

  // Communications
  { key: "announcements.create", description: "Publish broadcasts and announcements" },
  { key: "notifications.send", description: "Dispatch notifications to members" },
];

export const seedInitialRbacAndProfile = async (): Promise<void> => {
  try {
    // 1. Ensure Organization Profile exists
    await prisma.organizationProfile.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        name: "Skyline Student Organization",
        description: "Official campus student organization management platform",
      },
    });

    // 2. Seed Roles
    for (const r of INITIAL_ROLES) {
      await prisma.role.upsert({
        where: { name: r.name },
        update: { description: r.description },
        create: { name: r.name, description: r.description },
      });
    }

    // 3. Seed Permissions
    for (const p of INITIAL_PERMISSIONS) {
      await prisma.permission.upsert({
        where: { key: p.key },
        update: { description: p.description },
        create: { key: p.key, description: p.description },
      });
    }

    // 4. Map Permissions to Roles
    const allRoles = await prisma.role.findMany();
    const allPermissions = await prisma.permission.findMany();

    const roleMap = new Map(allRoles.map((r: any) => [r.name, r.id]));
    const permMap = new Map(allPermissions.map((p: any) => [p.key, p.id]));

    const adminRoleId = roleMap.get("ADMIN");
    if (adminRoleId) {
      for (const p of allPermissions) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: adminRoleId,
              permissionId: p.id,
            },
          },
          update: {},
          create: {
            roleId: adminRoleId,
            permissionId: p.id,
          },
        });
      }
    }

    // Helper to map specific permission keys to a role
    const mapRolePermissions = async (roleName: string, permKeys: string[]) => {
      const roleId = roleMap.get(roleName);
      if (!roleId) return;

      for (const key of permKeys) {
        const permId = permMap.get(key);
        if (permId) {
          await prisma.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId,
                permissionId: permId,
              },
            },
            update: {},
            create: { roleId, permissionId: permId },
          });
        }
      }
    };

    // PRESIDENT
    await mapRolePermissions("PRESIDENT", [
      "organization.view",
      "organization.update",
      "users.view",
      "users.manage",
      "roles.manage",
      "members.read",
      "members.write",
      "events.create",
      "events.update",
      "announcements.create",
      "notifications.send",
    ]);

    // SECRETARY
    await mapRolePermissions("SECRETARY", [
      "organization.view",
      "members.read",
      "members.write",
      "announcements.create",
      "notifications.send",
    ]);

    // TREASURER
    await mapRolePermissions("TREASURER", [
      "organization.view",
      "finance.read",
      "finance.manage",
      "expenses.approve",
      "memberships.view",
      "memberships.manage",
    ]);

    // EVENT_MANAGER
    await mapRolePermissions("EVENT_MANAGER", [
      "organization.view",
      "events.view",
      "events.create",
      "events.update",
      "tickets.manage",
      "tickets.checkin",
    ]);

    // INVENTORY_MANAGER
    await mapRolePermissions("INVENTORY_MANAGER", [
      "organization.view",
      "merchandise.manage",
      "inventory.manage",
    ]);

    // VOLUNTEER
    await mapRolePermissions("VOLUNTEER", [
      "organization.view",
      "tasks.manage",
      "tickets.checkin",
    ]);

    // MEMBER
    await mapRolePermissions("MEMBER", [
      "organization.view",
      "events.view",
    ]);

    logger.info("Single-organization baseline RBAC and profile verified");
  } catch (error) {
    logger.warn("Seeding baseline RBAC encountered an issue", { error });
  }
};
