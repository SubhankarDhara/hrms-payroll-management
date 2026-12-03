package com.company.hrms.role;

import com.company.hrms.constants.RoleNames;
import com.company.hrms.permission.Permission;
import com.company.hrms.permission.PermissionRepository;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provisions default system roles and permission sets for a newly onboarded tenant.
 */
@Service
public class TenantRoleBootstrapService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public TenantRoleBootstrapService(RoleRepository roleRepository, PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    @Transactional
    public Map<String, Role> provisionDefaultRolesForTenant(Long tenantId) {
        List<Permission> allPermissions = permissionRepository.findAll();
        Map<String, Permission> byCode = new HashMap<>();
        for (Permission p : allPermissions) {
            byCode.put(p.getPermissionCode(), p);
        }

        Map<String, Role> created = new HashMap<>();

        created.put(RoleNames.ORGANIZATION_OWNER, createRole(
                tenantId,
                RoleNames.ORGANIZATION_OWNER,
                "Organization Owner",
                "Full administrative access within the organization workspace",
                filterNonPlatform(allPermissions)
        ));

        created.put(RoleNames.COMPANY_ADMIN, createRole(
                tenantId,
                RoleNames.COMPANY_ADMIN,
                "Company Admin",
                "Manage companies, branches, users, roles, and settings",
                pick(byCode, "ORG_VIEW", "ORG_CREATE", "ORG_EDIT", "ORG_DELETE",
                        "USER_VIEW", "USER_CREATE", "USER_EDIT", "USER_DELETE",
                        "ROLE_VIEW", "ROLE_MANAGE", "SETTINGS_VIEW", "SETTINGS_EDIT",
                        "EMPLOYEE_VIEW", "REPORT_VIEW")
        ));

        created.put(RoleNames.HR_MANAGER, createRole(
                tenantId,
                RoleNames.HR_MANAGER,
                "HR Manager",
                "Manage employees, leave approvals, attendance, and HR reports",
                pick(byCode, "ORG_VIEW", "EMPLOYEE_VIEW", "EMPLOYEE_CREATE", "EMPLOYEE_EDIT",
                        "EMPLOYEE_EXPORT", "ATTENDANCE_VIEW", "ATTENDANCE_APPROVE",
                        "LEAVE_VIEW", "LEAVE_APPROVE", "PAYROLL_VIEW", "REPORT_VIEW", "REPORT_EXPORT")
        ));

        created.put(RoleNames.PAYROLL_MANAGER, createRole(
                tenantId,
                RoleNames.PAYROLL_MANAGER,
                "Payroll Manager",
                "Process, approve, and export monthly payroll runs",
                pick(byCode, "EMPLOYEE_VIEW", "ATTENDANCE_VIEW", "LEAVE_VIEW",
                        "PAYROLL_VIEW", "PAYROLL_PROCESS", "PAYROLL_APPROVE", "PAYROLL_EXPORT",
                        "REPORT_VIEW", "REPORT_EXPORT")
        ));

        created.put(RoleNames.MANAGER, createRole(
                tenantId,
                RoleNames.MANAGER,
                "Manager",
                "Team attendance and leave approvals",
                pick(byCode, "EMPLOYEE_VIEW", "ATTENDANCE_VIEW", "ATTENDANCE_APPROVE",
                        "LEAVE_VIEW", "LEAVE_APPROVE", "ESS_PROFILE_VIEW")
        ));

        created.put(RoleNames.EMPLOYEE, createRole(
                tenantId,
                RoleNames.EMPLOYEE,
                "Employee",
                "Employee Self-Service portal access",
                pick(byCode, "ESS_PROFILE_VIEW", "ATTENDANCE_VIEW", "ATTENDANCE_CREATE",
                        "LEAVE_VIEW", "LEAVE_CREATE", "PAYROLL_VIEW")
        ));

        return created;
    }

    private Role createRole(Long tenantId, String code, String name, String description, Set<Permission> permissions) {
        return roleRepository.findByTenantIdAndRoleCodeAndDeletedFalse(tenantId, code)
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setTenantId(tenantId);
                    role.setRoleCode(code);
                    role.setRoleName(name);
                    role.setDescription(description);
                    role.setSystemRole(true);
                    role.setPermissions(permissions);
                    return roleRepository.save(role);
                });
    }

    private Set<Permission> filterNonPlatform(List<Permission> all) {
        Set<Permission> result = new HashSet<>();
        for (Permission p : all) {
            if (!"PLATFORM".equals(p.getModuleName())) {
                result.add(p);
            }
        }
        return result;
    }

    private Set<Permission> pick(Map<String, Permission> byCode, String... codes) {
        Set<Permission> result = new HashSet<>();
        for (String code : codes) {
            Permission p = byCode.get(code);
            if (p != null) {
                result.add(p);
            }
        }
        return result;
    }
}
