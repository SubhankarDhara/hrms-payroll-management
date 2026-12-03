package com.company.hrms.subscription;

import com.company.hrms.exception.ResourceNotFoundException;
import com.company.hrms.response.ApiResponse;
import com.company.hrms.security.SecurityUtils;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/subscriptions")
public class SubscriptionController {

    private final SubscriptionPlanRepository planRepository;
    private final TenantSubscriptionRepository subscriptionRepository;

    public SubscriptionController(
            SubscriptionPlanRepository planRepository,
            TenantSubscriptionRepository subscriptionRepository
    ) {
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
    }

    @GetMapping("/plans")
    public ApiResponse<List<PlanSummary>> listPlans() {
        List<PlanSummary> plans = planRepository.findByActiveTrueOrderByMonthlyPriceAsc()
                .stream()
                .map(p -> new PlanSummary(
                        p.getId(),
                        p.getCode(),
                        p.getName(),
                        p.getDescription(),
                        p.getMonthlyPrice(),
                        p.getAnnualPrice(),
                        p.getCurrency(),
                        p.getEmployeeLimit(),
                        p.getTrialDays(),
                        p.isCustom()
                ))
                .toList();
        return ApiResponse.ok(plans);
    }

    @GetMapping("/current")
    public ApiResponse<CurrentSubscriptionSummary> currentSubscription() {
        Long tenantId = SecurityUtils.requireTenantId();
        TenantSubscription sub = subscriptionRepository.findTopByTenantIdOrderByIdDesc(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("No active subscription found for tenant"));
        SubscriptionPlan plan = planRepository.findById(sub.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        return ApiResponse.ok(new CurrentSubscriptionSummary(
                sub.getId(),
                plan.getCode(),
                plan.getName(),
                sub.getBillingCycle(),
                sub.getStatus(),
                sub.getStartDate(),
                sub.getEndDate(),
                sub.getTrialEndsAt(),
                sub.isAutoRenew(),
                plan.getEmployeeLimit()
        ));
    }

    public record PlanSummary(
            Long id,
            String code,
            String name,
            String description,
            BigDecimal monthlyPrice,
            BigDecimal annualPrice,
            String currency,
            Integer employeeLimit,
            int trialDays,
            boolean custom
    ) {}

    public record CurrentSubscriptionSummary(
            Long subscriptionId,
            String planCode,
            String planName,
            String billingCycle,
            String status,
            LocalDate startDate,
            LocalDate endDate,
            LocalDate trialEndsAt,
            boolean autoRenew,
            Integer employeeLimit
    ) {}
}
