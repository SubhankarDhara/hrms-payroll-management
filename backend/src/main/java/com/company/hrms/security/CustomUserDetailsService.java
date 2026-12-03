package com.company.hrms.security;

import com.company.hrms.exception.UnauthorizedException;
import com.company.hrms.permission.Permission;
import com.company.hrms.role.UserRole;
import com.company.hrms.role.UserRoleRepository;
import com.company.hrms.tenant.Tenant;
import com.company.hrms.tenant.TenantRepository;
import com.company.hrms.tenant.TenantStatus;
import com.company.hrms.user.User;
import com.company.hrms.user.UserRepository;
import com.company.hrms.user.UserStatus;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomUserDetailsService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final UserRoleRepository userRoleRepository;

    public CustomUserDetailsService(
            UserRepository userRepository,
            TenantRepository tenantRepository,
            UserRoleRepository userRoleRepository
    ) {
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.userRoleRepository = userRoleRepository;
    }

    @Transactional(readOnly = true)
    public CustomUserDetails loadUserByTenantAndId(Long tenantId, Long userId) {
        Tenant tenant = requireAccessibleTenant(tenantId);
        User user = userRepository.findByIdAndTenantIdAndDeletedFalse(userId, tenantId)
                .orElseThrow(() -> new UnauthorizedException("User account not found"));
        return buildPrincipal(tenant, user);
    }

    @Transactional(readOnly = true)
    public CustomUserDetails buildPrincipal(Tenant tenant, User user) {
        List<UserRole> userRoles = userRoleRepository.findActiveRolesWithPermissions(tenant.getId(), user.getId());
        Set<String> roleCodes = new HashSet<>();
        Set<String> permissionCodes = new HashSet<>();
        Set<Long> companyIds = new HashSet<>();
        Set<Long> branchIds = new HashSet<>();
        Set<GrantedAuthority> authorities = new HashSet<>();

        for (UserRole ur : userRoles) {
            String roleCode = ur.getRole().getRoleCode();
            roleCodes.add(roleCode);
            authorities.add(new SimpleGrantedAuthority("ROLE_" + roleCode));
            if (ur.getCompanyId() != null) {
                companyIds.add(ur.getCompanyId());
            }
            if (ur.getBranchId() != null) {
                branchIds.add(ur.getBranchId());
            }
            for (Permission permission : ur.getRole().getPermissions()) {
                permissionCodes.add(permission.getPermissionCode());
                authorities.add(new SimpleGrantedAuthority(permission.getPermissionCode()));
            }
        }

        boolean active = user.getStatus() == UserStatus.ACTIVE;
        boolean nonLocked = user.getStatus() != UserStatus.LOCKED
                && (user.getLockedUntil() == null || user.getLockedUntil().isBefore(Instant.now()));

        return new CustomUserDetails(
                user.getId(),
                tenant.getId(),
                tenant.getCode(),
                user.getEmail(),
                user.getPasswordHash(),
                user.getFullName(),
                active,
                nonLocked,
                Set.copyOf(roleCodes),
                Set.copyOf(permissionCodes),
                Set.copyOf(companyIds),
                Set.copyOf(branchIds),
                Set.copyOf(authorities)
        );
    }

    private Tenant requireAccessibleTenant(Long tenantId) {
        Tenant tenant = tenantRepository.findByIdAndDeletedFalse(tenantId)
                .orElseThrow(() -> new UnauthorizedException("Tenant not found"));
        if (tenant.getStatus() == TenantStatus.SUSPENDED || tenant.getStatus() == TenantStatus.CANCELLED) {
            throw new UnauthorizedException("Tenant workspace is suspended or cancelled");
        }
        return tenant;
    }
}
