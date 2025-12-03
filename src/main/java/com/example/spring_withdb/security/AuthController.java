package com.example.spring_withdb.security;

import com.example.spring_withdb.AdminInputDto;
import com.example.spring_withdb.AdminRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AdminRepo admin;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AdminInputDto loginDto) {
        return admin.findByUsername(loginDto.getUsername())
                .filter(a -> a.getPassword().equals(loginDto.getPassword())) // hash in prod
                .map(a -> ResponseEntity.ok(
                        Map.of("token", jwtUtil.generateToken(a.getUsername()))
                ))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid credentials")));
    }
}
