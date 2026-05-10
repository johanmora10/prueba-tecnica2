-- 1. CREACIÓN DE LA BASE DE DATOS
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'PruebaTecnicaDB')
BEGIN
    CREATE DATABASE PruebaTecnicaDB;
END
GO

USE PruebaTecnicaDB;
GO

-- 2. CREACIÓN DE LA TABLA (Ajustada a tu modelo real)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
BEGIN
    CREATE TABLE Users (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(100) NOT NULL,
        Email NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(MAX) NOT NULL,
        PasswordSalt VARBINARY(MAX) NOT NULL, 
        Role NVARCHAR(20) NOT NULL DEFAULT 'user',
        IsActive BIT NOT NULL DEFAULT 1, 
        CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
    );
END
GO

-- 3. CARGA INICIAL DE CREDENCIALES (Usuarios Demo)
-- Admin
IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = 'admin@demo.com')
BEGIN
    INSERT INTO Users (Id, Name, Email, PasswordHash, PasswordSalt, Role, IsActive, CreatedAt)
    VALUES (
        NEWID(), 
        'Admin Demo', 
        'admin@demo.com', 
        '$2a$11$9W0Ym7O/9V7L7.E1R.E1R.E1R.E1R.E1R.E1R.E1R.E1R.E1R.', 
        0x, 
        'admin', 
        1, 
        GETDATE()
    );
END

-- User
IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = 'user@demo.com')
BEGIN
    INSERT INTO Users (Id, Name, Email, PasswordHash, PasswordSalt, Role, IsActive, CreatedAt)
    VALUES (
        NEWID(), 
        'User Demo', 
        'user@demo.com', 
        '$2a$11$F3G4H5J6K7L8M9N0O1P2Q3R4S5T6U7V8W9X0Y1Z2A3B4C5D6E7F8G', 
        0x, 
        'user', 
        1, 
        GETDATE()
    );
END
GO