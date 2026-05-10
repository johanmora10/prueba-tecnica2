# 🏢 Sistema de Gestión de Usuarios - Fullstack

Este proyecto es una solución administrativa robusta que implementa un flujo completo de autenticación y autorización utilizando **JWT (JSON Web Tokens)**. Está construido con una arquitectura desacoplada: un **Backend en .NET 8** y un **Frontend en React**.

## 🔑 Credenciales de Acceso Rápido
Para facilitar la revisión, el sistema ya cuenta con dos perfiles configurados mediante el script de base de datos incluido:

| Rol | Correo Electrónico | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@demo.com` | `Admin123!` |
| **Usuario** | `user@demo.com` | `User123!` |

---

## 🛠️ Tecnologías Utilizadas
* **Backend:** .NET 8, Entity Framework Core, SQL Server.
* **Frontend:** React, Axios, React Router.
* **Base de Datos:** SQL Server (Transact-SQL).

---

## 📂 Estructura del Repositorio
* **`/backend`**: API RESTful con controladores documentados y lógica de seguridad.
* **`/frontend`**: Interfaz de usuario moderna y responsiva.
* **`script.sql`**: Archivo maestro para la creación de la base de datos y carga de datos demo.

---

## ⚙️ Instrucciones de Configuración

### 1. Preparación de la Base de Datos
1. Abra su gestor de **SQL Server Management Studio (SSMS)**.
2. Copie y ejecute el contenido del archivo **`script.sql`** (ubicado en la raíz de este proyecto).
3. Esto creará automáticamente la base de datos `PruebaTecnicaDB` y la tabla `Users` con los registros necesarios para el login.

### 2. Configuración del Backend
1. Diríjase a la carpeta `/backend`.
2. Revise el archivo `appsettings.json` y asegúrese de que la cadena de conexión apunte a su servidor local:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=localhost;Database=PruebaTecnicaDB;Trusted_Connection=True;TrustServerCertificate=True;"
   }