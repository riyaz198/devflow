package com.devflow.devflow_backend.service;

import com.devflow.devflow_backend.dto.CreateWorkspaceRequest;
import com.devflow.devflow_backend.dto.WorkspaceResponse;
import com.devflow.devflow_backend.entity.Role;
import com.devflow.devflow_backend.entity.User;
import com.devflow.devflow_backend.entity.Workspace;
import com.devflow.devflow_backend.entity.WorkspaceMember;
import com.devflow.devflow_backend.repository.UserRepository;
import com.devflow.devflow_backend.repository.WorkspaceMemberRepository;
import com.devflow.devflow_backend.repository.WorkspaceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    public WorkspaceService(WorkspaceRepository workspaceRepository,
                            WorkspaceMemberRepository memberRepository,
                            UserRepository userRepository) {
        this.workspaceRepository = workspaceRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public WorkspaceResponse create(String email, CreateWorkspaceRequest request) {
        User user = findUser(email);

        Workspace workspace = new Workspace();
        workspace.setName(request.name());
        workspace.setDescription(request.description());
        workspace.setOwner(user);
        Workspace saved = workspaceRepository.save(workspace);

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(saved);
        member.setUser(user);
        member.setRole(Role.ADMIN);
        memberRepository.save(member);

        return new WorkspaceResponse(saved.getId(), saved.getName(), saved.getDescription(), Role.ADMIN);
    }

    @Transactional(readOnly = true)
    public List<WorkspaceResponse> listMine(String email) {
        User user = findUser(email);
        return memberRepository.findByUserId(user.getId()).stream()
                .map(m -> new WorkspaceResponse(
                        m.getWorkspace().getId(),
                        m.getWorkspace().getName(),
                        m.getWorkspace().getDescription(),
                        m.getRole()))
                .toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}