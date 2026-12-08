using AzureLibrary.Models;
using AzureLibrary.Data;
using SQLitePCL;

namespace AzureLibrary.Services
{
    public class LoanService
    {
        private readonly LibraryDbContext _context;

        public LoanService(LibraryDbContext context)
        {
            _context = context;
        }

        public List<Loan> GetAllLoans()
        {
            return _context.Loans.ToList();
        }

        public Loan? GetLoanById(int id)
        {
            return _context.Loans.FirstOrDefault(loan => loan.Id == id);
        }

        public bool BorrowBook(int bookId, int userId)
        {
            var book = _context.Books.FirstOrDefault(book => book.Id == bookId);
            var user = _context.Users.FirstOrDefault(user => user.Id == userId);

            if (book == null || user == null) { return false; }

            if (!book.IsAvailable || book.IsDeleted) { return false; }

            var loan = new Loan
            {
                BookId = bookId,
                UserId = userId
            };

            _context.Loans.Add(loan);

            book.IsAvailable = false;
            _context.SaveChanges();

            return true;
        }

        public bool ReturnBook(int loanId)
        {
            var loan = GetLoanById(loanId);
            if (loan == null || loan.IsReturned) { return false; }

            var book = _context.Books.FirstOrDefault(book => book.Id == loan.BookId);

            if (book == null) { return false; }

            loan.IsReturned = true;
            loan.ReturnDate = DateTime.Now;

            book.IsAvailable = true;
            _context.SaveChanges();

            return true;
        }

        public object GetLoanDetails()
        {
            var loans = from loan in _context.Loans
                        join book in _context.Books
                            on loan.BookId equals book.Id
                        join user in _context.Users
                            on loan.UserId equals user.Id
                        select new
                        {
                            LoanId = loan.Id,
                            BookTitle = book.Title,
                            Author = book.Author,
                            UserName = user.Name,
                            UserEmail = user.Email,
                            LoanDate = loan.LoanDate,
                            ReturnDate = loan.ReturnDate,
                            IsReturned = loan.IsReturned
                        };
            return loans.ToList();
        }

        public object GetActiveLoans()
        {
            var loans = from loan in _context.Loans
                        join book in _context.Books
                            on loan.BookId equals book.Id
                        join user in _context.Users
                            on loan.UserId equals user.Id
                        where !loan.IsReturned
                        select new
                        {
                            LoanId = loan.Id,
                            BookTitle = book.Title,
                            Author = book.Author,
                            UserName = user.Name,
                            UserEmail = user.Email,
                            LoanDate = loan.LoanDate
                        };

            return loans.ToList();
        }

        public object GetReturnedLoans()
        {
            var loans = from loan in _context.Loans
                        join book in _context.Books
                            on loan.BookId equals book.Id
                        join user in _context.Users
                            on loan.UserId equals user.Id
                        where loan.IsReturned
                        select new
                        {
                            LoanId = loan.Id,
                            BookTitle = book.Title,
                            Author = book.Author,
                            UserName = user.Name,
                            UserEmail = user.Email,
                            LoanDate = loan.LoanDate,
                            ReturnDate = loan.ReturnDate
                        };
            return loans.ToList();
        }

        public object GetLoansByUser(int userId)
        {
            var loans = from loan in _context.Loans
                        join book in _context.Books
                            on loan.BookId equals book.Id
                        join user in _context.Users
                            on loan.UserId equals user.Id
                        where loan.UserId == userId
                        select new
                        {
                            LoanId = loan.Id,
                            BookTitle = book.Title,
                            Author = book.Author,
                            UserName = user.Name,
                            UserEmail = user.Email,
                            LoanDate = loan.LoanDate
                        };
            return loans.ToList();
        }
    }
}
