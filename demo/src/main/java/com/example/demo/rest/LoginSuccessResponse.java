package com.example.demo.rest;

public class LoginSuccessResponse {
    private String code;
    private String message;
    private String token;
    private UserViewDto user;

    public LoginSuccessResponse() {
    }

    public LoginSuccessResponse(String code, String message, String token, UserViewDto user) {
        this.code = code;
        this.message = message;
        this.token = token;
        this.user = user;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public UserViewDto getUser() {
        return user;
    }

    public void setUser(UserViewDto user) {
        this.user = user;
    }
}