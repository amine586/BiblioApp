package com.example.demo.rest;

import com.example.demo.model.Book;
import com.example.demo.service.BookService;
import com.example.demo.service.ImageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.inject.Inject;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.jboss.resteasy.plugins.providers.multipart.InputPart;
import org.jboss.resteasy.plugins.providers.multipart.MultipartFormDataInput;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

import jakarta.ws.rs.core.MultivaluedMap;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import jakarta.ws.rs.core.UriInfo;
import jakarta.ws.rs.core.Context;
import java.util.stream.Collectors;

@Path("/books")
@Produces(MediaType.APPLICATION_JSON)
public class BookResource {

    @Inject
    private BookService bookService;

    @Inject
    private ImageService imageService;

    @Inject
    private ObjectMapper objectMapper; // Jackson ObjectMapper for JSON deserialization

    @Inject
    private Validator validator; // For manual bean validation

    @Context
    private UriInfo uriInfo; // Inject UriInfo to build absolute URIs

    // Helper method to convert Book entity to BookDto
    private BookDto convertToDto(Book book) {
        if (book == null) {
            return null;
        }
        // Use relative path instead of absolute URL to avoid hostname issues
        String baseUrl = "/api";
        return new BookDto(book, baseUrl);
    }

    @GET
    public List<BookDto> getAllBooks() {
        return bookService.findAllBooks().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @GET
    @Path("/{id}")
    public Response getBookById(@PathParam("id") Long id) {
        Book book = bookService.findBookById(id);
        if (book == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(convertToDto(book)).build();
    }

    @POST
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    public Response createBook(MultipartFormDataInput input) {
        try {
            Map<String, List<InputPart>> uploadForm = input.getFormDataMap();
            System.out.println("Received multipart form data. Keys: " + uploadForm.keySet());

            // Get book JSON part
            List<InputPart> bookInputParts = uploadForm.get("book");
            if (bookInputParts == null || bookInputParts.isEmpty()) {
                System.out.println("Book data is missing in multipart form.");
                return Response.status(Response.Status.BAD_REQUEST).entity("Book data is missing").build();
            }
            String bookJson = bookInputParts.get(0).getBodyAsString();
            Book book = objectMapper.readValue(bookJson, Book.class);

            // Validate book object manually
            Set<ConstraintViolation<Book>> violations = validator.validate(book);
            if (!violations.isEmpty()) {
                StringBuilder sb = new StringBuilder();
                for (ConstraintViolation<Book> violation : violations) {
                    sb.append(violation.getMessage()).append(". ");
                }
                System.out.println("Book validation failed: " + sb.toString());
                return Response.status(Response.Status.BAD_REQUEST).entity(sb.toString()).build();
            }

            // Get image part
            List<InputPart> imageInputParts = uploadForm.get("image");
            if (imageInputParts != null && !imageInputParts.isEmpty()) {
                System.out.println("Image part found in multipart form.");
                InputPart imageInputPart = imageInputParts.get(0);
                // Add this line to log headers for debugging
                System.out.println("Image InputPart Headers: " + imageInputPart.getHeaders());
                InputStream imageStream = imageInputPart.getBody(InputStream.class, null);
                String fileName = getFileName(imageInputPart);

                System.out.println("Extracted filename: " + fileName);

                if (imageStream != null && fileName != null && !fileName.isBlank()) {
                    System.out.println("Image stream and filename are valid. Saving image...");
                    String savedFileName = imageService.saveImage(imageStream, fileName);
                    book.setImagePath(savedFileName);
                    System.out.println("Image saved with path: " + savedFileName);
                } else {
                    System.out.println("Image stream or filename is invalid/blank. Image not saved. Stream valid: "
                            + (imageStream != null) + ", Filename valid: " + (fileName != null && !fileName.isBlank()));
                }
            } else {
                System.out.println("Image part not found in multipart form or is empty.");
            }

            Book createdBook = bookService.createBook(book);
            System.out.println(
                    "Book created with ID: " + createdBook.getId() + " and imagePath: " + createdBook.getImagePath());
            return Response.status(Response.Status.CREATED).entity(convertToDto(createdBook)).build();
        } catch (IOException e) {
            System.err.println("IOException during book creation: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Error processing multipart form data: " + e.getMessage()).build();
        } catch (Exception e) {
            System.err.println("An unexpected error occurred during book creation: " + e.getMessage());
            e.printStackTrace(); // Print stack trace for unexpected errors
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("An unexpected error occurred: " + e.getMessage()).build();
        }
    }

    @POST
    @Path("/form")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    public Response createBookFromForm(
            @FormParam("title") String title,
            @FormParam("author") String author,
            @FormParam("isbn") String isbn,
            @FormParam("category") String category,
            @FormParam("publicationDate") String publicationDateStr,
            @FormParam("numberOfCopies") Integer numberOfCopies,
            @FormParam("imagePath") String imagePath) {

        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setIsbn(isbn);
        book.setCategory(category);
        if (publicationDateStr != null && !publicationDateStr.isEmpty()) {
            book.setPublicationDate(LocalDate.parse(publicationDateStr));
        }
        book.setNumberOfCopies(numberOfCopies);
        book.setImagePath(imagePath);

        // Validate book object manually
        Set<ConstraintViolation<Book>> violations = validator.validate(book);
        if (!violations.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (ConstraintViolation<Book> violation : violations) {
                sb.append(violation.getMessage()).append(". ");
            }
            System.out.println("Book validation failed from form: " + sb.toString());
            return Response.status(Response.Status.BAD_REQUEST).entity(sb.toString()).build();
        }

        try {
            Book createdBook = bookService.createBook(book);
            System.out.println("Book created from form with ID: " + createdBook.getId());
            // Redirect to list-books.jsp after successful creation
            // Use ../ to go up from /api/ to root context
            return Response.seeOther(java.net.URI.create("../list-books.jsp")).build();
        } catch (Exception e) {
            System.err.println("Error creating book from form: " + e.getMessage());
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Error creating book: " + e.getMessage()).build();
        }
    }

    @PUT
    @Path("/{id}")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    public Response updateBook(@PathParam("id") Long id, MultipartFormDataInput input) {
        try {
            Map<String, List<InputPart>> uploadForm = input.getFormDataMap();
            System.out.println("Received multipart form data for update. Keys: " + uploadForm.keySet());

            // Get existing book from database
            Book existingBook = bookService.findBookById(id);
            if (existingBook == null) {
                System.out.println("Book not found with ID: " + id);
                return Response.status(Response.Status.NOT_FOUND).entity("Book not found").build();
            }

            // Get book JSON part
            List<InputPart> bookInputParts = uploadForm.get("book");
            if (bookInputParts == null || bookInputParts.isEmpty()) {
                System.out.println("Book data is missing in multipart form for update.");
                return Response.status(Response.Status.BAD_REQUEST).entity("Book data is missing").build();
            }
            String bookJson = bookInputParts.get(0).getBodyAsString();

            // Use objectMapper.readerForUpdating to merge changes into existing book
            Book book = objectMapper.readerForUpdating(existingBook).readValue(bookJson);
            book.setId(id); // Ensure ID is set correctly

            // Validate book object manually
            Set<ConstraintViolation<Book>> violations = validator.validate(book);
            if (!violations.isEmpty()) {
                StringBuilder sb = new StringBuilder();
                for (ConstraintViolation<Book> violation : violations) {
                    sb.append(violation.getMessage()).append(". ");
                }
                System.out.println("Book validation failed for update: " + sb.toString());
                return Response.status(Response.Status.BAD_REQUEST).entity(sb.toString()).build();
            }

            // Get image part
            List<InputPart> imageInputParts = uploadForm.get("image");
            if (imageInputParts != null && !imageInputParts.isEmpty()) {
                System.out.println("Image part found in multipart form for update.");
                InputPart imageInputPart = imageInputParts.get(0);
                InputStream imageStream = imageInputPart.getBody(InputStream.class, null);
                String fileName = getFileName(imageInputPart);
                System.out.println("Extracted filename for update: " + fileName);

                if (imageStream != null && fileName != null && !fileName.isBlank()) {
                    System.out.println("Image stream and filename are valid for update. Saving image...");
                    // Delete old image if it exists
                    Book oldBook = bookService.findBookById(id);
                    if (oldBook != null && oldBook.getImagePath() != null) {
                        System.out.println("Deleting old image: " + oldBook.getImagePath());
                        imageService.deleteImage(oldBook.getImagePath());
                    }
                    String savedFileName = imageService.saveImage(imageStream, fileName);
                    book.setImagePath(savedFileName);
                    System.out.println("Image saved for update with path: " + savedFileName);
                } else {
                    System.out.println(
                            "Image stream or filename is invalid/blank for update. Image not saved. Stream valid: "
                                    + (imageStream != null) + ", Filename valid: "
                                    + (fileName != null && !fileName.isBlank()));
                }
            } else {
                System.out.println("Image part not found in multipart form for update or is empty.");
            }

            Book updatedBook = bookService.updateBook(book);
            System.out.println(
                    "Book updated with ID: " + updatedBook.getId() + " and imagePath: " + updatedBook.getImagePath());
            return Response.ok(convertToDto(updatedBook)).build();
        } catch (IOException e) {
            System.err.println("IOException during book update: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Error processing multipart form data: " + e.getMessage()).build();
        } catch (Exception e) {
            System.err.println("An unexpected error occurred during book update: " + e.getMessage());
            e.printStackTrace(); // Print stack trace for unexpected errors
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("An unexpected error occurred: " + e.getMessage()).build();
        }
    }

    @PUT
    @Path("/{id}/borrow")
    public Response borrowBook(@PathParam("id") Long id) {
        try {
            Book updatedBook = bookService.borrowBook(id);
            return Response.ok(convertToDto(updatedBook)).build();
        } catch (WebApplicationException e) {
            return e.getResponse();
        }
    }

    @PUT
    @Path("/{id}/return")
    public Response returnBook(@PathParam("id") Long id) {
        try {
            Book updatedBook = bookService.returnBook(id);
            return Response.ok(convertToDto(updatedBook)).build();
        } catch (WebApplicationException e) {
            return e.getResponse();
        }
    }

    @GET
    @Path("/search")
    public Response searchBooks(@QueryParam("title") String title,
            @QueryParam("author") String author,
            @QueryParam("isbn") String isbn) {
        List<Book> books = bookService.searchBooks(title, author, isbn);
        List<BookDto> bookDtos = books.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return Response.ok(bookDtos).build();
    }

    @GET
    @Path("/filter")
    public Response filterBooks(@QueryParam("category") String category,
            @QueryParam("available") Boolean available) {
        List<Book> books = bookService.filterBooks(category, available);
        List<BookDto> bookDtos = books.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return Response.ok(bookDtos).build();
    }

    @GET
    @Path("/stats/total")
    public Response getTotalNumberOfBooks() {
        Long count = bookService.getTotalNumberOfBooks();
        return Response.ok("{\"total\": " + count + "}").build();
    }

    @DELETE
    @Path("/{id}")
    public Response deleteBook(@PathParam("id") Long id) {
        try {
            Book book = bookService.findBookById(id);
            if (book != null && book.getImagePath() != null) {
                imageService.deleteImage(book.getImagePath());
            }
            bookService.deleteBook(id);
            return Response.noContent().build();
        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity(e.getMessage()).build();
        }
    }

    @GET
    @Path("/images/{filename}")
    @Produces({ "image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp" }) // Specify common image media types
    public Response getImage(@PathParam("filename") String filename) {
        try {
            java.nio.file.Path imagePath = imageService.getImagePath(filename);
            if (java.nio.file.Files.exists(imagePath) && java.nio.file.Files.isReadable(imagePath)) {
                String mediaType = getMediaTypeFromFileName(filename);
                return Response.ok(imagePath.toFile(), mediaType).build();
            } else {
                return Response.status(Response.Status.NOT_FOUND).entity("Image not found: " + filename).build();
            }
        } catch (Exception e) {
            System.err.println("Error serving image: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("Error serving image: " + e.getMessage()).build();
        }
    }

    private String getMediaTypeFromFileName(String filename) {
        if (filename == null || filename.isBlank()) {
            return MediaType.APPLICATION_OCTET_STREAM; // Default binary type
        }
        String extension = "";
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex > 0 && dotIndex < filename.length() - 1) {
            extension = filename.substring(dotIndex + 1).toLowerCase();
        }

        switch (extension) {
            case "jpeg":
            case "jpg":
                return "image/jpeg";
            case "png":
                return "image/png";
            case "gif":
                return "image/gif";
            case "webp":
                return "image/webp";
            case "bmp":
                return "image/bmp";
            default:
                return MediaType.APPLICATION_OCTET_STREAM;
        }
    }

    private String getFileName(InputPart inputPart) {
        // Try Resteasy's getFileName() first
        String fileName = inputPart.getFileName();
        if (fileName != null && !fileName.isBlank()) {
            return fileName;
        }

        // If Resteasy's getFileName() doesn't work, try to parse Content-Disposition
        // header
        MultivaluedMap<String, String> headers = inputPart.getHeaders();
        String contentDisposition = headers.getFirst("Content-Disposition");

        if (contentDisposition != null) {
            Pattern pattern = Pattern.compile("filename=\"([^\"]+)\"");
            Matcher matcher = pattern.matcher(contentDisposition);
            if (matcher.find()) {
                fileName = matcher.group(1);
            }
        }

        // If still no filename, generate one
        if (fileName == null || fileName.isBlank()) {
            // Attempt to get extension from Content-Type
            String fileExtension = getFileExtension(inputPart.getMediaType().toString());
            fileName = UUID.randomUUID().toString() + (fileExtension.isEmpty() ? "" : "." + fileExtension);
            System.out.println("Generated filename: " + fileName);
        }
        return fileName;
    }

    private String getFileExtension(String mediaType) {
        if (mediaType == null || mediaType.isEmpty()) {
            return "";
        }
        switch (mediaType) {
            case "image/jpeg":
                return "jpeg";
            case "image/png":
                return "png";
            case "image/gif":
                return "gif";
            case "image/webp":
                return "webp";
            case "image/bmp":
                return "bmp";
            default:
                return "";
        }
    }
}
