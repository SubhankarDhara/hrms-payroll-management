package com.company.hrms.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Set;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 150) String organizationName,
            @NotBlank @Pattern(regexp = "^[A-Za-z0-9_-]{3,40}$", message = "Tenant code must be 3-40 alphanumeric, hyphen, or underscore characters")
            String tenantCode,
            @NotBlank @Size(min = 2, max = 150) String adminFullName,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(min = 8, max = 100) String password,
            @Size(max = 30) String phone,
            @Size(max = 50) String planCode,
            @Size(max = 20) String billingCycle,
            @Size(max = 60000) String logoDataUrl,
            @Pattern(regexp = "^$|^#[0-9A-Fa-f]{6}$", message = "Brand primary color must be a 6-digit hex code")
            String brandPrimaryColor,
            @Pattern(regexp = "^$|^#[0-9A-Fa-f]{6}$", message = "Brand secondary color must be a 6-digit hex code")
            String brandSecondaryColor
    ) {}

    public record LoginRequest(
            @NotBlank String tenantCode,
            @NotBlank @Email String email,
            @NotBlank String password,
            String mfaCode
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record LogoutRequest(String refreshToken) {}

    public record ForgotPasswordRequest(
            @NotBlank String tenantCode,
            @NotBlank @Email String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 100) String newPassword
    ) {}

    public record VerifyEmailRequest(@NotBlank String token) {}

    public record VerifyMfaRequest(@NotBlank @Pattern(regexp = "^\\d{6}$") String code) {}

    public record MfaSetupResponse(String secret, String otpAuthUri) {}

    public record UpdateBrandingRequest(
            @Size(max = 60000) String logoDataUrl,
            @Pattern(regexp = "^$|^#[0-9A-Fa-f]{6}$", message = "Brand primary color must be a 6-digit hex code")
            String brandPrimaryColor,
            @Pattern(regexp = "^$|^#[0-9A-Fa-f]{6}$", message = "Brand secondary color must be a 6-digit hex code")
            String brandSecondaryColor
    ) {}

    public record UserProfileResponse(
            Long userId,
            Long tenantId,
            String tenantCode,
            String tenantName,
            String logoDataUrl,
            String brandPrimaryColor,
            String brandSecondaryColor,
            String email,
            String fullName,
            boolean emailVerified,
            boolean mfaEnabled,
            Set<String> roles,
            Set<String> permissions,
            Set<Long> scopedCompanyIds,
            Set<Long> scopedBranchIds
    ) {}

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            String tokenType,
            long expiresInSeconds,
            UserProfileResponse user
    ) {}
}
