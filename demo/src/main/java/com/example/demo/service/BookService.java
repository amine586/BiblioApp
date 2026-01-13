package com.example.demo.service;

import com.example.demo.model.Book;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;
import jakarta.transaction.Transactional; // Import Transactional
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;

import java.util.ArrayList;
import java.util.List;

@ApplicationScoped
public class BookService {

    @PersistenceContext(unitName = "demo-pu")
    private EntityManager em;

    @Transactional // Annotate for container-managed transactions
    public Book createBook(Book book) {
        em.persist(book);
        return book;
    }

    @Transactional // Annotate for container-managed transactions
    public Book updateBook(Book book) {
        Book updated = em.merge(book);
        return updated;
    }

    @Transactional // Annotate for container-managed transactions
    public void deleteBook(Long id) {
        Book book = findBookById(id);
        if (book != null) {
            em.remove(book);
        }
    }

    public Book findBookById(Long id) {
        return em.find(Book.class, id);
    }

    public List<Book> findAllBooks() {
        return em.createQuery("SELECT b FROM Book b", Book.class).getResultList();
    }

    public List<Book> searchBooks(String title, String author, String isbn) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Book> cq = cb.createQuery(Book.class);
        Root<Book> book = cq.from(Book.class);
        List<Predicate> predicates = new ArrayList<>();

        if (title != null && !title.isBlank()) {
            predicates.add(cb.like(cb.lower(book.get("title")), "%" + title.toLowerCase() + "%"));
        }
        if (author != null && !author.isBlank()) {
            predicates.add(cb.like(cb.lower(book.get("author")), "%" + author.toLowerCase() + "%"));
        }
        if (isbn != null && !isbn.isBlank()) {
            predicates.add(cb.equal(book.get("isbn"), isbn));
        }

        cq.where(predicates.toArray(new Predicate[0]));
        return em.createQuery(cq).getResultList();
    }

    public List<Book> filterBooks(String category, Boolean available) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Book> cq = cb.createQuery(Book.class);
        Root<Book> book = cq.from(Book.class);
        List<Predicate> predicates = new ArrayList<>();

        if (category != null && !category.isBlank()) {
            predicates.add(cb.equal(cb.lower(book.get("category")), category.toLowerCase()));
        }
        if (available != null) {
            if (available) {
                predicates.add(cb.greaterThan(book.get("numberOfCopies"), 0));
            } else {
                predicates.add(cb.equal(book.get("numberOfCopies"), 0));
            }
        }

        cq.where(predicates.toArray(new Predicate[0]));
        return em.createQuery(cq).getResultList();
    }

    public Long getTotalNumberOfBooks() {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<Long> cq = cb.createQuery(Long.class);
        cq.select(cb.count(cq.from(Book.class)));
        return em.createQuery(cq).getSingleResult();
    }

    /**
     * @deprecated Use LoanService.borrowBook(userId, bookId) instead for proper
     *             loan tracking
     */
    @Deprecated
    @Transactional
    public Book borrowBook(Long id) {
        Book book = findBookById(id);
        if (book == null) {
            throw new WebApplicationException("Book with id " + id + " not found.", Response.Status.NOT_FOUND);
        }
        if (book.getBorrowedCopies() >= book.getNumberOfCopies()) {
            throw new WebApplicationException("All copies of this book are currently borrowed.",
                    Response.Status.CONFLICT);
        }
        book.setBorrowedCopies(book.getBorrowedCopies() + 1);
        return em.merge(book);
    }

    /**
     * @deprecated Use LoanService.returnBook(loanId) instead for proper loan
     *             tracking
     */
    @Deprecated
    @Transactional
    public Book returnBook(Long id) {
        Book book = findBookById(id);
        if (book == null) {
            throw new WebApplicationException("Book with id " + id + " not found.", Response.Status.NOT_FOUND);
        }
        if (book.getBorrowedCopies() <= 0) {
            throw new WebApplicationException("No copies of this book are currently borrowed.",
                    Response.Status.CONFLICT);
        }
        book.setBorrowedCopies(book.getBorrowedCopies() - 1);
        return em.merge(book);
    }
}
