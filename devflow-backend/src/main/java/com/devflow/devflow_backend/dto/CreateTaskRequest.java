package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.TaskPriority;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record CreateTaskRequest(
        @NotBlank String title,
        String description,
        TaskPriority priority,
        LocalDate dueDate,
        Long assigneeId
) {}