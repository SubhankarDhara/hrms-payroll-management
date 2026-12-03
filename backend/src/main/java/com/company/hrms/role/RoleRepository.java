package com.company.hrms.role;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    @EntityGraph(attributePaths = "permissions")
    Optional<Role> findByTenantIdAndRoleCodeAndDeletedFalse(Long tenantId, String roleCode);

    @EntityGraph(attributePaths = "permissions")
    Optional<Role> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    @EntityGraph(attributePaths = "permissions")
    List<Role> findByTenantIdAndDeletedFalseOrderByRoleNameAsc(Long tenantId);
}
