package com.example.demo.rest;

import com.example.demo.model.Book;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class BookDto {

    private Long id;

    @NotBlank(message = "Title cannot be blank")
    @Size(min = 2, max = 255, message = "Title must be between 2 and 255 characters")
    private String title;

    @NotBlank(message = "Author cannot be blank")
    @Size(min = 2, max = 255, message = "Author must be between 2 and 255 characters")
    private String author;

    @NotBlank(message = "ISBN cannot be blank")
    @Size(min = 10, max = 13, message = "ISBN must be between 10 and 13 characters")
    private String isbn;

    @NotBlank(message = "Category cannot be blank")
    @Size(min = 2, max = 100, message = "Category must be between 2 and 100 characters")
    private String category;

    @PastOrPresent(message = "Publication date must be in the past.")
    private LocalDate publicationDate;

    @NotNull(message = "Number of copies cannot be null")
    private Integer numberOfCopies;

        private String imageUrl; // This will hold the full URL to the image

    

        private int borrowedCopies;

    

        // Constructors

        public BookDto() {}

    

        public BookDto(Book book, String baseUrl) {

            this.id = book.getId();

            this.title = book.getTitle();

            this.author = book.getAuthor();

            this.isbn = book.getIsbn();

            this.category = book.getCategory();

            this.publicationDate = book.getPublicationDate();

            this.numberOfCopies = book.getNumberOfCopies();

            this.borrowedCopies = book.getBorrowedCopies();

            if (book.getImagePath() != null && !book.getImagePath().isBlank()) {

                this.imageUrl = baseUrl + "/books/images/" + book.getImagePath();

            }

        }

    

        // Getters and Setters

    

        public Long getId() {

            return id;

        }

    

        public void setId(Long id) {

            this.id = id;

        }

    

        public String getTitle() {

            return title;

        }

    

        public void setTitle(String title) {

            this.title = title;

        }

    

        public String getAuthor() {

            return author;

        }

    

        public void setAuthor(String author) {

            this.author = author;

        }

    

        public String getIsbn() {

            return isbn;

        }

    

        public void setIsbn(String isbn) {

            this.isbn = isbn;

        }

    

        public String getCategory() {

            return category;

        }

    

        public void setCategory(String category) {

            this.category = category;

        }

    

        public LocalDate getPublicationDate() {

            return publicationDate;

        }

    

        public void setPublicationDate(LocalDate publicationDate) {

            this.publicationDate = publicationDate;

        }

    

        public Integer getNumberOfCopies() {

            return numberOfCopies;

        }

    

        public void setNumberOfCopies(Integer numberOfCopies) {

            this.numberOfCopies = numberOfCopies;

        }

    

        public String getImageUrl() {

            return imageUrl;

        }

    

        public void setImageUrl(String imageUrl) {

            this.imageUrl = imageUrl;

        }

    

        public int getBorrowedCopies() {

            return borrowedCopies;

        }

    

        public void setBorrowedCopies(int borrowedCopies) {

            this.borrowedCopies = borrowedCopies;

        }

    }
