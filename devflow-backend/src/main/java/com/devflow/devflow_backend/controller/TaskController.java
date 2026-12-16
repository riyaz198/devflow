package com.devflow.devflow_backend.controller;

import com.devflow.devflow_backend.dto.CreateTaskRequest;
import com.devflow.devflow_backend.dto.TaskResponse;
import com.devflow.devflow_backend.dto.UpdateStatusRequest;
import com.devflow.devflow_backend.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping("/projects/{projectId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(@PathVariable Long projectId,
                               @Valid @RequestBody CreateTaskRequest request,
                               Authentication authentication) {
        return taskService.create(authentication.getName(), projectId, request);
    }

    @GetMapping("/projects/{projectId}/tasks")
    public List<TaskResponse> list(@PathVariable Long projectId,
                                   Authentication authentication) {
        return taskService.list(authentication.getName(), projectId);
    }

    @PatchMapping("/tasks/{taskId}/status")
    public TaskResponse updateStatus(@PathVariable Long taskId,
                                     @Valid @RequestBody UpdateStatusRequest request,
                                     Authentication authentication) {
        return taskService.updateStatus(authentication.getName(), taskId, request);
    }
}