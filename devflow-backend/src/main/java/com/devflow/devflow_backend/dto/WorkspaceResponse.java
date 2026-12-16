package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.Role;

public record WorkspaceResponse(Long id, String name, String description, Role myRole) {}