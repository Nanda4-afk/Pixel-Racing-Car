<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Method tidak diizinkan');
}

$input = json_decode(file_get_contents('php://input'), true);
$user_id = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : ($input['user_id'] ?? null);
$username = isset($_SESSION['username']) ? $_SESSION['username'] : ($input['username'] ?? 'Guest');
$score = intval($input['score'] ?? 0);
$time_survived = intval($input['time_survived'] ?? 0);

// Validasi
if (empty($user_id) || empty($username)) {
    json_response(false, 'User tidak teridentifikasi');
}

// Simpan score ke history
$stmt = $conn->prepare("INSERT INTO scores (user_id, username, score, time_survived) VALUES (?, ?, ?, ?)");
$stmt->bind_param("isii", $user_id, $username, $score, $time_survived);
$stmt->execute();

// Update user_stats jika score lebih tinggi atau time lebih lama
$stmt = $conn->prepare("SELECT high_score, best_time, total_games FROM user_stats WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stats = $result->fetch_assoc();
    $new_high_score = max($stats['high_score'], $score);
    $new_best_time = max($stats['best_time'], $time_survived);
    $new_total_games = $stats['total_games'] + 1;
    
    $stmt = $conn->prepare("UPDATE user_stats SET high_score = ?, best_time = ?, total_games = ? WHERE user_id = ?");
    $stmt->bind_param("iiii", $new_high_score, $new_best_time, $new_total_games, $user_id);
    $stmt->execute();
} else {
    // Jika belum ada stats, buat baru
    $stmt = $conn->prepare("INSERT INTO user_stats (user_id, username, high_score, best_time, total_games) VALUES (?, ?, ?, ?, 1)");
    $stmt->bind_param("isii", $user_id, $username, $score, $time_survived);
    $stmt->execute();
    $new_high_score = $score;
    $new_best_time = $time_survived;
}

json_response(true, 'Score berhasil disimpan', [
    'high_score' => $new_high_score,
    'best_time' => $new_best_time
]);
?>