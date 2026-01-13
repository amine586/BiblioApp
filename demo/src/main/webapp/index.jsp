<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Welcome</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 50px; text-align: center; }
        h1 { color: #333; }
        .button-container { margin-top: 30px; }
        .button-container a {
            display: inline-block;
            background-color: #007bff;
            color: white;
            padding: 15px 30px;
            margin: 10px;
            text-decoration: none;
            border-radius: 5px;
            font-size: 18px;
            transition: background-color 0.3s ease;
        }
        .button-container a:hover {
            background-color: #0056b3;
        }
    </style>
</head>
<body>
    <h1>Welcome to the Book Management System</h1>
    <div class="button-container">
        <a href="add-book.jsp">Add New Book</a>
        <a href="list-books.jsp">View All Books</a>
    </div>
</body>
</html>
