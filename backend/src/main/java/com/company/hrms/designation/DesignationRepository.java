package com.company.hrms.designation;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DesignationRepository extends JpaRepository<Designation, Long> {
    Page<Designation> findByTenantIdAndDeletedFalse(Long tenantId, Pageable pageable);

    Optional<Designation> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    boolean existsByTenantIdAndDesignationCodeIgnoreCaseAndDeletedFalse(Long tenantId, String designationCode);
}
