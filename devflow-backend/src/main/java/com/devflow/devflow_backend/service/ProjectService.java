package com.devflow.devflow_backend.service;

import com.devflow.devflow_backend.dto.CreateProjectRequest;
import com.devflow.devflow_backend.dto.ProjectResponse;
import com.devflow.devflow_backend.entity.Project;
import com.devflow.devflow_backend.entity.Role;
import com.devflow.devflow_backend.entity.User;
import com.devflow.devflow_backend.entity.WorkspaceMember;
import com.devflow.devflow_backend.repository.ProjectRepository;
import com.devflow.devflow_backend.repository.UserRepository;
import com.devflow.devflow_backend.repository.WorkspaceMemberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    public ProjectService(ProjectRepository projectRepository,
                          WorkspaceMemberRepository memberRepository,
                          UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ProjectResponse create(String email, Long workspaceId, CreateProjectRequest request) {
        WorkspaceMember member = requireMember(email, workspaceId);

        if (member.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can create projects");
        }

        Project project = new Project();
        project.setName(request.name());
        project.setDescription(request.description());
        project.setWorkspace(member.getWorkspace());
        project.setCreatedBy(member.getUser());

        return toResponse(projectRepository.save(project));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> list(String email, Long workspaceId) {
        requireMember(email, workspaceId);
        return projectRepository.findByWorkspaceId(workspaceId).stream()
                .map(this::toResponse)
                .toList();
    }

    private WorkspaceMember requireMember(String email, Long workspaceId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        return memberRepository.findByWorkspaceIdAndUserId(workspaceId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "You are not a member of this workspace"));
    }

    private ProjectResponse toResponse(Project p) {
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(), p.getWorkspace().getId());
    }
}