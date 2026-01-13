export interface Book {
  id?: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  publicationDate: string | number[];  // Backend sends [year, month, day] array
  numberOfCopies: number;
  borrowedCopies?: number;  // Number of copies currently borrowed
  imagePath?: string;
  imageUrl?: string;  // Backend also uses imageUrl
}

export const SAMPLE_BOOK: Book = {
  title: "The Postman Book",
  author: "Postman User",
  isbn: "1212015323",
  category: "Testing",
  publicationDate: "2023-01-15",
  numberOfCopies: 10,
  imagePath: "https://picsum.photos/seed/1212015323/300/450"
};

export const TEST_BOOKS: Book[] = [
  {
    title: "The Postman Book",
    author: "Postman User",
    isbn: "1212015323",
    category: "Testing",
    publicationDate: "2023-01-15",
    numberOfCopies: 10
  },
  {
    title: "Angular in Action",
    author: "Jeremy Wilken",
    isbn: "9781617293412",
    category: "Programming",
    publicationDate: "2018-03-01",
    numberOfCopies: 15
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    isbn: "9780132350884",
    category: "Software Engineering",
    publicationDate: "2008-08-01",
    numberOfCopies: 20
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    isbn: "9780135957059",
    category: "Software Engineering",
    publicationDate: "2019-09-13",
    numberOfCopies: 12
  }
];
