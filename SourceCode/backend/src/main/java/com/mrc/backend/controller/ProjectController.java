package com.mrc.backend.controller;

import com.mrc.backend.dto.ProjectDtos;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.service.ProjectService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Projeler sayfası (herkese açık)
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<ProjectDtos.Summary> list(@RequestParam(required = false) Section section) {
        return projectService.list(section);
    }

    @GetMapping("/{id}")
    public ProjectDtos.Detail detail(@PathVariable Long id) {
        return projectService.detail(id);
    }
}
