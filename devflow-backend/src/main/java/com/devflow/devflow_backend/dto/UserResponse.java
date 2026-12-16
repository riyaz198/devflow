package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.Role;

public record UserResponse(Long id, String name, String email, Role role) {}