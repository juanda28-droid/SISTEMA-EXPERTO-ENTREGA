<?php
include 'config.php';
header('Content-Type: application/json');

$stmt = $pdo->prepare("SELECT * FROM preguntas ORDER BY numero ASC");
$stmt->execute();
$questions = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'questions' => $questions]);
?>


