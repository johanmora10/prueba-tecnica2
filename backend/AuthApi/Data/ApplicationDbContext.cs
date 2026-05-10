using Microsoft.EntityFrameworkCore;

namespace AuthApi.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        //  tabla de SQL Server
        public DbSet<UserEntity> Users { get; set; }
    }


    public class UserEntity
        {
            public Guid Id { get; set; }
            public string Email { get; set; } = string.Empty;
            public string PasswordHash { get; set; } = string.Empty;

            public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();

            public string Name { get; set; } = string.Empty;
            public string Role { get; set; } = "user";
            public bool IsActive { get; set; } = true;

            public DateTime CreatedAt { get; set; } = DateTime.Now;
        }
}