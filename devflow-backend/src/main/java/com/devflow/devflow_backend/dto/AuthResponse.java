package com.devflow.devflow_backend.dto;

public record AuthResponse(String token, UserResponse user) {}