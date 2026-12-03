package com.company.hrms.permission;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "permissions")
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "permission_code", nullable = false, length = 100, unique = true)
    private String permissionCode;

    @Column(name = "module_name", nullable = false, length = 60)
    private String moduleName;

    @Column(name = "action_name", nullable = false, length = 40)
    private String actionName;

    @Column(length = 255)
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() {
        return id;
    }

    public String getPermissionCode() {
        return permissionCode;
    }

    public String getModuleName() {
        return moduleName;
    }

    public String getActionName() {
        return actionName;
    }

    public String getDescription() {
        return description;
    }
}
