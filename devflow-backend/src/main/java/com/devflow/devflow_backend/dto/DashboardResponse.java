package com.devflow.devflow_backend.dto;

import java.util.List;

public record DashboardResponse(
        long totalProjects,
        long totalMembers,
        long todo,
        long inProgress,
        long done,
        long overdue,
        List<MemberStats> memberStats
) {}