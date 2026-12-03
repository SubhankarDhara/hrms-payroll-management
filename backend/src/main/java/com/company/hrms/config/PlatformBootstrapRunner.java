package com.company.hrms.config;

import com.company.hrms.constants.RoleNames;
import com.company.hrms.permission.Permission;
import com.company.hrms.permission.PermissionRepository;
import com.company.hrms.role.Role;
import com.company.hrms.role.RoleRepository;
import com.company.hrms.role.UserRole;
import com.company.hrms.role.UserRoleRepository;
import com.company.hrms.tenant.Tenant;
import com.company.hrms.tenant.TenantRepository;
import com.company.hrms.tenant.TenantStatus;
import com.company.hrms.user.User;
import com.company.hrms.user.UserRepository;
import com.company.hrms.user.UserStatus;
import java.util.HashSet;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotently seeds the SaaS platform tenant and Super Admin account on startup when enabled.
 */
@Component
public class PlatformBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(PlatformBootstrapRunner.class);
    public static final String PLATFORM_TENANT_CODE = "PLATFORM";

    private final TenantRepository tenantRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String superAdminEmail;
    private final String superAdminPassword;

    public PlatformBootstrapRunner(
            TenantRepository tenantRepository,
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.security.bootstrap-super-admin.enabled:true}") boolean enabled,
            @Value("${app.security.bootstrap-super-admin.email:superadmin@hrms.local}") String superAdminEmail,
            @Value("${app.security.bootstrap-super-admin.password:Admin@12345}") String superAdminPassword
    ) {
        this.tenantRepository = tenantRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.superAdminEmail = superAdminEmail;
        this.superAdminPassword = superAdminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }

        Tenant platformTenant = tenantRepository.findByCodeIgnoreCaseAndDeletedFalse(PLATFORM_TENANT_CODE)
                .orElseGet(() -> {
                    Tenant t = new Tenant();
                    t.setCode(PLATFORM_TENANT_CODE);
                    t.setName("HRMS SaaS Platform");
                    t.setPrimaryEmail(superAdminEmail);
                    t.setStatus(TenantStatus.ACTIVE);
                    t.setPlatformTenant(true);
                    return tenantRepository.save(t);
                });

        Role superAdminRole = roleRepository
                .findByTenantIdAndRoleCodeAndDeletedFalse(platformTenant.getId(), RoleNames.SUPER_ADMIN)
                .orElseGet(() -> {
                    List<Permission> allPermissions = permissionRepository.findAll();
                    Role role = new Role();
                    role.setTenantId(platformTenant.getId());
                    role.setRoleCode(RoleNames.SUPER_ADMIN);
                    role.setRoleName("SaaS Super Admin");
                    role.setDescription("Complete SaaS platform administration access");
                    role.setSystemRole(true);
                    role.setPermissions(new HashSet<>(allPermissions));
                    return roleRepository.save(role);
                });

        if (!userRepository.existsByTenantIdAndEmailIgnoreCaseAndDeletedFalse(platformTenant.getId(), superAdminEmail)) {
            User admin = new User();
            admin.setTenantId(platformTenant.getId());
            admin.setUsername("superadmin");
            admin.setEmail(superAdminEmail);
            admin.setPasswordHash(passwordEncoder.encode(superAdminPassword));
            admin.setFullName("Platform Super Admin");
            admin.setStatus(UserStatus.ACTIVE);
            admin.setEmailVerified(true);
            User savedAdmin = userRepository.save(admin);

            UserRole assignment = new UserRole();
            assignment.setTenantId(platformTenant.getId());
            assignment.setUserId(savedAdmin.getId());
            assignment.setRole(superAdminRole);
            userRoleRepository.save(assignment);
            log.info("Bootstrapped SaaS Super Admin account for tenant {}", PLATFORM_TENANT_CODE);
        }
    }
}
