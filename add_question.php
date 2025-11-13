<?php
include 'config.php';
header('Content-Type: application/json');

if ($_POST) {
    $numero = trim($_POST['numero'] ?? '');
    $texto = trim($_POST['texto'] ?? '');
    $descripcion_legal = trim($_POST['descripcion_legal'] ?? '');

    if (empty($numero) || empty($texto) || empty($descripcion_legal)) {
        echo json_encode(['success' => false, 'message' => 'Todos los campos son requeridos']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO preguntas (numero, texto, descripcion_legal) VALUES (?, ?, ?)");
    try {
        $stmt->execute([$numero, $texto, $descripcion_legal]);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error al agregar: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}
?> 





