package com.devflow.devflow_backend.controller;

import com.devflow.devflow_backend.dto.AddMemberRequest;
import com.devflow.devflow_backend.dto.MemberResponse;
import com.devflow.devflow_backend.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/members")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MemberResponse add(@PathVariable Long workspaceId,
                              @Valid @RequestBody AddMemberRequest request,
                              Authentication authentication) {
        return memberService.add(authentication.getName(), workspaceId, request);
    }

    @GetMapping
    public List<MemberResponse> list(@PathVariable Long workspaceId,
                                     Authentication authentication) {
        return memberService.list(authentication.getName(), workspaceId);
    }
}