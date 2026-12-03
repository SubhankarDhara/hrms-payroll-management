package com.company.hrms.company;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    Page<Company> findByTenantIdAndDeletedFalse(Long tenantId, Pageable pageable);

    Optional<Company> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    boolean existsByTenantIdAndCompanyCodeIgnoreCaseAndDeletedFalse(Long tenantId, String companyCode);
}
