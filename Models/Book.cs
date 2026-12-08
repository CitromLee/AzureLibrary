using Microsoft.OpenApi.MicrosoftExtensions;
using System.ComponentModel.DataAnnotations;

namespace AzureLibrary.Models
{
    public class Book
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Kötelező könyv címet megadni!")]
        [StringLength(100, ErrorMessage = "Maximum 100 karakter a könyv nevének.")]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Kötelező szerzőt megadni!")]
        [StringLength(50, ErrorMessage = "Maximum 50 betű a szerző neve.")]
        public string Author {  get; set; } = string.Empty;

        [Range(1000, 2100, ErrorMessage = "Érvénytelen megjelenési év!")]
        public int PublishedYear { get; set; }
        public bool IsAvailable { get; set; } = true;

        public bool IsDeleted { get; set; } = false;
    }
}
