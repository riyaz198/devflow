package com.devflow.devflow_backend.service;

import com.devflow.devflow_backend.dto.AddMemberRequest;
import com.devflow.devflow_backend.dto.MemberResponse;
import com.devflow.devflow_backend.entity.Role;
import com.devflow.devflow_backend.entity.User;
import com.devflow.devflow_backend.entity.WorkspaceMember;
import com.devflow.devflow_backend.repository.UserRepository;
import com.devflow.devflow_backend.repository.WorkspaceMemberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MemberService {

    private final WorkspaceMemberRepository memberRepository;
    private final UserRepository userRepository;

    public MemberService(WorkspaceMemberRepository memberRepository,
                         UserRepository userRepository) {
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public MemberResponse add(String callerEmail, Long workspaceId, AddMemberRequest request) {
        WorkspaceMember caller = requireMember(callerEmail, workspaceId);

        if (caller.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can add members");
        }

        User newUser = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "No user with that email. They must register first"));

        if (memberRepository.findByWorkspaceIdAndUserId(workspaceId, newUser.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This user is already a member");
        }

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(caller.getWorkspace());
        member.setUser(newUser);
        member.setRole(request.role());

        return toResponse(memberRepository.save(member));
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> list(String callerEmail, Long workspaceId) {
        requireMember(callerEmail, workspaceId);
        return memberRepository.findByWorkspaceId(workspaceId).stream()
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

    private MemberResponse toResponse(WorkspaceMember m) {
        return new MemberResponse(
                m.getUser().getId(),
                m.getUser().getName(),
                m.getUser().getEmail(),
                m.getRole());
    }
}