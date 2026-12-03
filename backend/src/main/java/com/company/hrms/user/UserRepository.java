package com.company.hrms.user;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByTenantIdAndEmailIgnoreCaseAndDeletedFalse(Long tenantId, String email);

    Optional<User> findByIdAndTenantIdAndDeletedFalse(Long id, Long tenantId);

    boolean existsByTenantIdAndEmailIgnoreCaseAndDeletedFalse(Long tenantId, String email);

    boolean existsByTenantIdAndUsernameIgnoreCaseAndDeletedFalse(Long tenantId, String username);

    Page<User> findByTenantIdAndDeletedFalse(Long tenantId, Pageable pageable);
}
