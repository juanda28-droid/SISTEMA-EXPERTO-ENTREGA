<?php
$servername = "localhost";
$username = "root";
$password = ""; // Vacío por defecto en XAMPP
$dbname = "usuarios_db";

try {
    $pdo = new PDO("mysql:host=$servername;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "Conexión exitosa a la DB.";
} catch(PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}
?>


