package com.company.hrms.tenant;

import com.company.hrms.audit.AuditLog;
import com.company.hrms.audit.AuditLogRepository;
import com.company.hrms.audit.AuditService;
import com.company.hrms.constants.PermissionCodes;
import com.company.hrms.exception.BadRequestException;
import com.company.hrms.exception.ResourceNotFoundException;
import com.company.hrms.pagination.PaginationUtils;
import com.company.hrms.response.ApiResponse;
import com.company.hrms.response.PageResponse;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/super-admin")
public class SuperAdminTenantController {

    private final TenantRepository tenantRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;

    public SuperAdminTenantController(
            TenantRepository tenantRepository,
            AuditLogRepository auditLogRepository,
            AuditService auditService
    ) {
        this.tenantRepository = tenantRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditService = auditService;
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_TENANT_VIEW + "')")
    public ApiResponse<PlatformDashboardSummary> dashboard() {
        long total = tenantRepository.count();
        long active = tenantRepository.findByDeletedFalseAndStatus(
                TenantStatus.ACTIVE, PaginationUtils.of(0, 1, Sort.unsorted())).getTotalElements();
        long trial = tenantRepository.findByDeletedFalseAndStatus(
                TenantStatus.TRIAL, PaginationUtils.of(0, 1, Sort.unsorted())).getTotalElements();
        long suspended = tenantRepository.findByDeletedFalseAndStatus(
                TenantStatus.SUSPENDED, PaginationUtils.of(0, 1, Sort.unsorted())).getTotalElements();
        long pending = tenantRepository.findByDeletedFalseAndStatus(
                TenantStatus.PENDING_APPROVAL, PaginationUtils.of(0, 1, Sort.unsorted())).getTotalElements();
        return ApiResponse.ok(new PlatformDashboardSummary(total, active, trial, suspended, pending));
    }

    @GetMapping("/tenants")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_TENANT_VIEW + "')")
    public ApiResponse<PageResponse<TenantSummary>> listTenants(
            @RequestParam(required = false) TenantStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var pageable = PaginationUtils.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Tenant> tenants = status == null
                ? tenantRepository.findByDeletedFalse(pageable)
                : tenantRepository.findByDeletedFalseAndStatus(status, pageable);
        return ApiResponse.ok(PageResponse.from(tenants, this::toSummary));
    }

    @PostMapping("/tenants/{id}/approve")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_TENANT_MANAGE + "')")
    @Transactional
    public ApiResponse<TenantSummary> approveTenant(@PathVariable Long id) {
        return ApiResponse.ok("Tenant approved and activated", changeStatus(id, TenantStatus.ACTIVE, "TENANT_APPROVED"));
    }

    @PostMapping("/tenants/{id}/suspend")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_TENANT_MANAGE + "')")
    @Transactional
    public ApiResponse<TenantSummary> suspendTenant(@PathVariable Long id) {
        return ApiResponse.ok("Tenant suspended", changeStatus(id, TenantStatus.SUSPENDED, "TENANT_SUSPENDED"));
    }

    @PostMapping("/tenants/{id}/activate")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_TENANT_MANAGE + "')")
    @Transactional
    public ApiResponse<TenantSummary> activateTenant(@PathVariable Long id) {
        return ApiResponse.ok("Tenant activated", changeStatus(id, TenantStatus.ACTIVE, "TENANT_ACTIVATED"));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAuthority('" + PermissionCodes.PLATFORM_AUDIT_VIEW + "')")
    public ApiResponse<PageResponse<AuditLogSummary>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        Page<AuditLog> logs = auditLogRepository.findAllByOrderByCreatedAtDesc(PaginationUtils.of(page, size, Sort.unsorted()));
        return ApiResponse.ok(PageResponse.from(logs, l -> new AuditLogSummary(
                l.getId(), l.getTenantId(), l.getUserId(), l.getAction(), l.getEntityName(), l.getEntityId(), l.getDetails(), l.getCreatedAt()
        )));
    }

    private TenantSummary changeStatus(Long id, TenantStatus targetStatus, String auditAction) {
        Tenant tenant = tenantRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
        if (tenant.isPlatformTenant()) {
            throw new BadRequestException("Platform tenant status cannot be modified");
        }
        tenant.setStatus(targetStatus);
        Tenant saved = tenantRepository.save(tenant);
        auditService.record(auditAction, "Tenant", String.valueOf(saved.getId()), "Changed status to " + targetStatus);
        return toSummary(saved);
    }

    private TenantSummary toSummary(Tenant t) {
        return new TenantSummary(
                t.getId(),
                t.getCode(),
                t.getName(),
                t.getStatus(),
                t.getPrimaryEmail(),
                t.getPrimaryPhone(),
                t.getCountryCode(),
                t.getTimezone(),
                t.isPlatformTenant(),
                t.getCreatedAt()
        );
    }

    public record PlatformDashboardSummary(long totalTenants, long activeTenants, long trialTenants, long suspendedTenants, long pendingTenants) {}

    public record TenantSummary(
            Long id,
            String code,
            String name,
            TenantStatus status,
            String primaryEmail,
            String primaryPhone,
            String countryCode,
            String timezone,
            boolean platformTenant,
            Instant createdAt
    ) {}

    public record AuditLogSummary(
            Long id,
            Long tenantId,
            Long userId,
            String action,
            String entityName,
            String entityId,
            String details,
            Instant createdAt
    ) {}
}
