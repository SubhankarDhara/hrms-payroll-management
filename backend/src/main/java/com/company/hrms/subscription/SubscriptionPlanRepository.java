package com.company.hrms.subscription;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Long> {
    Optional<SubscriptionPlan> findByCodeIgnoreCaseAndActiveTrue(String code);

    List<SubscriptionPlan> findByActiveTrueOrderByMonthlyPriceAsc();
}
