using AzureLibrary.Models;
using AzureLibrary.Services;
using Microsoft.AspNetCore.Mvc;

namespace AzureLibrary.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LoanController(LoanService loanService) : ControllerBase
    {
        private readonly LoanService _loanService = loanService;

        [HttpGet]
        public ActionResult<List<Loan>> GetAllLoans()
        {
            return Ok(_loanService.GetAllLoans());
        }

        [HttpGet("{id}")]
        public ActionResult<Loan> GetLoanById(int id)
        {
            var loan = _loanService.GetLoanById(id);

            if (loan == null)
            {
                return NotFound();
            }
            return Ok(loan);
        }

        [HttpPost("borrow")]
        public IActionResult BorrowBook(int bookId, int userId)
        {
            var success = _loanService.BorrowBook(bookId, userId);

            if (!success)
            {
                return BadRequest("Kölcsönzés nem sikerült, ellenőrizd a könyvet, olvasót!");
            }

            return Ok("A könyv sikeresen kikölcsönözve.");
        }

        [HttpGet("details")]
        public IActionResult GetLoanDetails()
        {
            var loans = _loanService.GetLoanDetails();

            return Ok(loans);
        }

        [HttpGet("active")]
        public IActionResult GetActiveLoans()
        {
            return Ok(_loanService.GetActiveLoans());
        }

        [HttpGet("returned")]
        public IActionResult GetReturnedLoans()
        {
            return Ok(_loanService.GetReturnedLoans());
        }

        [HttpGet("user/{userId}")]
        public IActionResult GetLoansByUser(int userId)
        {
            var loans = _loanService.GetLoansByUser(userId);

            return Ok(loans);
        }

        [HttpPost("return/{loanId}")]
        public IActionResult ReturnBook(int loanId)
        {
            var success = _loanService.ReturnBook(loanId);

            if (!success)
            {
                return BadRequest("A visszavét nem sikerült.");
            }

            return Ok("A könyv sikeresen visszavéve.");
        }
    }
}
