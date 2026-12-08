using AzureLibrary.Data;
using AzureLibrary.Models;
using Microsoft.OpenApi.MicrosoftExtensions;

namespace AzureLibrary.Services
{
    public class BookService(LibraryDbContext context)
    {
        private readonly LibraryDbContext _context = context;

        public List<Book> GetAllBooks()
        {
            return _context.Books
                .Where(book => !book.IsDeleted)
                .ToList();
        }

        public Book? GetBookById(int id)
        {
            return _context.Books.FirstOrDefault(book => book.Id == id);
        }

        public bool HasLoans(int id)
        {
            return _context.Loans.Any(loan => loan.BookId == id);
        }

        public Book AddBook(Book book)
        {
            _context.Books.Add(book);
            _context.SaveChanges();
            return book;
        }

        public bool DeleteBook(int id)
        {
            var book = GetBookById(id);

            if (book == null || book.IsDeleted) { return false; }

            book.IsDeleted = true;
            _context.SaveChanges();

            return true;
        }

        public bool UpdateBook(int id, Book updatedBook)
        {
            var existingBook = GetBookById(id);

            if (existingBook == null) { return false; }

            existingBook.Title = updatedBook.Title;
            existingBook.Author = updatedBook.Author;
            existingBook.PublishedYear = updatedBook.PublishedYear;
            existingBook.IsAvailable = updatedBook.IsAvailable;

            _context.SaveChanges();

            return true;
        }

        public List<Book> SearchBooks(string? title, string? author, int? year, bool? isAvailable)
        {
            var query = _context.Books
                .Where(book => !book.IsDeleted)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(title))
                query = query.Where(book => book.Title.Contains(title));

            if (!string.IsNullOrWhiteSpace(author))
                query = query.Where(book => book.Author.Contains(author));

            if (year.HasValue)
                query = query.Where(book => book.PublishedYear == year.Value);

            if (isAvailable.HasValue)
                query = query.Where(book => book.IsAvailable == isAvailable.Value);

            return query.ToList();
        }
    }
}
