package com.company.hrms.auth;

import com.company.hrms.auth.AuthDtos.AuthResponse;
import com.company.hrms.auth.AuthDtos.ForgotPasswordRequest;
import com.company.hrms.auth.AuthDtos.LoginRequest;
import com.company.hrms.auth.AuthDtos.LogoutRequest;
import com.company.hrms.auth.AuthDtos.MfaSetupResponse;
import com.company.hrms.auth.AuthDtos.RefreshRequest;
import com.company.hrms.auth.AuthDtos.RegisterRequest;
import com.company.hrms.auth.AuthDtos.ResetPasswordRequest;
import com.company.hrms.auth.AuthDtos.UpdateBrandingRequest;
import com.company.hrms.auth.AuthDtos.UserProfileResponse;
import com.company.hrms.auth.AuthDtos.VerifyEmailRequest;
import com.company.hrms.auth.AuthDtos.VerifyMfaRequest;
import com.company.hrms.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest
    ) {
        AuthResponse response = authService.register(
                request,
                extractClientIp(httpRequest),
                httpRequest.getHeader(HttpHeaders.USER_AGENT)
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Organization workspace created", response));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        return ApiResponse.ok(authService.login(
                request,
                extractClientIp(httpRequest),
                httpRequest.getHeader(HttpHeaders.USER_AGENT)
        ));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refresh(
            @Valid @RequestBody RefreshRequest request,
            HttpServletRequest httpRequest
    ) {
        return ApiResponse.ok(authService.refresh(
                request,
                extractClientIp(httpRequest),
                httpRequest.getHeader(HttpHeaders.USER_AGENT)
        ));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestBody(required = false) LogoutRequest request) {
        authService.logout(request == null ? null : request.refreshToken());
        return ApiResponse.ok("Logged out", null);
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ApiResponse.ok("If an account exists, a password reset link has been generated", null);
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ApiResponse.ok("Password updated successfully", null);
    }

    @PostMapping("/verify-email")
    public ApiResponse<Void> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        authService.verifyEmail(request);
        return ApiResponse.ok("Email verified successfully", null);
    }

    @PostMapping("/enable-mfa")
    public ApiResponse<MfaSetupResponse> enableMfa() {
        return ApiResponse.ok(authService.enableMfa());
    }

    @PostMapping("/verify-mfa")
    public ApiResponse<Void> verifyMfa(@Valid @RequestBody VerifyMfaRequest request) {
        authService.verifyMfa(request);
        return ApiResponse.ok("MFA verified and enabled", null);
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileResponse> me() {
        return ApiResponse.ok(authService.getCurrentProfile());
    }

    @PutMapping("/branding")
    @PreAuthorize("hasAnyAuthority('ORG_EDIT', 'SETTINGS_EDIT', 'PLATFORM_TENANT_MANAGE')")
    public ApiResponse<UserProfileResponse> updateBranding(@Valid @RequestBody UpdateBrandingRequest request) {
        return ApiResponse.ok("Company branding updated", authService.updateBranding(request));
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
