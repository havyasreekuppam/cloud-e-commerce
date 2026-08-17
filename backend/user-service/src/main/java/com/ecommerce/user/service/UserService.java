package com.ecommerce.user.service;

import com.ecommerce.user.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface UserService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse refreshToken(String refreshToken);

    UserDTO getUserById(UUID id);

    UserDTO updateUser(UUID id, UserDTO userDTO);

    void deleteUser(UUID id);

    Page<UserDTO> getAllUsers(Pageable pageable);
}
