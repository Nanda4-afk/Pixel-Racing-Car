<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(false, 'Method tidak diizinkan');
}

$user_id = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : ($_GET['user_id'] ?? null);

if (empty($user_id)) {
    json_response(false, 'User tidak teridentifikasi');
}

// Ambil statistik user
$stmt = $conn->prepare("SELECT high_score, best_time, total_games FROM user_stats WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stats = $result->fetch_assoc();
    json_response(true, 'Data berhasil diambil', $stats);
} else {
    json_response(true, 'Data berhasil diambil', [
        'high_score' => 0,
        'best_time' => 0,
        'total_games' => 0
    ]);
}
?>