<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Method tidak diizinkan');
}

// Generate guest username
$guest_username = 'Guest' . rand(1000, 9999);

// Cek apakah username guest sudah ada (sangat jarang terjadi)
$stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$stmt->bind_param("s", $guest_username);
$stmt->execute();
$result = $stmt->get_result();

// Jika sudah ada, generate ulang
while ($result->num_rows > 0) {
    $guest_username = 'Guest' . rand(1000, 9999);
    $stmt->bind_param("s", $guest_username);
    $stmt->execute();
    $result = $stmt->get_result();
}

// Password default untuk guest
$guest_password = password_hash('guest123', PASSWORD_DEFAULT);

// Insert guest user
$stmt = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
$stmt->bind_param("ss", $guest_username, $guest_password);

if ($stmt->execute()) {
    $user_id = $conn->insert_id;
    
    // Buat entry di user_stats
    $stmt = $conn->prepare("INSERT INTO user_stats (user_id, username) VALUES (?, ?)");
    $stmt->bind_param("is", $user_id, $guest_username);
    $stmt->execute();
    
    // Set session
    $_SESSION['user_id'] = $user_id;
    $_SESSION['username'] = $guest_username;
    
    json_response(true, 'Guest login berhasil', [
        'user_id' => $user_id,
        'username' => $guest_username,
        'high_score' => 0,
        'best_time' => 0
    ]);
} else {
    json_response(false, 'Guest login gagal: ' . $conn->error);
}
?>