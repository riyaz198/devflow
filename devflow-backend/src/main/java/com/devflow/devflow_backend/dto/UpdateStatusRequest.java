package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull TaskStatus status) {}