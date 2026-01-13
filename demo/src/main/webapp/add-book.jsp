<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Add New Book</title>
    <style>
        * {
            box-sizing: border-box;
        }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
        }
        h2 { 
            color: white;
            text-align: center;
            margin-bottom: 30px;
            font-size: 32px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        .form-card {
            background-color: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .form-group {
            margin-bottom: 20px;
        }
        label { 
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            color: #333;
            font-size: 14px;
        }
        label .required {
            color: #dc3545;
            margin-left: 3px;
        }
        label .optional {
            color: #6c757d;
            font-weight: normal;
            font-size: 12px;
            margin-left: 5px;
        }
        input[type="text"], 
        input[type="date"], 
        input[type="number"],
        select {
            width: 100%;
            padding: 12px 15px;
            border: 2px solid #e0e0e0;
            border-radius: 6px;
            font-size: 14px;
            transition: all 0.3s ease;
            background-color: #f8f9fa;
        }
        input[type="text"]:focus, 
        input[type="date"]:focus, 
        input[type="number"]:focus,
        select:focus {
            outline: none;
            border-color: #667eea;
            background-color: white;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        input[type="number"] {
            min-width: 0;
        }
        .input-hint {
            font-size: 12px;
            color: #6c757d;
            margin-top: 5px;
            display: block;
        }
        .button-group {
            display: flex;
            gap: 10px;
            margin-top: 30px;
        }
        button, input[type="submit"] {
            flex: 1;
            padding: 14px 20px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        input[type="submit"] {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        input[type="submit"]:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
        }
        input[type="submit"]:active {
            transform: translateY(0);
        }
        .cancel-button {
            background-color: #6c757d;
            color: white;
            text-decoration: none;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .cancel-button:hover {
            background-color: #5a6268;
            transform: translateY(-2px);
            box-shadow: 0 5px 20px rgba(108, 117, 125, 0.4);
        }
        .form-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 25px;
            color: white;
            font-size: 30px;
        }
        .success-message {
            display: none;
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            color: #155724;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 20px;
            text-align: center;
        }
        .error-message {
            display: none;
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            color: #721c24;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 20px;
            text-align: center;
        }
        @media (max-width: 600px) {
            .form-card {
                padding: 25px;
            }
            .button-group {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>📚 Add New Book</h2>
        
        <div class="form-card">
            <div class="form-icon">📖</div>
            
            <div id="successMessage" class="success-message"></div>
            <div id="errorMessage" class="error-message"></div>
            
            <form id="bookForm" action="<%= request.getContextPath() %>/api/books/form" method="post">
                <div class="form-group">
                    <label for="title">
                        Book Title<span class="required">*</span>
                    </label>
                    <input type="text" id="title" name="title" 
                           placeholder="Enter book title" 
                           required 
                           minlength="2" 
                           maxlength="255">
                    <span class="input-hint">Minimum 2 characters, maximum 255</span>
                </div>

                <div class="form-group">
                    <label for="author">
                        Author<span class="required">*</span>
                    </label>
                    <input type="text" id="author" name="author" 
                           placeholder="Enter author name" 
                           required 
                           minlength="2" 
                           maxlength="255">
                    <span class="input-hint">Minimum 2 characters, maximum 255</span>
                </div>

                <div class="form-group">
                    <label for="isbn">
                        ISBN<span class="required">*</span>
                    </label>
                    <input type="text" id="isbn" name="isbn" 
                           placeholder="978-XXXXXXXXXX or 10 digits" 
                           required 
                           minlength="10" 
                           maxlength="13"
                           pattern="[0-9-]+">
                    <span class="input-hint">10 or 13 digits (with or without hyphens)</span>
                </div>

                <div class="form-group">
                    <label for="category">
                        Category<span class="required">*</span>
                    </label>
                    <select id="category" name="category" required>
                        <option value="">Select a category</option>
                        <option value="Fiction">Fiction</option>
                        <option value="Non-Fiction">Non-Fiction</option>
                        <option value="Science">Science</option>
                        <option value="Technology">Technology</option>
                        <option value="History">History</option>
                        <option value="Biography">Biography</option>
                        <option value="Self-Help">Self-Help</option>
                        <option value="Business">Business</option>
                        <option value="Children">Children</option>
                        <option value="Other">Other</option>
                    </select>
                    <span class="input-hint">Select the book category</span>
                </div>

                <div class="form-group">
                    <label for="publicationDate">
                        Publication Date<span class="optional">(optional)</span>
                    </label>
                    <input type="date" id="publicationDate" name="publicationDate" 
                           max="<%= java.time.LocalDate.now() %>">
                    <span class="input-hint">Must be today or in the past</span>
                </div>

                <div class="form-group">
                    <label for="numberOfCopies">
                        Number of Copies<span class="required">*</span>
                    </label>
                    <input type="number" id="numberOfCopies" name="numberOfCopies" 
                           placeholder="0" 
                           required 
                           min="0" 
                           max="9999"
                           value="1">
                    <span class="input-hint">Enter the number of available copies</span>
                </div>

                <div class="button-group">
                    <a href="<%= request.getContextPath() %>/index.jsp" class="cancel-button">Cancel</a>
                    <input type="submit" value="Add Book">
                </div>
            </form>
        </div>
    </div>

    <script>
        // Form validation and enhancement
        const form = document.getElementById('bookForm');
        const successMessage = document.getElementById('successMessage');
        const errorMessage = document.getElementById('errorMessage');

        // ISBN validation and formatting
        const isbnInput = document.getElementById('isbn');
        isbnInput.addEventListener('blur', function() {
            let value = this.value.replace(/[^0-9]/g, '');
            if (value.length === 10 || value.length === 13) {
                if (value.length === 13) {
                    this.value = value.substring(0, 3) + '-' + value.substring(3);
                }
            }
        });

        // Number of copies validation
        const copiesInput = document.getElementById('numberOfCopies');
        copiesInput.addEventListener('input', function() {
            if (this.value < 0) this.value = 0;
            if (this.value > 9999) this.value = 9999;
        });

        // Form submission enhancement
        form.addEventListener('submit', function(e) {
            successMessage.style.display = 'none';
            errorMessage.style.display = 'none';
            
            // Additional validation
            const title = document.getElementById('title').value.trim();
            const author = document.getElementById('author').value.trim();
            const isbn = document.getElementById('isbn').value.trim();
            
            if (title.length < 2) {
                e.preventDefault();
                errorMessage.textContent = 'Title must be at least 2 characters long';
                errorMessage.style.display = 'block';
                return false;
            }
            
            if (author.length < 2) {
                e.preventDefault();
                errorMessage.textContent = 'Author name must be at least 2 characters long';
                errorMessage.style.display = 'block';
                return false;
            }
            
            const isbnDigits = isbn.replace(/[^0-9]/g, '');
            if (isbnDigits.length !== 10 && isbnDigits.length !== 13) {
                e.preventDefault();
                errorMessage.textContent = 'ISBN must be 10 or 13 digits';
                errorMessage.style.display = 'block';
                return false;
            }
        });
    </script>
</body>
</html>
