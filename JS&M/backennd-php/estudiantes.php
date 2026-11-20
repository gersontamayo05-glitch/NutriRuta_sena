<?php
require_once 'config.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'getAll':
        $stmt = $pdo->query("SELECT * FROM estudiantes ORDER BY id DESC");
        $estudiantes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $estudiantes]);
        break;
        
    case 'create':
        $data = json_decode(file_get_contents('php://input'), true)['data'];
        $stmt = $pdo->prepare("INSERT INTO estudiantes (nombre, apellido, grado, estado) VALUES (?, ?, ?, ?)");
        $stmt->execute([$data['nombre'], $data['apellido'], $data['grado'], $data['estado']]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
        break;
        
    case 'update':
        $input = json_decode(file_get_contents('php://input'), true);
        $data = $input['data'];
        $id = $input['id'];
        $stmt = $pdo->prepare("UPDATE estudiantes SET nombre=?, apellido=?, grado=?, estado=? WHERE id=?");
        $stmt->execute([$data['nombre'], $data['apellido'], $data['grado'], $data['estado'], $id]);
        echo json_encode(['success' => true]);
        break;
        
    case 'delete':
        $id = $_GET['id'];
        $stmt = $pdo->prepare("DELETE FROM estudiantes WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Acción no válida']);
}
?>