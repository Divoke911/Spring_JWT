package com.example.spring_withdb;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private AdminRepo admin;

    // GET all admins
    @GetMapping
    public List<AdminOutputDto> getAllAdmins() {
        return admin.findAll().stream()
                .map(this::toOutputDto)
                .collect(Collectors.toList());
    }

    // GET by ID
    @GetMapping("/{id}")
    public ResponseEntity<AdminOutputDto> getAdminById(@PathVariable Integer id) {
        return admin.findById(id)
                .map(a -> ResponseEntity.ok(toOutputDto(a)))
                .orElse(ResponseEntity.notFound().build());
    }

    // CREATE admin
    @PostMapping
    public ResponseEntity<AdminOutputDto> createAdmin(@Valid @RequestBody AdminInputDto dto) {
        AdminPojo adminPojo = new AdminPojo();
        adminPojo.setUsername(dto.getUsername());
        adminPojo.setPassword(dto.getPassword()); // hash in prod
        AdminPojo saved = admin.save(adminPojo);
        return ResponseEntity.status(201).body(toOutputDto(saved));
    }

    // UPDATE admin
    @PutMapping("/{id}")
    public ResponseEntity<AdminOutputDto> updateAdmin(
            @PathVariable Integer id,
            @Valid @RequestBody AdminInputDto dto) {

        return admin.findById(id)
                .map(existing -> {
                    existing.setUsername(dto.getUsername());
                    existing.setPassword(dto.getPassword()); // hash in prod
                    return ResponseEntity.ok(toOutputDto(admin.save(existing)));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE admin
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAdmin(@PathVariable Integer id) {
        if (!admin.existsById(id)) return ResponseEntity.notFound().build();
        admin.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Helper: Entity → Output DTO
    private AdminOutputDto toOutputDto(AdminPojo a) {
        AdminOutputDto dto = new AdminOutputDto();
        dto.setId(a.getId());
        dto.setUsername(a.getUsername());
        dto.setCreatedAt(a.getCreatedAt());
        dto.setUpdatedAt(a.getUpdatedAt());
        return dto;
    }
}
