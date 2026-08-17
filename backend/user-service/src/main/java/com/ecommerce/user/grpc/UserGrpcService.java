package com.ecommerce.user.grpc;

import com.ecommerce.user.dto.UserDTO;
import com.ecommerce.user.exception.UserNotFoundException;
import com.ecommerce.user.proto.*;
import com.ecommerce.user.repository.UserRepository;
import com.ecommerce.user.security.JwtTokenProvider;
import com.ecommerce.user.service.UserService;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import net.devh.boot.grpc.server.service.GrpcService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.UUID;

@GrpcService
@RequiredArgsConstructor
public class UserGrpcService extends UserServiceGrpc.UserServiceImplBase {

    private static final Logger log = LoggerFactory.getLogger(UserGrpcService.class);

    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    public void getUserById(GetUserByIdRequest request, StreamObserver<UserResponse> responseObserver) {
        try {
            log.info("gRPC: GetUserById called with id: {}", request.getUserId());

            UUID userId = UUID.fromString(request.getUserId());
            UserDTO userDTO = userService.getUserById(userId);

            UserResponse response = UserResponse.newBuilder()
                    .setUserId(userDTO.getId().toString())
                    .setName(userDTO.getName())
                    .setEmail(userDTO.getEmail())
                    .setPhone(userDTO.getPhone() != null ? userDTO.getPhone() : "")
                    .setRole(userDTO.getRole().name())
                    .setStatus(userDTO.getStatus().name())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (UserNotFoundException e) {
            log.warn("gRPC: User not found: {}", request.getUserId());
            responseObserver.onError(
                    Status.NOT_FOUND.withDescription(e.getMessage()).asRuntimeException());
        } catch (Exception e) {
            log.error("gRPC: Error getting user by id", e);
            responseObserver.onError(
                    Status.INTERNAL.withDescription("Internal error").asRuntimeException());
        }
    }

    @Override
    public void validateUser(ValidateUserRequest request, StreamObserver<ValidateUserResponse> responseObserver) {
        try {
            log.info("gRPC: ValidateUser called");

            String token = request.getToken();
            boolean isValid = jwtTokenProvider.validateToken(token);

            ValidateUserResponse.Builder responseBuilder = ValidateUserResponse.newBuilder()
                    .setValid(isValid);

            if (isValid) {
                UUID userId = jwtTokenProvider.getUserIdFromToken(token);
                UserDTO userDTO = userService.getUserById(userId);

                responseBuilder
                        .setUserId(userDTO.getId().toString())
                        .setEmail(userDTO.getEmail())
                        .setRole(userDTO.getRole().name());
            }

            responseObserver.onNext(responseBuilder.build());
            responseObserver.onCompleted();
        } catch (Exception e) {
            log.error("gRPC: Error validating user", e);
            ValidateUserResponse response = ValidateUserResponse.newBuilder()
                    .setValid(false)
                    .build();
            responseObserver.onNext(response);
            responseObserver.onCompleted();
        }
    }
}
