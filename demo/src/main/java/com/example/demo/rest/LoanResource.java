package com.example.demo.rest;

import com.example.demo.model.Loan;
import com.example.demo.service.LoanService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriInfo;

import java.util.List;
import java.util.stream.Collectors;

@Path("/loans")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class LoanResource {

    @Inject
    private LoanService loanService;

    @Context
    private UriInfo uriInfo;

    private LoanDto convertToDto(Loan loan) {
        if (loan == null) {
            return null;
        }
        // Use relative path instead of absolute URL to avoid hostname issues
        String baseUrl = "/api";
        return new LoanDto(loan, baseUrl);
    }

    /**
     * Create a new loan (borrow a book)
     * POST /api/loans
     * Body: { "userId": 1, "bookId": 2 }
     */
    @POST
    public Response borrowBook(BorrowRequestDto request) {
        if (request.getUserId() == null || request.getBookId() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse("userId and bookId are required"))
                    .build();
        }

        try {
            Loan loan = loanService.borrowBook(request.getUserId(), request.getBookId());
            return Response.status(Response.Status.CREATED).entity(convertToDto(loan)).build();
        } catch (WebApplicationException e) {
            return Response.status(e.getResponse().getStatus())
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    /**
     * Return a book
     * PUT /api/loans/{id}/return
     */
    @PUT
    @Path("/{id}/return")
    public Response returnBook(@PathParam("id") Long id) {
        try {
            Loan loan = loanService.returnBook(id);
            return Response.ok(convertToDto(loan)).build();
        } catch (WebApplicationException e) {
            return Response.status(e.getResponse().getStatus())
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    /**
     * Get all loans
     * GET /api/loans
     */
    @GET
    public Response getAllLoans(@QueryParam("active") Boolean activeOnly) {
        List<Loan> loans;
        if (activeOnly != null && activeOnly) {
            loans = loanService.findActiveLoans();
        } else {
            loans = loanService.findAllLoans();
        }

        List<LoanDto> loanDtos = loans.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        return Response.ok(loanDtos).build();
    }

    /**
     * Get loan by ID
     * GET /api/loans/{id}
     */
    @GET
    @Path("/{id}")
    public Response getLoanById(@PathParam("id") Long id) {
        Loan loan = loanService.findLoanById(id);
        if (loan == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(new ErrorResponse("Loan not found"))
                    .build();
        }
        return Response.ok(convertToDto(loan)).build();
    }

    /**
     * Get loans by user
     * GET /api/loans/user/{userId}
     */
    @GET
    @Path("/user/{userId}")
    public Response getLoansByUser(@PathParam("userId") Long userId,
            @QueryParam("active") Boolean activeOnly) {
        List<Loan> loans;
        if (activeOnly != null && activeOnly) {
            loans = loanService.findActiveLoansByUser(userId);
        } else {
            loans = loanService.findLoansByUser(userId);
        }

        List<LoanDto> loanDtos = loans.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        return Response.ok(loanDtos).build();
    }

    /**
     * Get loans by book
     * GET /api/loans/book/{bookId}
     */
    @GET
    @Path("/book/{bookId}")
    public Response getLoansByBook(@PathParam("bookId") Long bookId,
            @QueryParam("active") Boolean activeOnly) {
        List<Loan> loans;
        if (activeOnly != null && activeOnly) {
            loans = loanService.findActiveLoansByBook(bookId);
        } else {
            loans = loanService.findLoansByBook(bookId);
        }

        List<LoanDto> loanDtos = loans.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        return Response.ok(loanDtos).build();
    }

    // DTO for borrow request
    public static class BorrowRequestDto {
        private Long userId;
        private Long bookId;

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getBookId() {
            return bookId;
        }

        public void setBookId(Long bookId) {
            this.bookId = bookId;
        }
    }
}
