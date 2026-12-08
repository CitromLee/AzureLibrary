using AzureLibrary.Models;
using AzureLibrary.Services;
using Microsoft.AspNetCore.Mvc;

namespace AzureLibrary.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookController(BookService bookService) : ControllerBase
    {
        private readonly BookService _bookService = bookService;

        [HttpGet]
        public ActionResult<List<Book>> GetAllBooks()
        {
            return Ok(_bookService.GetAllBooks());
        }

        [HttpGet("{id}")]
        public ActionResult<Book> GetBookById(int id)
        {
            var book = _bookService.GetBookById(id);

            if (book == null)
            {
                return NotFound();
            }
            return Ok(book);
        }

        [HttpPost]
        public ActionResult<Book> AddBook(Book book)
        {
            var createdBook = _bookService.AddBook(book);

            return CreatedAtAction(
                nameof(GetBookById),
                new { id = createdBook.Id },
                createdBook
            );
        }

        [HttpPut("{id}")]
        public IActionResult UpdateBook(int id, Book updatedBook)
        {
            var success = _bookService.UpdateBook(id, updatedBook);

            if (!success) { return NotFound(); }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteBook(int id)
        {
            var success = _bookService.DeleteBook(id);

            if (!success) { return NotFound("A könyv nem található, vagy már törölve lett."); }

            return NoContent();
        }

        [HttpGet("search")]
        public ActionResult<List<Book>> SearchBooks(
        [FromQuery] string? title,
        [FromQuery] string? author,
        [FromQuery] int? year,
        [FromQuery] bool? isAvailable)
        {
            var books = _bookService.SearchBooks(title, author, year, isAvailable);
            return Ok(books);
        }
    }
}
