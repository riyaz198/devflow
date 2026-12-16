package com.devflow.devflow_backend.dto;

import com.devflow.devflow_backend.entity.TaskPriority;
import com.devflow.devflow_backend.entity.TaskStatus;

import java.time.LocalDate;

public record TaskResponse(
        Long id,
        String title,
        String description,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueDate,
        Long assigneeId,
        String assigneeName,
        Long projectId
) {}