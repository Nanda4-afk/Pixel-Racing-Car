(function () {
    console.log('History.js loaded');
    
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const backBtn = document.getElementById('backToMenu');

    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;

            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            if (targetTab === 'leaderboard') {
                loadLeaderboard();
            } else if (targetTab === 'history') {
                loadHistory();
            }
        });
    });

    // Back button
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            console.log('Back button clicked');
            window.location.href = 'menu.html';
        });
    } else {
        console.error('Back button not found!');
    }

    // Format time helper
    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    // Format date helper
    function formatDate(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return 'Baru saja';
            if (diffMins < 60) return diffMins + ' menit lalu';
            if (diffHours < 24) return diffHours + ' jam lalu';
            if (diffDays < 7) return diffDays + ' hari lalu';

            return date.toLocaleDateString('id-ID', { 
                day: 'numeric', 
                month: 'short', 
                year: 'numeric' 
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return dateString;
        }
    }

    // Load Leaderboard
    async function loadLeaderboard() {
        console.log('Loading leaderboard...');
        const loadingEl = document.getElementById('leaderboardLoading');
        const listEl = document.getElementById('leaderboardList');
        const emptyEl = document.getElementById('leaderboardEmpty');
        const tabContent = document.getElementById('leaderboard');

        if (!loadingEl || !listEl || !emptyEl) {
            console.error('Leaderboard elements not found!');
            return;
        }

        loadingEl.style.display = 'block';
        listEl.innerHTML = '';
        emptyEl.style.display = 'none';

        try {
            console.log('Fetching api_leaderboard.php...');
            const response = await fetch('api_leaderboard.php');
            console.log('Response status:', response.status);
            
            const result = await response.json();
            console.log('Leaderboard result:', result);

            loadingEl.style.display = 'none';

            if (result.success && result.data && result.data.length > 0) {
                listEl.innerHTML = result.data.map((player, index) => {
                    const rank = index + 1;
                    const rankClass = rank === 1 ? 'top1' : rank === 2 ? 'top2' : rank === 3 ? 'top3' : '';
                    
                    // Handle undefined/null values
                    const username = player.username || 'Unknown';
                    const highScore = player.high_score || 0;
                    const bestTime = player.best_time || 0;
                    const totalGames = player.total_games || 0;
                    
                    return `
                        <div class="leaderboard-item ${rankClass}">
                            <div class="rank">#${rank}</div>
                            <div class="player-info">
                                <div class="player-name">${username}</div>
                                <div class="player-stats">
                                    ${totalGames} games played
                                </div>
                            </div>
                            <div class="score-display">
                                <div class="score-value">${highScore}</div>
                                <div class="score-time">${formatTime(bestTime)}</div>
                            </div>
                        </div>
                    `;
                }).join('');
                
                // Check if scrollable and add fade indicator
                setTimeout(() => {
                    if (listEl.scrollHeight > listEl.clientHeight) {
                        tabContent.classList.add('has-scroll');
                    } else {
                        tabContent.classList.remove('has-scroll');
                    }
                }, 100);
            } else {
                console.log('No leaderboard data');
                emptyEl.style.display = 'block';
            }
        } catch (error) {
            console.error('Load leaderboard error:', error);
            loadingEl.style.display = 'none';
            listEl.innerHTML = `
                <div class="empty-state">
                    <p>Gagal memuat leaderboard</p>
                    <p style="font-size: 12px; color: #666; margin-top: 10px;">
                        Error: ${error.message}<br>
                        Pastikan database sudah dibuat dan file api_leaderboard.php ada
                    </p>
                </div>
            `;
        }
    }

    // Load History
    async function loadHistory() {
        console.log('Loading history...');
        const loadingEl = document.getElementById('historyLoading');
        const listEl = document.getElementById('historyList');
        const emptyEl = document.getElementById('historyEmpty');
        const tabContent = document.getElementById('history');

        if (!loadingEl || !listEl || !emptyEl) {
            console.error('History elements not found!');
            return;
        }

        loadingEl.style.display = 'block';
        listEl.innerHTML = '';
        emptyEl.style.display = 'none';

        try {
            console.log('Fetching api_history.php...');
            const response = await fetch('api_history.php');
            console.log('Response status:', response.status);
            
            const result = await response.json();
            console.log('History result:', result);

            loadingEl.style.display = 'none';

            if (result.success && result.data && result.data.length > 0) {
                listEl.innerHTML = result.data.map(game => {
                    // Handle undefined/null values
                    const username = game.username || 'Unknown';
                    const score = game.score || 0;
                    const timeSurvived = game.time_survived || 0;
                    const playedAt = game.played_at || new Date().toISOString();
                    
                    return `
                        <div class="history-item">
                            <div class="history-left">
                                <div class="history-username">${username}</div>
                                <div class="history-date">${formatDate(playedAt)}</div>
                            </div>
                            <div class="history-right">
                                <div class="history-score">${score}</div>
                                <div class="history-time">${formatTime(timeSurvived)}</div>
                            </div>
                        </div>
                    `;
                }).join('');
                
                // Check if scrollable and add fade indicator
                setTimeout(() => {
                    if (listEl.scrollHeight > listEl.clientHeight) {
                        tabContent.classList.add('has-scroll');
                    } else {
                        tabContent.classList.remove('has-scroll');
                    }
                }, 100);
            } else {
                console.log('No history data');
                emptyEl.style.display = 'block';
            }
        } catch (error) {
            console.error('Load history error:', error);
            loadingEl.style.display = 'none';
            listEl.innerHTML = `
                <div class="empty-state">
                    <p>Gagal memuat riwayat</p>
                    <p style="font-size: 12px; color: #666; margin-top: 10px;">
                        Error: ${error.message}<br>
                        Pastikan database sudah dibuat dan file api_history.php ada
                    </p>
                </div>
            `;
        }
    }

    // Initial load
    console.log('Starting initial load...');
    loadLeaderboard();
})();