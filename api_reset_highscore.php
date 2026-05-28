<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Method tidak diizinkan');
}

$input = json_decode(file_get_contents('php://input'), true);
$user_id = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : ($input['user_id'] ?? null);

if (empty($user_id)) {
    json_response(false, 'User tidak teridentifikasi');
}

// Reset user stats
$stmt = $conn->prepare("UPDATE user_stats SET high_score = 0, best_time = 0 WHERE user_id = ?");
$stmt->bind_param("i", $user_id);

if ($stmt->execute()) {
    json_response(true, 'High score berhasil direset', [
        'high_score' => 0,
        'best_time' => 0
    ]);
} else {
    json_response(false, 'Gagal mereset high score: ' . $conn->error);
}
?>