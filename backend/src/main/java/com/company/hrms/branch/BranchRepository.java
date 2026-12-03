package com.company.hrms.branch;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BranchRepository extends JpaRepository<Branch, Long> {
    Page<Branch> findByTenantIdAndDeletedFalse(Long tenantId, Pageable pageable);

    Page<Branch> findByTenantIdAndCompanyIdAndDeletedFalse(Long tenantId, Long companyId, Pageable pageable);

    Optional<Branch> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    boolean existsByTenantIdAndCompanyIdAndBranchCodeIgnoreCaseAndDeletedFalse(
            Long tenantId, Long companyId, String branchCode);
}
