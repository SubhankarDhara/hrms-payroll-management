package com.company.hrms.role;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRoleRepository extends JpaRepository<UserRole, Long> {

    @Query("""
            SELECT ur FROM UserRole ur
            JOIN FETCH ur.role r
            LEFT JOIN FETCH r.permissions
            WHERE ur.tenantId = :tenantId AND ur.userId = :userId AND r.deleted = false
            """)
    List<UserRole> findActiveRolesWithPermissions(@Param("tenantId") Long tenantId, @Param("userId") Long userId);

    void deleteByTenantIdAndUserId(Long tenantId, Long userId);
}
