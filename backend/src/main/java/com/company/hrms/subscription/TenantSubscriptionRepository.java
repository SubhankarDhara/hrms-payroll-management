package com.company.hrms.subscription;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantSubscriptionRepository extends JpaRepository<TenantSubscription, Long> {
    Optional<TenantSubscription> findTopByTenantIdOrderByIdDesc(Long tenantId);
}
