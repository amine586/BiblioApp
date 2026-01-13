package com.example.demo.rest;

import com.example.demo.model.Loan;

import java.time.LocalDateTime;

public class LoanDto {

    private Long id;
    private Long userId;
    private String userEmail;
    private Long bookId;
    private String bookTitle;
    private String bookAuthor;
    private String bookImageUrl;
    private LocalDateTime borrowDate;
    private LocalDateTime returnDate;
    private boolean isActive;

    public LoanDto() {
    }

    public LoanDto(Loan loan, String baseUrl) {
        this.id = loan.getId();
        this.userId = loan.getUser().getId();
        this.userEmail = loan.getUser().getEmail();
        this.bookId = loan.getBook().getId();
        this.bookTitle = loan.getBook().getTitle();
        this.bookAuthor = loan.getBook().getAuthor();

        if (loan.getBook().getImagePath() != null && !loan.getBook().getImagePath().isBlank()) {
            this.bookImageUrl = baseUrl + "/books/images/" + loan.getBook().getImagePath();
        }

        this.borrowDate = loan.getBorrowDate();
        this.returnDate = loan.getReturnDate();
        this.isActive = loan.getReturnDate() == null;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getBookTitle() {
        return bookTitle;
    }

    public void setBookTitle(String bookTitle) {
        this.bookTitle = bookTitle;
    }

    public String getBookAuthor() {
        return bookAuthor;
    }

    public void setBookAuthor(String bookAuthor) {
        this.bookAuthor = bookAuthor;
    }

    public String getBookImageUrl() {
        return bookImageUrl;
    }

    public void setBookImageUrl(String bookImageUrl) {
        this.bookImageUrl = bookImageUrl;
    }

    public LocalDateTime getBorrowDate() {
        return borrowDate;
    }

    public void setBorrowDate(LocalDateTime borrowDate) {
        this.borrowDate = borrowDate;
    }

    public LocalDateTime getReturnDate() {
        return returnDate;
    }

    public void setReturnDate(LocalDateTime returnDate) {
        this.returnDate = returnDate;
    }

    public boolean isActive() {
        return isActive;
    }

    public void setActive(boolean active) {
        isActive = active;
    }
}
