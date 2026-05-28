(function () {
    // Load high score dari database via localStorage
    async function loadStats() {
        const userId = localStorage.getItem('userId');
        
        if (userId) {
            try {
                const response = await fetch(`api_get_stats.php?user_id=${userId}`);
                const result = await response.json();
                
                if (result.success && result.data) {
                    localStorage.setItem('highScore', result.data.high_score);
                    localStorage.setItem('bestTime', result.data.best_time);
                    document.getElementById('highScore').textContent = result.data.high_score;
                }
            } catch (error) {
                console.error('Load stats error:', error);
                const high = parseInt(localStorage.getItem('highScore') || '0', 10);
                document.getElementById('highScore').textContent = high;
            }
        } else {
            const high = parseInt(localStorage.getItem('highScore') || '0', 10);
            document.getElementById('highScore').textContent = high;
        }
    }

    loadStats();

    function startGame() {
        window.location.href = 'Game.html';
    }

    function showControls() {
        Popup.info(
            'Gunakan ← / → atau A / D untuk bergerak.<br><br>Hindari mobil lain dan raih skor tertinggi!',
            'Cara Bermain'
        );
    }

    function showHistory() {
        window.location.href = 'history.html';
    }

    async function clearHighScore() {
        Popup.confirm(
            'Apakah Anda yakin ingin menghapus high score?',
            async () => {
                // Hapus dari localStorage
                localStorage.setItem('highScore', '0');
                localStorage.setItem('bestTime', '0');
                document.getElementById('highScore').textContent = '0';
                
                // Update juga ke database jika user login
                const userId = localStorage.getItem('userId');
                if (userId) {
                    try {
                        const response = await fetch('api_reset_highscore.php', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ user_id: userId })
                        });
                        
                        const result = await response.json();
                        
                        if (result.success) {
                            Popup.success('High score berhasil dihapus!', 'Berhasil');
                        }
                    } catch (error) {
                        console.error('Clear score error:', error);
                    }
                } else {
                    Popup.success('High score berhasil dihapus!', 'Berhasil');
                }
            },
            'Hapus High Score'
        );
    }

    // Expose functions to global scope for onclick handlers
    window.startGame = startGame;
    window.showControls = showControls;
    window.showHistory = showHistory;
    window.clearHighScore = clearHighScore;

    // Top-right login button logic
    function renderTopbar() {
        const top = document.getElementById('topbar');
        top.innerHTML = '';
        const user = localStorage.getItem('playerName');

        if (user) {
            const span = document.createElement('div');
            span.className = 'user';
            span.textContent = user;

            const btnOut = document.createElement('button');
            btnOut.textContent = 'LOGOUT';
            btnOut.onclick = () => {
                Popup.confirm(
                    'Apakah Anda yakin ingin logout?',
                    () => {
                        localStorage.removeItem('playerName');
                        localStorage.removeItem('userId');
                        localStorage.removeItem('highScore');
                        localStorage.removeItem('bestTime');
                        window.location.href = 'index.html';
                    },
                    'Logout'
                );
            };

            top.appendChild(span);
            top.appendChild(btnOut);
        } else {
            const btn = document.createElement('button');
            btn.id = 'btnLogin';
            btn.textContent = 'LOGIN';
            btn.onclick = () => window.location.href = 'index.html';
            top.appendChild(btn);
        }
    }

    // Audio controls
    function createAudioControls() {
        const topbar = document.getElementById('topbar');
        const audioBtn = document.createElement('button');
        audioBtn.id = 'audioToggle';
        
        const musicEnabled = localStorage.getItem('musicEnabled') === 'true';
        audioBtn.textContent = musicEnabled ? 'MUSIC ON' : 'MUSIC OFF';
        
        audioBtn.onclick = function() {
            const currentSetting = localStorage.getItem('musicEnabled') === 'true';
            const newSetting = !currentSetting;
            localStorage.setItem('musicEnabled', newSetting.toString());
            audioBtn.textContent = newSetting ? 'MUSIC ON' : 'MUSIC OFF';
            console.log('Music setting changed to:', newSetting ? 'ON' : 'OFF');
        };

        if (topbar.children.length > 0) {
            topbar.insertBefore(audioBtn, topbar.children[0]);
        } else {
            topbar.appendChild(audioBtn);
        }
    }

    renderTopbar();
    setTimeout(createAudioControls, 100);
})();