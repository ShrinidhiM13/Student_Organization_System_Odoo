import { prisma } from "../../infrastructure/database/prisma.client";
import { AuthConstants } from "./auth.constants";

const userWithAuthRelations = {
  oauthIdentities: true,
  userRoles: {
    include: {
      role: {
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  },
};

export class AuthRepository {
  public async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: userWithAuthRelations,
    });
  }

  public async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: userWithAuthRelations,
    });
  }

  public async createUser(data: {
    name: string;
    email: string;
    passwordHash?: string;
    status?: string;
    emailVerifiedAt?: Date | null;
  }) {
    return prisma.$transaction(async (tx) => {
      // Find or create default MEMBER role
      let memberRole = await tx.role.findUnique({
        where: { name: AuthConstants.DEFAULT_ROLE },
      });

      if (!memberRole) {
        memberRole = await tx.role.create({
          data: {
            name: AuthConstants.DEFAULT_ROLE,
            description: "Standard member role",
          },
        });
      }

      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          status: data.status || AuthConstants.ACCOUNT_STATUS.PENDING_VERIFICATION,
          emailVerifiedAt: data.emailVerifiedAt,
          userRoles: {
            create: {
              roleId: memberRole.id,
            },
          },
        },
        include: userWithAuthRelations,
      });

      return user;
    });
  }

  public async activateUser(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        status: AuthConstants.ACCOUNT_STATUS.ACTIVE,
        emailVerifiedAt: new Date(),
      },
      include: userWithAuthRelations,
    });
  }

  public async updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
      include: userWithAuthRelations,
    });
  }

  public async findOAuthIdentity(provider: string, providerUserId: string) {
    return prisma.oAuthIdentity.findUnique({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId,
        },
      },
      include: {
        user: {
          include: userWithAuthRelations,
        },
      },
    });
  }

  public async linkOAuthIdentity(
    userId: string,
    data: { provider: string; providerUserId: string; email: string }
  ) {
    return prisma.oAuthIdentity.create({
      data: {
        userId,
        provider: data.provider,
        providerUserId: data.providerUserId,
        email: data.email,
      },
    });
  }

  public async findActiveChallenge(email: string, type: string) {
    return prisma.verificationChallenge.findFirst({
      where: {
        email,
        type,
        consumedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  public async findLatestChallenge(email: string, type: string) {
    return prisma.verificationChallenge.findFirst({
      where: {
        email,
        type,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  public async invalidateActiveChallenges(userId: string, type: string) {
    return prisma.verificationChallenge.updateMany({
      where: {
        userId,
        type,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  public async createVerificationChallenge(data: {
    userId: string;
    email: string;
    type: string;
    otpHash: string;
    expiresAt: Date;
    maxAttempts?: number;
  }) {
    return prisma.verificationChallenge.create({
      data: {
        userId: data.userId,
        email: data.email,
        type: data.type,
        otpHash: data.otpHash,
        expiresAt: data.expiresAt,
        maxAttempts: data.maxAttempts ?? AuthConstants.OTP_MAX_ATTEMPTS,
        lastSentAt: new Date(),
      },
    });
  }

  public async incrementChallengeFailedAttempts(challengeId: string) {
    return prisma.verificationChallenge.update({
      where: { id: challengeId },
      data: {
        failedAttempts: {
          increment: 1,
        },
      },
    });
  }

  public async consumeChallenge(challengeId: string) {
    return prisma.verificationChallenge.update({
      where: { id: challengeId },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  public async createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    familyId: string;
    expiresAt: Date;
  }) {
    return prisma.refreshToken.create({
      data,
    });
  }

  public async findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: userWithAuthRelations,
        },
      },
    });
  }

  public async revokeRefreshToken(id: string) {
    return prisma.refreshToken.update({
      where: { id },
      data: { isRevoked: true },
    });
  }

  public async revokeRefreshTokenFamily(familyId: string) {
    return prisma.refreshToken.updateMany({
      where: { familyId },
      data: { isRevoked: true },
    });
  }

  public async revokeUserRefreshTokens(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
  }
}

export const authRepository = new AuthRepository();
