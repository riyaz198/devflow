package com.devflow.devflow_backend.controller;

import com.devflow.devflow_backend.dto.DashboardResponse;
import com.devflow.devflow_backend.service.DashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public DashboardResponse get(@PathVariable Long workspaceId, Authentication authentication) {
        return dashboardService.get(authentication.getName(), workspaceId);
    }
}