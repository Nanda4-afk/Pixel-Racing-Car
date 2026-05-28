<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(false, 'Method tidak diizinkan');
}

$input = json_decode(file_get_contents('php://input'), true);
$username = clean_input($input['username'] ?? '');
$password = $input['password'] ?? '';
$confirmPassword = $input['confirmPassword'] ?? '';

// Validasi username
if (empty($username)) {
    json_response(false, 'Username tidak boleh kosong');
}
if (strlen($username) < 4) {
    json_response(false, 'Username minimal 4 karakter');
}
if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
    json_response(false, 'Username hanya boleh huruf, angka, dan underscore');
}

// Validasi password
if (empty($password)) {
    json_response(false, 'Password tidak boleh kosong');
}
if (strlen($password) < 6) {
    json_response(false, 'Password minimal 6 karakter');
}
if ($password !== $confirmPassword) {
    json_response(false, 'Password dan konfirmasi password tidak sama');
}

// Cek apakah username sudah ada
$stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    json_response(false, 'Username sudah dipakai, silakan pilih username lain');
}

// Hash password
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Insert user baru
$stmt = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
$stmt->bind_param("ss", $username, $hashed_password);

if ($stmt->execute()) {
    $user_id = $conn->insert_id;
    
    // Buat entry di user_stats
    $stmt = $conn->prepare("INSERT INTO user_stats (user_id, username) VALUES (?, ?)");
    $stmt->bind_param("is", $user_id, $username);
    $stmt->execute();
    
    json_response(true, 'Registrasi berhasil! Silakan login', [
        'username' => $username
    ]);
} else {
    json_response(false, 'Registrasi gagal: ' . $conn->error);
}
?>