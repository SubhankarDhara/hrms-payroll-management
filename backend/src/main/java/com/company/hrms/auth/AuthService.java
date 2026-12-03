package com.company.hrms.auth;

import com.company.hrms.audit.AuditService;
import com.company.hrms.auth.AuthDtos.AuthResponse;
import com.company.hrms.auth.AuthDtos.ForgotPasswordRequest;
import com.company.hrms.auth.AuthDtos.LoginRequest;
import com.company.hrms.auth.AuthDtos.MfaSetupResponse;
import com.company.hrms.auth.AuthDtos.RefreshRequest;
import com.company.hrms.auth.AuthDtos.RegisterRequest;
import com.company.hrms.auth.AuthDtos.ResetPasswordRequest;
import com.company.hrms.auth.AuthDtos.UpdateBrandingRequest;
import com.company.hrms.auth.AuthDtos.UserProfileResponse;
import com.company.hrms.auth.AuthDtos.VerifyEmailRequest;
import com.company.hrms.auth.AuthDtos.VerifyMfaRequest;
import com.company.hrms.branch.Branch;
import com.company.hrms.branch.BranchRepository;
import com.company.hrms.common.EncryptionService;
import com.company.hrms.common.TokenHashUtils;
import com.company.hrms.company.Company;
import com.company.hrms.company.CompanyRepository;
import com.company.hrms.constants.RoleNames;
import com.company.hrms.exception.BadRequestException;
import com.company.hrms.exception.ConflictException;
import com.company.hrms.exception.UnauthorizedException;
import com.company.hrms.role.Role;
import com.company.hrms.role.TenantRoleBootstrapService;
import com.company.hrms.role.UserRole;
import com.company.hrms.role.UserRoleRepository;
import com.company.hrms.security.CustomUserDetails;
import com.company.hrms.security.CustomUserDetailsService;
import com.company.hrms.security.JwtService;
import com.company.hrms.security.SecurityUtils;
import com.company.hrms.subscription.SubscriptionPlan;
import com.company.hrms.subscription.SubscriptionPlanRepository;
import com.company.hrms.subscription.TenantSubscription;
import com.company.hrms.subscription.TenantSubscriptionRepository;
import com.company.hrms.tenant.Tenant;
import com.company.hrms.tenant.TenantRepository;
import com.company.hrms.tenant.TenantStatus;
import com.company.hrms.user.User;
import com.company.hrms.user.UserRepository;
import com.company.hrms.user.UserStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final TenantRepository tenantRepository;
    private final SubscriptionPlanRepository planRepository;
    private final TenantSubscriptionRepository subscriptionRepository;
    private final CompanyRepository companyRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final TenantRoleBootstrapService roleBootstrapService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final EncryptionService encryptionService;
    private final TotpService totpService;
    private final AuditService auditService;

    private final long refreshExpirationMs;
    private final int maxFailedAttempts;
    private final int lockMinutes;

    public AuthService(
            TenantRepository tenantRepository,
            SubscriptionPlanRepository planRepository,
            TenantSubscriptionRepository subscriptionRepository,
            CompanyRepository companyRepository,
            BranchRepository branchRepository,
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            TenantRoleBootstrapService roleBootstrapService,
            RefreshTokenRepository refreshTokenRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            EmailVerificationTokenRepository emailVerificationTokenRepository,
            LoginHistoryRepository loginHistoryRepository,
            CustomUserDetailsService userDetailsService,
            JwtService jwtService,
            PasswordEncoder passwordEncoder,
            EncryptionService encryptionService,
            TotpService totpService,
            AuditService auditService,
            @Value("${app.jwt.refresh-token-expiration-ms}") long refreshExpirationMs,
            @Value("${app.security.max-failed-login-attempts:5}") int maxFailedAttempts,
            @Value("${app.security.account-lock-minutes:15}") int lockMinutes
    ) {
        this.tenantRepository = tenantRepository;
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.companyRepository = companyRepository;
        this.branchRepository = branchRepository;
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.roleBootstrapService = roleBootstrapService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.encryptionService = encryptionService;
        this.totpService = totpService;
        this.auditService = auditService;
        this.refreshExpirationMs = refreshExpirationMs;
        this.maxFailedAttempts = maxFailedAttempts;
        this.lockMinutes = lockMinutes;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, String ipAddress, String userAgent) {
        String normalizedCode = request.tenantCode().trim().toUpperCase(Locale.ROOT);
        if (tenantRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new ConflictException("Tenant code '" + normalizedCode + "' is already registered");
        }

        String planCode = (request.planCode() == null || request.planCode().isBlank())
                ? "STARTER"
                : request.planCode().trim().toUpperCase(Locale.ROOT);
        SubscriptionPlan plan = planRepository.findByCodeIgnoreCaseAndActiveTrue(planCode)
                .orElseThrow(() -> new BadRequestException("Invalid subscription plan: " + planCode));

        Tenant tenant = new Tenant();
        tenant.setName(request.organizationName().trim());
        tenant.setCode(normalizedCode);
        tenant.setPrimaryEmail(request.email().trim().toLowerCase(Locale.ROOT));
        tenant.setPrimaryPhone(request.phone());
        tenant.setStatus(TenantStatus.TRIAL);
        if (request.logoDataUrl() != null && !request.logoDataUrl().isBlank()) {
            validateLogoDataUrl(request.logoDataUrl());
            tenant.setLogoDataUrl(request.logoDataUrl().trim());
        }
        if (request.brandPrimaryColor() != null && !request.brandPrimaryColor().isBlank()) {
            tenant.setBrandPrimaryColor(request.brandPrimaryColor().trim());
        }
        if (request.brandSecondaryColor() != null && !request.brandSecondaryColor().isBlank()) {
            tenant.setBrandSecondaryColor(request.brandSecondaryColor().trim());
        }
        Tenant savedTenant = tenantRepository.save(tenant);

        TenantSubscription subscription = new TenantSubscription();
        subscription.setTenantId(savedTenant.getId());
        subscription.setPlanId(plan.getId());
        String billingCycle = "ANNUAL".equalsIgnoreCase(request.billingCycle()) ? "ANNUAL" : "MONTHLY";
        subscription.setBillingCycle(billingCycle);
        subscription.setStatus("TRIAL");
        LocalDate today = LocalDate.now();
        subscription.setStartDate(today);
        subscription.setTrialEndsAt(today.plusDays(plan.getTrialDays()));
        subscription.setEndDate(today.plusDays(plan.getTrialDays()));
        subscriptionRepository.save(subscription);

        Company company = new Company();
        company.setTenantId(savedTenant.getId());
        company.setCompanyCode(normalizedCode + "-HQ");
        company.setName(savedTenant.getName());
        company.setLegalName(savedTenant.getName());
        Company savedCompany = companyRepository.save(company);

        Branch headOffice = new Branch();
        headOffice.setTenantId(savedTenant.getId());
        headOffice.setCompanyId(savedCompany.getId());
        headOffice.setBranchCode("HO");
        headOffice.setName("Head Office");
        headOffice.setHeadOffice(true);
        branchRepository.save(headOffice);

        Map<String, Role> roles = roleBootstrapService.provisionDefaultRolesForTenant(savedTenant.getId());
        Role ownerRole = roles.get(RoleNames.ORGANIZATION_OWNER);

        User owner = new User();
        owner.setTenantId(savedTenant.getId());
        owner.setUsername(buildUniqueUsername(request.email()));
        owner.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
        owner.setPasswordHash(passwordEncoder.encode(request.password()));
        owner.setFullName(request.adminFullName().trim());
        owner.setPhone(request.phone());
        owner.setStatus(UserStatus.ACTIVE);
        owner.setEmailVerified(false);
        User savedUser = userRepository.save(owner);

        UserRole userRole = new UserRole();
        userRole.setTenantId(savedTenant.getId());
        userRole.setUserId(savedUser.getId());
        userRole.setRole(ownerRole);
        userRoleRepository.save(userRole);

        createEmailVerificationToken(savedTenant.getId(), savedUser.getId());

        auditService.recordForTenant(
                savedTenant.getId(),
                savedUser.getId(),
                "TENANT_REGISTERED",
                "Tenant",
                String.valueOf(savedTenant.getId()),
                "Registered tenant " + savedTenant.getCode() + " on plan " + plan.getCode(),
                ipAddress
        );

        CustomUserDetails principal = userDetailsService.buildPrincipal(savedTenant, savedUser);
        return issueTokens(principal, savedUser, ipAddress, userAgent);
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress, String userAgent) {
        String normalizedCode = request.tenantCode().trim().toUpperCase(Locale.ROOT);
        Tenant tenant = tenantRepository.findByCodeIgnoreCaseAndDeletedFalse(normalizedCode)
                .orElseThrow(() -> new UnauthorizedException("Invalid tenant code or credentials"));

        if (tenant.getStatus() == TenantStatus.SUSPENDED || tenant.getStatus() == TenantStatus.CANCELLED) {
            throw new UnauthorizedException("Organization workspace is suspended or cancelled");
        }
        if (tenant.getStatus() == TenantStatus.PENDING_APPROVAL) {
            throw new UnauthorizedException("Organization workspace is pending SaaS approval");
        }

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByTenantIdAndEmailIgnoreCaseAndDeletedFalse(tenant.getId(), normalizedEmail)
                .orElse(null);

        if (user == null) {
            recordLoginAttempt(tenant.getId(), null, normalizedEmail, ipAddress, userAgent, "FAILED", "USER_NOT_FOUND");
            throw new UnauthorizedException("Invalid tenant code or credentials");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            recordLoginAttempt(tenant.getId(), user.getId(), normalizedEmail, ipAddress, userAgent, "LOCKED", "ACCOUNT_LOCKED");
            throw new UnauthorizedException("Account is temporarily locked due to failed login attempts");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            recordLoginAttempt(tenant.getId(), user.getId(), normalizedEmail, ipAddress, userAgent, "FAILED", "USER_INACTIVE");
            throw new UnauthorizedException("User account is not active");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            handleFailedPassword(user);
            recordLoginAttempt(tenant.getId(), user.getId(), normalizedEmail, ipAddress, userAgent, "FAILED", "BAD_PASSWORD");
            throw new UnauthorizedException("Invalid tenant code or credentials");
        }

        if (user.isMfaEnabled()) {
            String secret = encryptionService.decrypt(user.getMfaSecretEncrypted());
            if (request.mfaCode() == null || !totpService.verifyCode(secret, request.mfaCode())) {
                recordLoginAttempt(tenant.getId(), user.getId(), normalizedEmail, ipAddress, userAgent, "MFA_REQUIRED", "INVALID_OR_MISSING_MFA");
                throw new UnauthorizedException("Valid 6-digit MFA code is required");
            }
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        recordLoginAttempt(tenant.getId(), user.getId(), normalizedEmail, ipAddress, userAgent, "SUCCESS", null);
        CustomUserDetails principal = userDetailsService.buildPrincipal(tenant, user);
        return issueTokens(principal, user, ipAddress, userAgent);
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest request, String ipAddress, String userAgent) {
        String tokenHash = TokenHashUtils.sha256(request.refreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (existing.isRevoked()) {
            // Token reuse detected — revoke entire family immediately.
            refreshTokenRepository.revokeFamily(existing.getTokenFamily(), Instant.now());
            throw new UnauthorizedException("Refresh token reuse detected; session revoked");
        }

        if (existing.getExpiresAt().isBefore(Instant.now())) {
            existing.setRevoked(true);
            existing.setRevokedAt(Instant.now());
            refreshTokenRepository.save(existing);
            throw new UnauthorizedException("Refresh token has expired");
        }

        CustomUserDetails principal = userDetailsService.loadUserByTenantAndId(existing.getTenantId(), existing.getUserId());
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(existing.getUserId(), existing.getTenantId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        String rawNewRefresh = TokenHashUtils.generateOpaqueToken();
        String newHash = TokenHashUtils.sha256(rawNewRefresh);

        existing.setRevoked(true);
        existing.setRevokedAt(Instant.now());
        existing.setReplacedByTokenHash(newHash);
        refreshTokenRepository.save(existing);

        saveRefreshToken(principal.getTenantId(), user.getId(), newHash, existing.getTokenFamily(), ipAddress, userAgent);

        String accessToken = jwtService.generateAccessToken(principal);
        return new AuthResponse(
                accessToken,
                rawNewRefresh,
                "Bearer",
                jwtService.getAccessTokenExpirationSeconds(),
                toProfile(principal, user)
        );
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String hash = TokenHashUtils.sha256(rawRefreshToken);
        refreshTokenRepository.findByTokenHash(hash).ifPresent(rt -> {
            rt.setRevoked(true);
            rt.setRevokedAt(Instant.now());
            refreshTokenRepository.save(rt);
        });
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        tenantRepository.findByCodeIgnoreCaseAndDeletedFalse(request.tenantCode().trim().toUpperCase(Locale.ROOT))
                .flatMap(t -> userRepository.findByTenantIdAndEmailIgnoreCaseAndDeletedFalse(
                        t.getId(), request.email().trim().toLowerCase(Locale.ROOT)))
                .ifPresent(user -> {
                    String rawToken = TokenHashUtils.generateOpaqueToken();
                    PasswordResetToken prt = new PasswordResetToken();
                    prt.setTenantId(user.getTenantId());
                    prt.setUserId(user.getId());
                    prt.setTokenHash(TokenHashUtils.sha256(rawToken));
                    prt.setExpiresAt(Instant.now().plus(1, ChronoUnit.HOURS));
                    passwordResetTokenRepository.save(prt);
                    log.debug("Password reset token generated for userId={} (email delivery hook)", user.getId());
                });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository
                .findByTokenHash(TokenHashUtils.sha256(request.token()))
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (resetToken.getUsedAt() != null || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has already been used or expired");
        }

        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(resetToken.getUserId(), resetToken.getTenantId())
                .orElseThrow(() -> new BadRequestException("User account not found"));

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);
        refreshTokenRepository.revokeAllForUser(user.getId(), Instant.now());
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {
        EmailVerificationToken token = emailVerificationTokenRepository
                .findByTokenHash(TokenHashUtils.sha256(request.token()))
                .orElseThrow(() -> new BadRequestException("Invalid email verification token"));

        if (token.getVerifiedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Email verification token has already been used or expired");
        }

        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(token.getUserId(), token.getTenantId())
                .orElseThrow(() -> new BadRequestException("User account not found"));
        user.setEmailVerified(true);
        userRepository.save(user);

        token.setVerifiedAt(Instant.now());
        emailVerificationTokenRepository.save(token);
    }

    @Transactional
    public MfaSetupResponse enableMfa() {
        CustomUserDetails principal = SecurityUtils.requireCurrentUser();
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(principal.getUserId(), principal.getTenantId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        String secret = totpService.generateSecret();
        user.setMfaSecretEncrypted(encryptionService.encrypt(secret));
        userRepository.save(user);

        String uri = totpService.buildOtpAuthUri("HRMS-SaaS", user.getEmail(), secret);
        return new MfaSetupResponse(secret, uri);
    }

    @Transactional
    public void verifyMfa(VerifyMfaRequest request) {
        CustomUserDetails principal = SecurityUtils.requireCurrentUser();
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(principal.getUserId(), principal.getTenantId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (user.getMfaSecretEncrypted() == null) {
            throw new BadRequestException("MFA setup has not been initiated");
        }
        String secret = encryptionService.decrypt(user.getMfaSecretEncrypted());
        if (!totpService.verifyCode(secret, request.code())) {
            throw new BadRequestException("Invalid MFA verification code");
        }
        user.setMfaEnabled(true);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentProfile() {
        CustomUserDetails principal = SecurityUtils.requireCurrentUser();
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(principal.getUserId(), principal.getTenantId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        return toProfile(principal, user);
    }

    @Transactional
    public UserProfileResponse updateBranding(UpdateBrandingRequest request) {
        CustomUserDetails principal = SecurityUtils.requireCurrentUser();
        Tenant tenant = tenantRepository.findByIdAndDeletedFalse(principal.getTenantId())
                .orElseThrow(() -> new BadRequestException("Tenant workspace not found"));
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(principal.getUserId(), principal.getTenantId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (request.logoDataUrl() != null) {
            String trimmed = request.logoDataUrl().trim();
            if (trimmed.isEmpty()) {
                tenant.setLogoDataUrl(null);
            } else {
                validateLogoDataUrl(trimmed);
                tenant.setLogoDataUrl(trimmed);
            }
        }
        if (request.brandPrimaryColor() != null && !request.brandPrimaryColor().isBlank()) {
            tenant.setBrandPrimaryColor(request.brandPrimaryColor().trim());
        }
        if (request.brandSecondaryColor() != null && !request.brandSecondaryColor().isBlank()) {
            tenant.setBrandSecondaryColor(request.brandSecondaryColor().trim());
        }
        Tenant saved = tenantRepository.save(tenant);
        auditService.record("TENANT_BRANDING_UPDATED", "Tenant", String.valueOf(saved.getId()), "Updated company logo and brand colors");
        return toProfile(principal, user, saved);
    }

    private AuthResponse issueTokens(CustomUserDetails principal, User user, String ipAddress, String userAgent) {
        String accessToken = jwtService.generateAccessToken(principal);
        String rawRefreshToken = TokenHashUtils.generateOpaqueToken();
        String refreshHash = TokenHashUtils.sha256(rawRefreshToken);
        String family = UUID.randomUUID().toString();

        saveRefreshToken(principal.getTenantId(), user.getId(), refreshHash, family, ipAddress, userAgent);

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationSeconds(),
                toProfile(principal, user)
        );
    }

    private void saveRefreshToken(
            Long tenantId, Long userId, String tokenHash, String family, String ipAddress, String userAgent) {
        RefreshToken rt = new RefreshToken();
        rt.setTenantId(tenantId);
        rt.setUserId(userId);
        rt.setTokenHash(tokenHash);
        rt.setTokenFamily(family);
        rt.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        rt.setCreatedIp(ipAddress);
        rt.setUserAgent(userAgent != null && userAgent.length() > 300 ? userAgent.substring(0, 300) : userAgent);
        refreshTokenRepository.save(rt);
    }

    private void handleFailedPassword(User user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);
        if (attempts >= maxFailedAttempts) {
            user.setLockedUntil(Instant.now().plus(lockMinutes, ChronoUnit.MINUTES));
        }
        userRepository.save(user);
    }

    private void recordLoginAttempt(
            Long tenantId, Long userId, String email, String ip, String ua, String outcome, String reason) {
        LoginHistory lh = new LoginHistory();
        lh.setTenantId(tenantId);
        lh.setUserId(userId);
        lh.setEmail(email);
        lh.setIpAddress(ip);
        lh.setUserAgent(ua != null && ua.length() > 300 ? ua.substring(0, 300) : ua);
        lh.setOutcome(outcome);
        lh.setFailureReason(reason);
        loginHistoryRepository.save(lh);
    }

    private void createEmailVerificationToken(Long tenantId, Long userId) {
        String rawToken = TokenHashUtils.generateOpaqueToken();
        EmailVerificationToken evt = new EmailVerificationToken();
        evt.setTenantId(tenantId);
        evt.setUserId(userId);
        evt.setTokenHash(TokenHashUtils.sha256(rawToken));
        evt.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
        emailVerificationTokenRepository.save(evt);
    }

    private String buildUniqueUsername(String email) {
        String local = email.trim().toLowerCase(Locale.ROOT).split("@")[0].replaceAll("[^a-z0-9._-]", "");
        return local.isEmpty() ? "owner" : local;
    }

    private void validateLogoDataUrl(String dataUrl) {
        if (!dataUrl.startsWith("data:image/")) {
            throw new BadRequestException("Company logo must be a valid image data URL");
        }
    }

    private UserProfileResponse toProfile(CustomUserDetails principal, User user) {
        Tenant tenant = tenantRepository.findByIdAndDeletedFalse(principal.getTenantId()).orElse(null);
        return toProfile(principal, user, tenant);
    }

    private UserProfileResponse toProfile(CustomUserDetails principal, User user, Tenant tenant) {
        String tenantName = tenant != null ? tenant.getName() : principal.getTenantCode();
        String logoDataUrl = tenant != null ? tenant.getLogoDataUrl() : null;
        String primary = tenant != null ? tenant.getBrandPrimaryColor() : "#14a38b";
        String secondary = tenant != null ? tenant.getBrandSecondaryColor() : "#0f766e";
        return new UserProfileResponse(
                user.getId(),
                principal.getTenantId(),
                principal.getTenantCode(),
                tenantName,
                logoDataUrl,
                primary,
                secondary,
                user.getEmail(),
                user.getFullName(),
                user.isEmailVerified(),
                user.isMfaEnabled(),
                principal.getRoleCodes(),
                principal.getPermissionCodes(),
                principal.getScopedCompanyIds(),
                principal.getScopedBranchIds()
        );
    }
}
