package com.devflow.devflow_backend.controller;

import com.devflow.devflow_backend.dto.CreateWorkspaceRequest;
import com.devflow.devflow_backend.dto.WorkspaceResponse;
import com.devflow.devflow_backend.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkspaceResponse create(@Valid @RequestBody CreateWorkspaceRequest request,
                                    Authentication authentication) {
        return workspaceService.create(authentication.getName(), request);
    }

    @GetMapping
    public List<WorkspaceResponse> listMine(Authentication authentication) {
        return workspaceService.listMine(authentication.getName());
    }
}