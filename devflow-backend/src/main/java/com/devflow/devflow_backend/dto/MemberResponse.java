package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.Role;

public record MemberResponse(Long userId, String name, String email, Role role) {}