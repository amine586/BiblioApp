-- Création des tables si elles n'existent pas
CREATE TABLE IF NOT EXISTS app_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    creation_date DATETIME
);

CREATE TABLE IF NOT EXISTS Book (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(13) NOT NULL,
    category VARCHAR(100) NOT NULL,
    publicationDate DATE,
    numberOfCopies INT NOT NULL,
    borrowedCopies INT DEFAULT 0,
    imagePath VARCHAR(1024)
);

CREATE TABLE IF NOT EXISTS Loan (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    book_id BIGINT NOT NULL,
    borrowDate DATETIME NOT NULL,
    returnDate DATETIME,
    FOREIGN KEY (user_id) REFERENCES app_user(id),
    FOREIGN KEY (book_id) REFERENCES Book(id)
);

-- Insertion des utilisateurs
-- Mot de passe : "admin123" et "user123" (en clair, à changer avec bcrypt en production)
INSERT INTO app_user (email, password, role, creation_date) VALUES
('admin@biblio.com', 'admin123', 'ADMIN', NOW()),
('user@biblio.com', 'user123', 'USER', NOW()),
('marie.dupont@example.com', 'pass123', 'USER', NOW());

-- Insertion des livres
INSERT INTO Book (title, author, isbn, category, publicationDate, numberOfCopies, borrowedCopies, imagePath) VALUES
-- Romans
('Le Petit Prince', 'Antoine de Saint-Exupéry', '9782070612758', 'Roman', '1943-04-06', 5, 0, NULL),
('1984', 'George Orwell', '9780451524935', 'Science-Fiction', '1949-06-08', 3, 0, NULL),
('L''Étranger', 'Albert Camus', '9782070360024', 'Roman', '1942-01-01', 4, 0, NULL),
('Les Misérables', 'Victor Hugo', '9782070409228', 'Roman', '1862-01-01', 2, 0, NULL),
('Le Comte de Monte-Cristo', 'Alexandre Dumas', '9782253098058', 'Roman', '1844-01-01', 3, 0, NULL),

-- Science-Fiction
('Dune', 'Frank Herbert', '9780441172719', 'Science-Fiction', '1965-08-01', 4, 0, NULL),
('Fondation', 'Isaac Asimov', '9782070415694', 'Science-Fiction', '1951-06-01', 3, 0, NULL),
('Le Meilleur des mondes', 'Aldous Huxley', '9782266128568', 'Science-Fiction', '1932-01-01', 2, 0, NULL),

-- Fantasy
('Le Seigneur des Anneaux', 'J.R.R. Tolkien', '9782266154345', 'Fantasy', '1954-07-29', 5, 0, NULL),
('Harry Potter à l''école des sorciers', 'J.K. Rowling', '9782070518425', 'Fantasy', '1997-06-26', 6, 0, NULL),
('Le Trône de Fer', 'George R.R. Martin', '9782290355923', 'Fantasy', '1996-08-01', 4, 0, NULL),

-- Policier/Thriller
('Le Silence des Agneaux', 'Thomas Harris', '9782226052711', 'Thriller', '1988-01-01', 3, 0, NULL),
('La Vérité sur l''Affaire Harry Quebert', 'Joël Dicker', '9782877068345', 'Policier', '2012-09-01', 4, 0, NULL),
('Gone Girl', 'Gillian Flynn', '9780307588371', 'Thriller', '2012-06-05', 3, 0, NULL),

-- Développement personnel
('L''Alchimiste', 'Paulo Coelho', '9782290336144', 'Roman', '1988-01-01', 5, 0, NULL),
('Père riche, père pauvre', 'Robert Kiyosaki', '9782892256734', 'Développement personnel', '1997-04-01', 3, 0, NULL),

-- Sciences
('Une brève histoire du temps', 'Stephen Hawking', '9782080813015', 'Science', '1988-01-01', 2, 0, NULL),
('Sapiens', 'Yuval Noah Harari', '9782226257017', 'Histoire', '2011-01-01', 4, 0, NULL),

-- Classiques
('Orgueil et Préjugés', 'Jane Austen', '9782253063353', 'Roman', '1813-01-28', 3, 0, NULL),
('Crime et Châtiment', 'Fiodor Dostoïevski', '9782253082842', 'Roman', '1866-01-01', 2, 0, NULL),
('Madame Bovary', 'Gustave Flaubert', '9782253004714', 'Roman', '1857-01-01', 3, 0, NULL);
