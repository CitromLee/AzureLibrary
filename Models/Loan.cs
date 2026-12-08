using System.ComponentModel.DataAnnotations;

namespace AzureLibrary.Models
{
    public class Loan
    {
        public int Id { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Érvénytelen könyvazonosító!")]
        public int BookId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "Érvénytelen felhasználó azonosító!")]
        public int UserId { get; set; }
        public DateTime LoanDate { get; set; } = DateTime.Now;
        public DateTime? ReturnDate { get; set; } = DateTime.Now;

        public bool IsReturned { get; set; } = false;
    }
}
