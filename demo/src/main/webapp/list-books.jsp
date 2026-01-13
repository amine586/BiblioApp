<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Book List</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            background-color: #f5f5f5;
        }
        h2 { 
            color: #333; 
            text-align: center;
            margin-bottom: 30px;
        }
        .controls {
            text-align: center;
            margin-bottom: 20px;
        }
        .back-button, .add-button {
            display: inline-block;
            background-color: #6c757d;
            color: white;
            padding: 10px 20px;
            margin: 5px;
            text-decoration: none;
            border-radius: 5px;
            font-size: 16px;
            transition: background-color 0.3s ease;
        }
        .add-button {
            background-color: #28a745;
        }
        .back-button:hover {
            background-color: #5a6268;
        }
        .add-button:hover {
            background-color: #218838;
        }
        .books-container {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
            max-width: 1400px;
            margin: 0 auto;
        }
        .book-card {
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            padding: 20px;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .book-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        .book-image {
            width: 100%;
            height: 200px;
            object-fit: cover;
            border-radius: 5px;
            margin-bottom: 15px;
            background-color: #e9ecef;
        }
        .book-title {
            font-size: 18px;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
        }
        .book-info {
            color: #666;
            font-size: 14px;
            margin-bottom: 5px;
        }
        .book-info strong {
            color: #333;
        }
        .availability {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 3px;
            font-size: 12px;
            font-weight: bold;
            margin-top: 10px;
        }
        .available {
            background-color: #d4edda;
            color: #155724;
        }
        .unavailable {
            background-color: #f8d7da;
            color: #721c24;
        }
        .loading {
            text-align: center;
            padding: 50px;
            font-size: 18px;
            color: #666;
        }
        .error {
            text-align: center;
            padding: 50px;
            font-size: 18px;
            color: #dc3545;
        }
        .no-books {
            text-align: center;
            padding: 50px;
            font-size: 18px;
            color: #666;
        }
        .delete-button {
            background-color: #dc3545;
            color: white;
            border: none;
            padding: 8px 15px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-top: 10px;
            transition: background-color 0.3s ease;
        }
        .delete-button:hover {
            background-color: #c82333;
        }
        .search-container {
            max-width: 1400px;
            margin: 0 auto 30px;
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .search-row {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 15px;
        }
        .search-input {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
            box-sizing: border-box;
        }
        .search-input:focus {
            outline: none;
            border-color: #007bff;
        }
        .search-buttons {
            display: flex;
            gap: 10px;
            justify-content: center;
        }
        .search-button, .clear-button {
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: background-color 0.3s ease;
        }
        .search-button {
            background-color: #007bff;
            color: white;
        }
        .search-button:hover {
            background-color: #0056b3;
        }
        .clear-button {
            background-color: #6c757d;
            color: white;
        }
        .clear-button:hover {
            background-color: #5a6268;
        }
    </style>
</head>
<body>
    <h2>Library Books Collection</h2>
    
    <div class="controls">
        <a href="<%= request.getContextPath() %>/add-book.jsp" class="add-button">+ Add New Book</a>
        <a href="<%= request.getContextPath() %>/index.jsp" class="back-button">← Back to Home</a>
    </div>

    <div class="search-container">
        <div class="search-row">
            <input type="text" id="searchTitle" class="search-input" placeholder="Search by title...">
            <input type="text" id="searchAuthor" class="search-input" placeholder="Search by author...">
            <input type="text" id="searchIsbn" class="search-input" placeholder="Search by ISBN...">
        </div>
        <div class="search-buttons">
            <button class="search-button" onclick="searchBooks()">🔍 Search</button>
            <button class="clear-button" onclick="clearSearch()">✖ Clear</button>
        </div>
    </div>

    <div id="books-container" class="books-container">
        <div class="loading">Loading books...</div>
    </div>

    <script>
        const contextPath = '<%= request.getContextPath() %>';
        let allBooks = []; // Store all books for filtering
        
        // Fetch books from API
        async function loadBooks() {
            try {
                const response = await fetch(contextPath + '/api/books');
                if (!response.ok) {
                    throw new Error('Failed to fetch books');
                }
                allBooks = await response.json();
                displayBooks(allBooks);
            } catch (error) {
                console.error('Error loading books:', error);
                document.getElementById('books-container').innerHTML = 
                    '<div class="error">Error loading books. Please try again later.</div>';
            }
        }

        // Search books using API
        async function searchBooks() {
            const title = document.getElementById('searchTitle').value.trim();
            const author = document.getElementById('searchAuthor').value.trim();
            const isbn = document.getElementById('searchIsbn').value.trim();

            if (!title && !author && !isbn) {
                displayBooks(allBooks);
                return;
            }

            try {
                const params = new URLSearchParams();
                if (title) params.append('title', title);
                if (author) params.append('author', author);
                if (isbn) params.append('isbn', isbn);

                const response = await fetch(contextPath + '/api/books/search?' + params.toString());
                if (!response.ok) {
                    throw new Error('Search failed');
                }
                const books = await response.json();
                displayBooks(books);
            } catch (error) {
                console.error('Error searching books:', error);
                document.getElementById('books-container').innerHTML = 
                    '<div class="error">Error searching books. Please try again later.</div>';
            }
        }

        // Clear search and show all books
        function clearSearch() {
            document.getElementById('searchTitle').value = '';
            document.getElementById('searchAuthor').value = '';
            document.getElementById('searchIsbn').value = '';
            displayBooks(allBooks);
        }

        // Add Enter key support for search
        document.addEventListener('DOMContentLoaded', function() {
            ['searchTitle', 'searchAuthor', 'searchIsbn'].forEach(id => {
                document.getElementById(id).addEventListener('keypress', function(e) {
                    if (e.key === 'Enter') {
                        searchBooks();
                    }
                });
            });
        });

        // Display books in the container
        function displayBooks(books) {
            const container = document.getElementById('books-container');
            
            if (books.length === 0) {
                container.innerHTML = '<div class="no-books">No books available. Add some books to get started!</div>';
                return;
            }

            container.innerHTML = books.map(book => 
                '<div class="book-card">' +
                    (book.imageUrl ? 
                        '<img src="' + book.imageUrl + '" alt="' + escapeHtml(book.title) + '" class="book-image" onerror="this.style.display=\'none\'">' : 
                        '<div class="book-image" style="display:flex;align-items:center;justify-content:center;background-color:#e9ecef;">No Image</div>'
                    ) +
                    '<div class="book-title">' + escapeHtml(book.title) + '</div>' +
                    '<div class="book-info"><strong>Author:</strong> ' + escapeHtml(book.author) + '</div>' +
                    '<div class="book-info"><strong>ISBN:</strong> ' + escapeHtml(book.isbn) + '</div>' +
                    '<div class="book-info"><strong>Category:</strong> ' + escapeHtml(book.category) + '</div>' +
                    (book.publicationDate ? 
                        '<div class="book-info"><strong>Published:</strong> ' + book.publicationDate + '</div>' : 
                        ''
                    ) +
                    '<div class="book-info"><strong>Copies:</strong> ' + book.numberOfCopies + '</div>' +
                    '<span class="availability ' + (book.numberOfCopies > 0 ? 'available' : 'unavailable') + '">' +
                        (book.numberOfCopies > 0 ? 'Available' : 'Out of Stock') +
                    '</span>' +
                    '<button class="delete-button" onclick="deleteBook(' + book.id + ', \'' + escapeHtml(book.title) + '\')">Delete</button>' +
                '</div>'
            ).join('');
        }

        // Delete book
        async function deleteBook(bookId, bookTitle) {
            if (!confirm('Are you sure you want to delete "' + bookTitle + '"?')) {
                return;
            }

            try {
                const response = await fetch(contextPath + '/api/books/' + bookId, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    alert('Book deleted successfully!');
                    loadBooks(); // Reload the list
                } else {
                    throw new Error('Failed to delete book');
                }
            } catch (error) {
                console.error('Error deleting book:', error);
                alert('Error deleting book. Please try again.');
            }
        }

        // Escape HTML to prevent XSS
        function escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Load books when page loads
        window.addEventListener('DOMContentLoaded', loadBooks);
    </script>
</body>
</html>
