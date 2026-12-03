package com.company.hrms.audit;

import com.company.hrms.security.SecurityUtils;
import com.company.hrms.security.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void record(String action, String entityName, String entityId, String details) {
        Long tenantId = TenantContext.getTenantId();
        if (tenantId == null) {
            return;
        }
        recordForTenant(tenantId, SecurityUtils.getCurrentUserId().orElse(null), action, entityName, entityId, details, null);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void recordForTenant(
            Long tenantId,
            Long userId,
            String action,
            String entityName,
            String entityId,
            String details,
            String ipAddress
    ) {
        AuditLog log = new AuditLog();
        log.setTenantId(tenantId);
        log.setUserId(userId);
        log.setAction(action);
        log.setEntityName(entityName);
        log.setEntityId(entityId);
        log.setDetails(details);
        log.setIpAddress(ipAddress);
        auditLogRepository.save(log);
    }
}
