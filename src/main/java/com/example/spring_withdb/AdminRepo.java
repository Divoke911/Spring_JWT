package com.example.spring_withdb;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminRepo extends JpaRepository<AdminPojo, Integer> {
     // Find user by username
     Optional<AdminPojo> findByUsername(String username);
     
     // Check if username already exists
     boolean existsByUsername(String username);
}



