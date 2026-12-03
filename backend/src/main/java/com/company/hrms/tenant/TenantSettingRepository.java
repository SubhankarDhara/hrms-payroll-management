package com.company.hrms.tenant;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantSettingRepository extends JpaRepository<TenantSetting, Long> {
    List<TenantSetting> findByTenantId(Long tenantId);

    Optional<TenantSetting> findByTenantIdAndSettingKey(Long tenantId, String settingKey);
}
