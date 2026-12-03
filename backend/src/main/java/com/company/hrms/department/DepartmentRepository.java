package com.company.hrms.department;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    Page<Department> findByTenantIdAndDeletedFalse(Long tenantId, Pageable pageable);

    Page<Department> findByTenantIdAndCompanyIdAndDeletedFalse(Long tenantId, Long companyId, Pageable pageable);

    Optional<Department> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    boolean existsByTenantIdAndCompanyIdAndDepartmentCodeIgnoreCaseAndDeletedFalse(
            Long tenantId, Long companyId, String departmentCode);
}
