import { SafeUser } from "./auth.types";

export interface UserWithRelations {
  id: string;
  name: string;
  email: string;
  status: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  userRoles?: Array<{
    role: {
      name: string;
      rolePermissions?: Array<{
        permission: {
          key: string;
        };
      }>;
    };
  }>;
}

export const toSafeUser = (user: UserWithRelations): SafeUser => {
  const roles = user.userRoles ? user.userRoles.map((ur) => ur.role.name) : [];

  const permissionsSet = new Set<string>();
  if (user.userRoles) {
    for (const ur of user.userRoles) {
      if (ur.role.rolePermissions) {
        for (const rp of ur.role.rolePermissions) {
          permissionsSet.add(rp.permission.key);
        }
      }
    }
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    roles,
    permissions: Array.from(permissionsSet),
  };
};
