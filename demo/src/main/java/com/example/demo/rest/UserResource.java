package com.example.demo.rest;

import com.example.demo.model.User;
import com.example.demo.service.TokenService;
import com.example.demo.service.UserService;
import jakarta.inject.Inject;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.security.enterprise.identitystore.PasswordHash; // Import PasswordHash
import org.jose4j.lang.JoseException; // Import JoseException

import java.util.Set;
import java.util.stream.Collectors;
import java.util.Optional; // Import Optional

@Path("/users")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class UserResource {

        @Inject
        private UserService userService;

        @Inject
        private Validator validator;

        @Inject
        private TokenService tokenService; // Inject TokenService

        @Inject
        private PasswordHash passwordHash; // Inject PasswordHash

        @POST
        @Path("/register")
        public Response registerUser(UserDto userDto) {
                try {
                        // Validate the DTO
                        Set<ConstraintViolation<UserDto>> violations = validator.validate(userDto);
                        if (!violations.isEmpty()) {
                                String errors = violations.stream()
                                                .map(ConstraintViolation::getMessage)
                                                .collect(Collectors.joining(", "));
                                return Response.status(Response.Status.BAD_REQUEST)
                                                .entity(new ErrorResponse("VALIDATION_ERROR",
                                                                "Registration validation failed: " + errors))
                                                .build();
                        }

                        // Check if email already exists
                        if (userService.findByEmail(userDto.getEmail()).isPresent()) {
                                return Response.status(Response.Status.CONFLICT)
                                                .entity(new ErrorResponse("EMAIL_EXISTS",
                                                                "An account with this email already exists. Please use a different email or try logging in."))
                                                .build();
                        }

                        // Create user entity from DTO
                        User newUser = new User();
                        newUser.setEmail(userDto.getEmail());
                        newUser.setPassword(userDto.getPassword());
                        // Default to USER role if not provided
                        newUser.setRole(userDto.getRole() != null && !userDto.getRole().isEmpty() ? userDto.getRole()
                                        : "USER");

                        // Create the user (service will hash the password)
                        User createdUser = userService.createUser(newUser);

                        // Return the created user's data (without password)
                        return Response.status(Response.Status.CREATED)
                                        .entity(new SuccessResponse("USER_CREATED",
                                                        "Account created successfully! You can now log in.",
                                                        new UserViewDto(createdUser)))
                                        .build();
                } catch (Exception e) {
                        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                                        .entity(new ErrorResponse("SERVER_ERROR",
                                                        "An unexpected error occurred during registration. Please try again later."))
                                        .build();
                }
        }

        @POST
        @Path("/login")
        public Response login(LoginDto loginDto) {
                try {
                        // Validate login DTO
                        Set<ConstraintViolation<LoginDto>> violations = validator.validate(loginDto);
                        if (!violations.isEmpty()) {
                                String errors = violations.stream()
                                                .map(ConstraintViolation::getMessage)
                                                .collect(Collectors.joining(", "));
                                return Response.status(Response.Status.BAD_REQUEST)
                                                .entity(new ErrorResponse("VALIDATION_ERROR",
                                                                "Login validation failed: " + errors))
                                                .build();
                        }

                        // Find user by email
                        Optional<User> userOptional = userService.findByEmail(loginDto.getEmail());
                        User user = userOptional.orElse(null);

                        if (user == null) {
                                return Response.status(Response.Status.UNAUTHORIZED)
                                                .entity(new ErrorResponse("USER_NOT_FOUND",
                                                                "No account found with this email address. Please check your email or register for a new account."))
                                                .build();
                        }

                        if (!passwordHash.verify(loginDto.getPassword().toCharArray(), user.getPassword())) {
                                return Response.status(Response.Status.UNAUTHORIZED)
                                                .entity(new ErrorResponse("INVALID_PASSWORD",
                                                                "The password you entered is incorrect. Please try again."))
                                                .build();
                        }

                        // Generate token
                        String token = tokenService.generateToken(user);

                        // Return successful login response with token and user info
                        return Response.ok()
                                        .entity(new LoginSuccessResponse("LOGIN_SUCCESS", "Welcome back!", token,
                                                        new UserViewDto(user)))
                                        .build();

                } catch (JoseException e) {
                        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                                        .entity(new ErrorResponse("TOKEN_ERROR",
                                                        "Unable to generate authentication token. Please try logging in again."))
                                        .build();
                } catch (Exception e) {
                        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                                        .entity(new ErrorResponse("SERVER_ERROR",
                                                        "An unexpected error occurred during login. Please try again later."))
                                        .build();
                }
        }

        /**
         * Get user profile by ID
         * GET /api/users/{id}
         */
        @GET
        @Path("/{id}")
        public Response getUserById(@PathParam("id") Long id) {
                Optional<User> userOptional = userService.findById(id);
                if (userOptional.isEmpty()) {
                        return Response.status(Response.Status.NOT_FOUND)
                                        .entity(new ErrorResponse("USER_NOT_FOUND", "User not found"))
                                        .build();
                }
                return Response.ok(new UserViewDto(userOptional.get())).build();
        }
}
