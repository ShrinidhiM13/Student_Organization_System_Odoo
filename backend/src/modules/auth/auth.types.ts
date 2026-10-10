export interface SafeUser {
  id: string;
  name: string;
  email: string;
  status: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  roles: string[];
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthResult {
  user: SafeUser;
  tokens: AuthTokens;
}

export interface GoogleVerifiedIdentity {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  emailVerified: boolean;
}
