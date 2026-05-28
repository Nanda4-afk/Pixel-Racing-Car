<?php
// Prevent any output before JSON
ob_start();

session_start();
require_once 'config.php';

// Clear any previous output
ob_end_clean();

// Set header
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    echo json_encode([
        'success' => false,
        'message' => 'Method tidak diizinkan'
    ]);
    exit;
}

try {
    // Ambil top 10 players UNIK berdasarkan high score
    // GROUP BY user_id untuk memastikan setiap user hanya muncul 1x
    $query = "
        SELECT 
            us.user_id,
            us.username,
            COALESCE(us.high_score, 0) as high_score,
            COALESCE(us.best_time, 0) as best_time,
            COALESCE(us.total_games, 0) as total_games
        FROM user_stats us
        WHERE COALESCE(us.high_score, 0) > 0
        GROUP BY us.user_id, us.username, us.high_score, us.best_time, us.total_games
        ORDER BY us.high_score DESC, us.best_time DESC
        LIMIT 10
    ";

    $result = $conn->query($query);

    if ($result === false) {
        echo json_encode([
            'success' => false,
            'message' => 'Query error: ' . $conn->error
        ]);
        exit;
    }

    $leaderboard = [];
    $rank = 1;
    
    while ($row = $result->fetch_assoc()) {
        $leaderboard[] = [
            'rank' => $rank,
            'username' => $row['username'],
            'high_score' => (int)$row['high_score'],
            'best_time' => (int)$row['best_time'],
            'total_games' => (int)$row['total_games']
        ];
        $rank++;
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Leaderboard berhasil dimuat',
        'data' => $leaderboard
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>