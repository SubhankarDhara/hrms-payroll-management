package com.company.hrms.security;

import com.company.hrms.constants.RoleNames;
import com.company.hrms.exception.ForbiddenException;
import java.util.Optional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {
    private SecurityUtils() {}

    public static Optional<CustomUserDetails> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof CustomUserDetails details) {
            return Optional.of(details);
        }
        return Optional.empty();
    }

    public static CustomUserDetails requireCurrentUser() {
        return getCurrentUser().orElseThrow(() -> new ForbiddenException("Authenticated user required"));
    }

    public static Optional<Long> getCurrentUserId() {
        return getCurrentUser().map(CustomUserDetails::getUserId);
    }

    public static Long requireTenantId() {
        return getCurrentUser()
                .map(CustomUserDetails::getTenantId)
                .orElseGet(TenantContext::requireTenantId);
    }

    public static boolean isSuperAdmin() {
        return getCurrentUser()
                .map(u -> u.getRoleCodes().contains(RoleNames.SUPER_ADMIN))
                .orElse(false);
    }

    public static void assertCompanyAccess(Long companyId) {
        if (companyId == null) {
            return;
        }
        CustomUserDetails user = requireCurrentUser();
        if (user.getScopedCompanyIds().isEmpty()
                || user.getRoleCodes().contains(RoleNames.SUPER_ADMIN)
                || user.getRoleCodes().contains(RoleNames.ORGANIZATION_OWNER)) {
            return;
        }
        if (!user.getScopedCompanyIds().contains(companyId)) {
            throw new ForbiddenException("Access denied for company id " + companyId);
        }
    }
}
