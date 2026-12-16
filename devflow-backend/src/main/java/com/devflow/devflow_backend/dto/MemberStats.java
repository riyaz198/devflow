package com.devflow.devflow_backend.dto;

public record MemberStats(Long userId, String name, long todo, long inProgress, long done) {}