package com.devflow.devflow_backend.service;

import com.devflow.devflow_backend.dto.DashboardResponse;
import com.devflow.devflow_backend.dto.MemberStats;
import com.devflow.devflow_backend.entity.Task;
import com.devflow.devflow_backend.entity.TaskStatus;
import com.devflow.devflow_backend.entity.User;
import com.devflow.devflow_backend.entity.WorkspaceMember;
import com.devflow.devflow_backend.repository.ProjectRepository;
import com.devflow.devflow_backend.repository.TaskRepository;
import com.devflow.devflow_backend.repository.UserRepository;
import com.devflow.devflow_backend.repository.WorkspaceMemberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    public DashboardService(TaskRepository taskRepository,
                            ProjectRepository projectRepository,
                            WorkspaceMemberRepository memberRepository,
                            UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse get(String email, Long workspaceId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "You are not a member of this workspace"));

        List<Task> tasks = taskRepository.findByProjectWorkspaceId(workspaceId);
        List<WorkspaceMember> members = memberRepository.findByWorkspaceId(workspaceId);
        LocalDate today = LocalDate.now();

        long overdue = tasks.stream()
                .filter(t -> t.getStatus() != TaskStatus.DONE
                        && t.getDueDate() != null
                        && t.getDueDate().isBefore(today))
                .count();

        List<MemberStats> stats = members.stream()
                .map(m -> {
                    Long userId = m.getUser().getId();
                    List<Task> mine = tasks.stream()
                            .filter(t -> t.getAssignee() != null
                                    && t.getAssignee().getId().equals(userId))
                            .toList();
                    return new MemberStats(
                            userId,
                            m.getUser().getName(),
                            count(mine, TaskStatus.TODO),
                            count(mine, TaskStatus.IN_PROGRESS),
                            count(mine, TaskStatus.DONE));
                })
                .toList();

        return new DashboardResponse(
                projectRepository.countByWorkspaceId(workspaceId),
                members.size(),
                count(tasks, TaskStatus.TODO),
                count(tasks, TaskStatus.IN_PROGRESS),
                count(tasks, TaskStatus.DONE),
                overdue,
                stats);
    }

    private long count(List<Task> tasks, TaskStatus status) {
        return tasks.stream().filter(t -> t.getStatus() == status).count();
    }
}