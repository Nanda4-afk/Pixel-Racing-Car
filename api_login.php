<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Method tidak diizinkan');
}

$input = json_decode(file_get_contents('php://input'), true);
$username = clean_input($input['username'] ?? '');
$password = $input['password'] ?? '';

// Validasi input
if (empty($username) || empty($password)) {
    json_response(false, 'Username dan password harus diisi');
}

// Cek user di database
$stmt = $conn->prepare("SELECT id, username, password FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    json_response(false, 'Username atau password salah');
}

$user = $result->fetch_assoc();

// Verifikasi password
if (password_verify($password, $user['password'])) {
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    
    // Ambil statistik user
    $stmt = $conn->prepare("SELECT high_score, best_time FROM user_stats WHERE user_id = ?");
    $stmt->bind_param("i", $user['id']);
    $stmt->execute();
    $stats_result = $stmt->get_result();
    
    if ($stats_result->num_rows > 0) {
        $stats = $stats_result->fetch_assoc();
    } else {
        $stats = ['high_score' => 0, 'best_time' => 0];
    }
    
    json_response(true, 'Login berhasil', [
        'user_id' => $user['id'],
        'username' => $user['username'],
        'high_score' => $stats['high_score'],
        'best_time' => $stats['best_time']
    ]);
} else {
    json_response(false, 'Username atau password salah');
}
?>