CREATE DATABASE IF NOT EXISTS jms_pae CHARACTER SET utf8mb4;
USE jms_pae;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    rol ENUM('estudiante', 'administrador') NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE estudiantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    grado VARCHAR(50) NOT NULL,
    estado ENUM('Pendiente', 'Entregado') DEFAULT 'Pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE entregas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    estudiante_id INT NOT NULL,
    estado VARCHAR(20) NOT NULL,
    fecha DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id) ON DELETE CASCADE
);

-- Usuario admin por defecto (password: admin123)
INSERT INTO usuarios (nombre, apellido, rol, password) 
VALUES ('Admin', 'Sistema', 'administrador', '$2y$10$e0NRzQ5KqZqZqZqZqZqZqOxH5xH5xH5xH5xH5xH5xH5xH5xH5xH5x');