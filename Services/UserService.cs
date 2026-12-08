using AzureLibrary.Models;
using AzureLibrary.Data;

namespace AzureLibrary.Services
{
    public class UserService(LibraryDbContext context)
    {
        private readonly LibraryDbContext _context = context;

        public List<User> GetAllUsers()
        {
            return _context.Users
                .Where(user => !user.IsDeleted)
                .ToList();
        }

        public User? GetUserById(int id)
        {
            return _context.Users.FirstOrDefault(
                user => user.Id == id && !user.IsDeleted);
        }

        public User AddUser(User user)
        {
            _context.Users.Add(user);
            _context.SaveChanges();

            return user;
        }

        public bool UpdateUser(int id, User updatedUser)
        {
            var existingUser = GetUserById(id);

            if (existingUser == null) { return false; }

            existingUser.Name = updatedUser.Name;
            existingUser.Email = updatedUser.Email;

            _context.SaveChanges();

            return true;
        }

        public bool DeleteUser(int id)
        {
            var user = GetUserById(id);

            if (user == null) { return false; }

            user.IsDeleted = true;

            _context.SaveChanges();
            return true;
        }
    }
}
