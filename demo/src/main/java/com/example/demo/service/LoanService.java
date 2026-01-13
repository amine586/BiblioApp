package com.example.demo.service;

import com.example.demo.model.Book;
import com.example.demo.model.Loan;
import com.example.demo.model.User;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;

import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
public class LoanService {

    @PersistenceContext(unitName = "demo-pu")
    private EntityManager em;

    @Transactional
    public Loan borrowBook(Long userId, Long bookId) {
        User user = em.find(User.class, userId);
        if (user == null) {
            throw new WebApplicationException("User not found", Response.Status.NOT_FOUND);
        }

        Book book = em.find(Book.class, bookId);
        if (book == null) {
            throw new WebApplicationException("Book not found", Response.Status.NOT_FOUND);
        }

        // Check if book is available
        int availableCopies = book.getNumberOfCopies() - book.getBorrowedCopies();
        if (availableCopies <= 0) {
            throw new WebApplicationException("No copies available for borrowing", Response.Status.BAD_REQUEST);
        }

        // Check if user already has an active loan for this book
        List<Loan> activeLoans = em.createQuery(
                "SELECT l FROM Loan l WHERE l.user.id = :userId AND l.book.id = :bookId AND l.returnDate IS NULL",
                Loan.class)
                .setParameter("userId", userId)
                .setParameter("bookId", bookId)
                .getResultList();

        if (!activeLoans.isEmpty()) {
            throw new WebApplicationException("User already has an active loan for this book",
                    Response.Status.BAD_REQUEST);
        }

        // Create loan
        Loan loan = new Loan();
        loan.setUser(user);
        loan.setBook(book);
        loan.setBorrowDate(LocalDateTime.now());

        // Update book borrowed copies
        book.setBorrowedCopies(book.getBorrowedCopies() + 1);

        em.persist(loan);
        em.merge(book);

        return loan;
    }

    @Transactional
    public Loan returnBook(Long loanId) {
        Loan loan = em.find(Loan.class, loanId);
        if (loan == null) {
            throw new WebApplicationException("Loan not found", Response.Status.NOT_FOUND);
        }

        if (loan.getReturnDate() != null) {
            throw new WebApplicationException("Book already returned", Response.Status.BAD_REQUEST);
        }

        // Set return date
        loan.setReturnDate(LocalDateTime.now());

        // Update book borrowed copies
        Book book = loan.getBook();
        book.setBorrowedCopies(Math.max(0, book.getBorrowedCopies() - 1));

        em.merge(loan);
        em.merge(book);

        return loan;
    }

    public Loan findLoanById(Long id) {
        return em.find(Loan.class, id);
    }

    public List<Loan> findAllLoans() {
        return em.createQuery("SELECT l FROM Loan l ORDER BY l.borrowDate DESC", Loan.class)
                .getResultList();
    }

    public List<Loan> findActiveLoans() {
        return em.createQuery("SELECT l FROM Loan l WHERE l.returnDate IS NULL ORDER BY l.borrowDate DESC", Loan.class)
                .getResultList();
    }

    public List<Loan> findLoansByUser(Long userId) {
        return em.createQuery("SELECT l FROM Loan l WHERE l.user.id = :userId ORDER BY l.borrowDate DESC", Loan.class)
                .setParameter("userId", userId)
                .getResultList();
    }

    public List<Loan> findActiveLoansByUser(Long userId) {
        return em.createQuery(
                "SELECT l FROM Loan l WHERE l.user.id = :userId AND l.returnDate IS NULL ORDER BY l.borrowDate DESC",
                Loan.class)
                .setParameter("userId", userId)
                .getResultList();
    }

    public List<Loan> findLoansByBook(Long bookId) {
        return em.createQuery("SELECT l FROM Loan l WHERE l.book.id = :bookId ORDER BY l.borrowDate DESC", Loan.class)
                .setParameter("bookId", bookId)
                .getResultList();
    }

    public List<Loan> findActiveLoansByBook(Long bookId) {
        return em.createQuery(
                "SELECT l FROM Loan l WHERE l.book.id = :bookId AND l.returnDate IS NULL ORDER BY l.borrowDate DESC",
                Loan.class)
                .setParameter("bookId", bookId)
                .getResultList();
    }
}
