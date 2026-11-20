<?php
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

$estudianteId = $data['estudianteId'];
$estado = $data['estado'];
$fecha = date('Y-m-d', strtotime($data['fecha']));

// Actualizar estado del estudiante
$stmt = $pdo->prepare("UPDATE estudiantes SET estado=? WHERE id=?");
$stmt->execute([$estado, $estudianteId]);

// Registrar en historial
$stmt = $pdo->prepare("INSERT INTO entregas (estudiante_id, estado, fecha) VALUES (?, ?, ?)");
$stmt->execute([$estudianteId, $estado, $fecha]);

echo json_encode(['success' => true]);
?>