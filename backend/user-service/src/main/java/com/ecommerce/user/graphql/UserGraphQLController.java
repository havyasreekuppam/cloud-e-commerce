package com.ecommerce.user.graphql;

import com.ecommerce.user.dto.UserDTO;
import com.ecommerce.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.MutationMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
public class UserGraphQLController {

    private final UserService userService;

    @QueryMapping
    public UserDTO getUserById(@Argument UUID id) {
        return userService.getUserById(id);
    }

    @QueryMapping
    public List<UserDTO> getAllUsers(@Argument int page, @Argument int size) {
        Page<UserDTO> usersPage = userService.getAllUsers(PageRequest.of(page, size));
        return usersPage.getContent();
    }

    @MutationMapping
    public UserDTO updateUser(@Argument UUID id, @Argument("input") UserDTO input) {
        return userService.updateUser(id, input);
    }
}
