package com.company.hrms.permission;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionRepository extends JpaRepository<Permission, Long> {
    List<Permission> findByPermissionCodeIn(Collection<String> codes);

    List<Permission> findAllByOrderByModuleNameAscActionNameAsc();
}
