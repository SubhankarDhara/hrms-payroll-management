export interface UserProfile {
  userId: number;
  tenantId: number;
  tenantCode: string;
  tenantName?: string;
  logoDataUrl?: string | null;
  brandPrimaryColor?: string;
  brandSecondaryColor?: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
  mfaEnabled: boolean;
  roles: string[];
  permissions: string[];
  scopedCompanyIds: number[];
  scopedBranchIds: number[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserProfile;
}

export interface RegisterRequest {
  organizationName: string;
  tenantCode: string;
  adminFullName: string;
  email: string;
  password: string;
  phone?: string;
  planCode?: string;
  billingCycle?: 'MONTHLY' | 'ANNUAL';
  logoDataUrl?: string;
  brandPrimaryColor?: string;
  brandSecondaryColor?: string;
}

export interface UpdateBrandingRequest {
  logoDataUrl?: string;
  brandPrimaryColor?: string;
  brandSecondaryColor?: string;
}

export interface LoginRequest {
  tenantCode: string;
  email: string;
  password: string;
  mfaCode?: string;
}

export interface ForgotPasswordRequest {
  tenantCode: string;
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface MfaSetupResponse {
  secret: string;
  otpAuthUri: string;
}

export interface VerifyMfaRequest {
  code: string;
}
