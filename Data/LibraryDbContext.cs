using AzureLibrary.Models;
using Microsoft.EntityFrameworkCore;

namespace AzureLibrary.Data
{
    public class LibraryDbContext : DbContext
    {
        public LibraryDbContext(DbContextOptions<LibraryDbContext> options) : base(options)
        {
        }

        public DbSet<Book> Books { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Loan> Loans { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Loan>()
            .HasOne<Book>()
            .WithMany()
            .HasForeignKey(loan => loan.BookId)
            .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Loan>()
            .HasOne<User>()
            .WithMany()
            .HasForeignKey(loan => loan.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
