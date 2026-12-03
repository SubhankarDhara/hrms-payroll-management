package com.company.hrms.security;

import java.util.Collection;
import java.util.Set;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class CustomUserDetails implements UserDetails {

    private final Long userId;
    private final Long tenantId;
    private final String tenantCode;
    private final String email;
    private final String passwordHash;
    private final String fullName;
    private final boolean active;
    private final boolean accountNonLocked;
    private final Set<String> roleCodes;
    private final Set<String> permissionCodes;
    private final Set<Long> scopedCompanyIds;
    private final Set<Long> scopedBranchIds;
    private final Collection<? extends GrantedAuthority> authorities;

    public CustomUserDetails(
            Long userId,
            Long tenantId,
            String tenantCode,
            String email,
            String passwordHash,
            String fullName,
            boolean active,
            boolean accountNonLocked,
            Set<String> roleCodes,
            Set<String> permissionCodes,
            Set<Long> scopedCompanyIds,
            Set<Long> scopedBranchIds,
            Collection<? extends GrantedAuthority> authorities
    ) {
        this.userId = userId;
        this.tenantId = tenantId;
        this.tenantCode = tenantCode;
        this.email = email;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.active = active;
        this.accountNonLocked = accountNonLocked;
        this.roleCodes = roleCodes;
        this.permissionCodes = permissionCodes;
        this.scopedCompanyIds = scopedCompanyIds;
        this.scopedBranchIds = scopedBranchIds;
        this.authorities = authorities;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public String getTenantCode() {
        return tenantCode;
    }

    public String getEmail() {
        return email;
    }

    public String getFullName() {
        return fullName;
    }

    public Set<String> getRoleCodes() {
        return roleCodes;
    }

    public Set<String> getPermissionCodes() {
        return permissionCodes;
    }

    public Set<Long> getScopedCompanyIds() {
        return scopedCompanyIds;
    }

    public Set<Long> getScopedBranchIds() {
        return scopedBranchIds;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return accountNonLocked;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }
}
