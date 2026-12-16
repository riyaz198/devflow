package com.devflow.devflow_backend.controller;

import com.devflow.devflow_backend.dto.CreateProjectRequest;
import com.devflow.devflow_backend.dto.ProjectResponse;
import com.devflow.devflow_backend.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(@PathVariable Long workspaceId,
                                  @Valid @RequestBody CreateProjectRequest request,
                                  Authentication authentication) {
        return projectService.create(authentication.getName(), workspaceId, request);
    }

    @GetMapping
    public List<ProjectResponse> list(@PathVariable Long workspaceId,
                                      Authentication authentication) {
        return projectService.list(authentication.getName(), workspaceId);
    }
}