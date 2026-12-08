using System.ComponentModel.DataAnnotations;

namespace AzureLibrary.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Kötelező felhasználónevet megadni!")]
        [StringLength(100, ErrorMessage = "Maximum 100 betű hosszú nevet adhat meg.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Kötelező email-t megadni!")]
        [EmailAddress(ErrorMessage = "Érvénytelen e-mail cím.")]
        [StringLength(50, ErrorMessage = "Maximum 50 karakter hosszú email-t adhat meg.")]
        public string Email { get; set; } = string.Empty;
        public DateTime RegisteredAt { get; set; } = DateTime.Now;

        public bool IsDeleted { get; set; } = false;
    }
}
