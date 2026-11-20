<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$nombre = $data['nombre'] ?? '';
$apellido = $data['apellido'] ?? '';
$rol = $data['rol'] ?? 'estudiante';
$password = $data['password'] ?? '';

if (empty($nombre) || empty($apellido) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Todos los campos son obligatorios']);
    exit;
}

// Verificar si ya existe
$stmt = $pdo->prepare("SELECT id FROM usuarios WHERE nombre = ? AND apellido = ?");
$stmt->execute([$nombre, $apellido]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'El usuario ya existe']);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO usuarios (nombre, apellido, rol, password) VALUES (?, ?, ?, ?)");
$stmt->execute([$nombre, $apellido, $rol, $hashedPassword]);

echo json_encode(['success' => true, 'message' => 'Cuenta creada exitosamente']);
?>