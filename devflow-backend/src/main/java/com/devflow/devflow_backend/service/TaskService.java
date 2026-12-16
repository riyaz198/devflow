package com.devflow.devflow_backend.service;

import com.devflow.devflow_backend.dto.CreateTaskRequest;
import com.devflow.devflow_backend.dto.TaskResponse;
import com.devflow.devflow_backend.dto.UpdateStatusRequest;
import com.devflow.devflow_backend.entity.*;
import com.devflow.devflow_backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository,
                       ProjectRepository projectRepository,
                       WorkspaceMemberRepository memberRepository,
                       UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TaskResponse create(String email, Long projectId, CreateTaskRequest request) {
        Project project = findProject(projectId);
        Long workspaceId = project.getWorkspace().getId();
        WorkspaceMember caller = requireMember(email, workspaceId);

        if (caller.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can create tasks");
        }

        User assignee = null;
        if (request.assigneeId() != null) {
            assignee = memberRepository
                    .findByWorkspaceIdAndUserId(workspaceId, request.assigneeId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Assignee must be a member of this workspace"))
                    .getUser();
        }

        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setPriority(request.priority() != null ? request.priority() : TaskPriority.MEDIUM);
        task.setDueDate(request.dueDate());
        task.setProject(project);
        task.setAssignee(assignee);
        task.setCreatedBy(caller.getUser());

        return toResponse(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(String email, Long projectId) {
        Project project = findProject(projectId);
        requireMember(email, project.getWorkspace().getId());
        return taskRepository.findByProjectIdOrderByIdDesc(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TaskResponse updateStatus(String email, Long taskId, UpdateStatusRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        WorkspaceMember caller = requireMember(email, task.getProject().getWorkspace().getId());

        boolean isAdmin = caller.getRole() == Role.ADMIN;
        boolean isAssignee = task.getAssignee() != null
                && task.getAssignee().getId().equals(caller.getUser().getId());

        if (!isAdmin && !isAssignee) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only an admin or the assigned person can move this task");
        }

        task.setStatus(request.status());
        return toResponse(taskRepository.save(task));
    }

    private Project findProject(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    private WorkspaceMember requireMember(String email, Long workspaceId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        return memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "You are not a member of this workspace"));
    }

    private TaskResponse toResponse(Task t) {
        User a = t.getAssignee();
        return new TaskResponse(
                t.getId(),
                t.getTitle(),
                t.getDescription(),
                t.getStatus(),
                t.getPriority(),
                t.getDueDate(),
                a != null ? a.getId() : null,
                a != null ? a.getName() : null,
                t.getProject().getId());
    }
}