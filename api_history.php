<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_response(false, 'Method tidak diizinkan');
}

// Ambil 20 game terakhir
$query = "
    SELECT 
        username,
        score,
        time_survived,
        played_at
    FROM scores
    ORDER BY played_at DESC
    LIMIT 20
";

$result = $conn->query($query);

if ($result) {
    $history = [];
    while ($row = $result->fetch_assoc()) {
        $history[] = [
            'username' => $row['username'],
            'score' => (int)$row['score'],
            'time_survived' => (int)$row['time_survived'],
            'played_at' => $row['played_at']
        ];
    }
    
    json_response(true, 'History berhasil dimuat', $history);
} else {
    json_response(false, 'Gagal memuat history: ' . $conn->error);
}
?>