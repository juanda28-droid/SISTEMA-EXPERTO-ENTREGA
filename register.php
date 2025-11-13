<?php
include 'config.php';
header('Content-Type: application/json'); // Respuesta JSON para JS

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    // Validación básica
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Todos los campos son requeridos']);
        exit;
    }
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'La contraseña debe tener al menos 6 caracteres']);
        exit;
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Email inválido']);
        exit;
    }

    // Hash de password (seguro)
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // Insertar en DB (verifica duplicados con try-catch)
    $stmt = $pdo->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    try {
        $stmt->execute([$username, $email, $hashedPassword]);
        echo json_encode(['success' => true, 'message' => 'Usuario registrado exitosamente']);
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) { // Duplicado
            echo json_encode(['success' => false, 'message' => 'Email o username ya existe']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error interno del servidor']);
        }
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}
?>


