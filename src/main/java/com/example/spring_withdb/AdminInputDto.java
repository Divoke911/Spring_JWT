package com.example.spring_withdb;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AdminInputDto {

    @NotBlank(message = "Username is required")
    @Size(max = 256)
    private String username;

    @NotBlank(message = "Password is required")
    @Size(max = 256)
    private String password;

    // Getters & Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
