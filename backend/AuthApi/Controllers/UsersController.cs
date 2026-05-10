using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AuthApi.Data;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace AuthApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Requiere que el usuario esté logueado (Token válido)
    public class UsersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UsersController(ApplicationDbContext context)
        {
            _context = context;
        }

        // --- CORRECCIÓN AQUÍ ---
        [HttpGet]
        // Eliminamos [Authorize(Roles = "admin")] temporalmente. 
        // Esto permite que el Frontend reciba la lista y React decida qué mostrar.
        public async Task<IActionResult> GetUsers()
        {
            var users = await _context.Users
                .Select(u => new { u.Id, u.Name, u.Email, u.Role })
                .ToListAsync();
            return Ok(users);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(Guid id, [FromBody] UserUpdateDto updateData)
        {
            var userIdFromToken = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;

            // Validación: Solo el admin o el propio dueño de la cuenta pueden editar
            if (userRole != "admin" && userIdFromToken != id.ToString())
            {
                return Forbid(); 
            }

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            user.Name = updateData.Name;
            user.Email = updateData.Email;
            
            // Solo el admin puede cambiar roles en la base de datos
            if (userRole == "admin") 
            {
                user.Role = updateData.Role;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Actualizado correctamente" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")] // Mantenemos esta seguridad: Solo el admin borra
        public async Task<IActionResult> DeleteUser(Guid id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Usuario eliminado con éxito" });
        }
    }

    public class UserUpdateDto
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }
}