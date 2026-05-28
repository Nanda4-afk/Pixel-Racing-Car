console.log('Game.js loaded!');

// Audio variables
let bgMusic = null;
let gameoverSound = null;

// Initialize audio
function initAudio() {
    try {
        // Background music
        bgMusic = new Audio('background.mp3');
        bgMusic.loop = true;
        bgMusic.volume = 0.3;
        
        // Gameover sound
        gameoverSound = new Audio('gameover.mp3');
        gameoverSound.volume = 0.5;
    } catch (error) {
        console.log('Audio initialization error:', error);
    }
}

// Play background music if enabled
function playBackgroundMusic() {
    try {
        const musicEnabled = localStorage.getItem('musicEnabled') === 'true';
        
        if (bgMusic && musicEnabled) {
            bgMusic.play().catch(e => {
                console.log('Background music play failed:', e);
            });
        }
    } catch (error) {
        console.log('Play background music error:', error);
    }
}

// Pause background music
function pauseBackgroundMusic() {
    try {
        if (bgMusic) {
            bgMusic.pause();
        }
    } catch (error) {
        console.log('Pause background music error:', error);
    }
}

// Play gameover sound
function playGameoverSound() {
    try {
        if (gameoverSound) {
            gameoverSound.currentTime = 0;
            gameoverSound.play().catch(e => {
                console.log('Gameover sound play failed:', e);
            });
        }
    } catch (error) {
        console.log('Play gameover sound error:', error);
    }
}

// ========== FUNGSI BARU: SIMPAN SCORE KE DATABASE ==========
async function saveScoreToDatabase(score, timeSurvived) {
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('playerName');
    
    if (!userId || !username) {
        console.log('User tidak teridentifikasi, score tidak disimpan ke database');
        return;
    }
    
    try {
        const response = await fetch('api_save_score.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: userId,
                username: username,
                score: score,
                time_survived: timeSurvived
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('Score berhasil disimpan ke database');
            // Update localStorage dengan nilai terbaru dari database
            localStorage.setItem('highScore', result.data.high_score);
            localStorage.setItem('bestTime', result.data.best_time);
            
            return result.data;
        } else {
            console.error('Gagal menyimpan score:', result.message);
            return null;
        }
    } catch (error) {
        console.error('Error saving score:', error);
        return null;
    }
}
// ========== AKHIR FUNGSI BARU ==========

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM ready, initializing game...');

    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas not found!');
        return;
    }
    const ctx = canvas.getContext('2d');
    const highBtn = document.getElementById('highBtn');
    const curEl = document.getElementById('currentOverlay');
    const timeEl = document.getElementById('timerOverlay');
    const retryBtnBottom = document.getElementById('retryBtnBottom');
    const backBtn = document.getElementById('backToMenu');
    const loadingEl = document.getElementById('loading');

    loadingEl.style.display = 'none';
    console.log('Loading hidden, starting game...');

    // Set canvas size ke window size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Area bermain tetap portrait di tengah
    const PLAY_W = 400;
    const PLAY_H = 600;
    const PLAY_X = (canvas.width - PLAY_W) / 2;
    const PLAY_Y = (canvas.height - PLAY_H) / 2;

    let score = 0;
    let highScore = parseInt(localStorage.getItem('highScore') || '0', 10);
    let gameSpeed = 3;
    let gameRunning = true;
    let isGameOver = false;
    let roadOffset = 0;

    const player = {
        x: PLAY_X + PLAY_W / 2,
        y: PLAY_Y + PLAY_H - 100,
        width: 56,
        height: 84,
        speed: 3
    };

    let enemies = [];
    const lanes = [
        PLAY_X + PLAY_W / 4, 
        PLAY_X + PLAY_W / 2, 
        PLAY_X + (PLAY_W / 4) * 3
    ];
    const keys = {};

    let gameStartTime = Date.now();
    let elapsedTime = 0;
    let timerInterval = null;
    let bestTime = parseInt(localStorage.getItem('bestTime') || '0', 10);

    window.addEventListener('keydown', e => {
        keys[e.key] = true;
        if ((e.key === 'r' || e.key === 'R') && isGameOver) restartGame();
    });

    window.addEventListener('keyup', e => {
        keys[e.key] = false;
    });

    const images = {
        road: new Image(),
        player: new Image(),
        enemy1: new Image(),
        enemy2: new Image(),
        enemy3: new Image(),
        gameover: new Image()
    };

    images.road.src = 'Background-jalan.png';
    images.player.src = 'mobil 3.png';
    images.enemy1.src = 'mobil 1.png';
    images.enemy2.src = 'mobil 2.png';
    images.enemy3.src = 'Truk.png';
    images.gameover.src = 'you lose.png';

    // Initialize audio
    initAudio();
    
    // Play background music if enabled - TAMBAH DELAY untuk pastikan user interaction
    setTimeout(() => {
        playBackgroundMusic();
    }, 500);

    function formatTime(s) {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return m + ':' + (sec < 10 ? '0' : '') + sec;
    }

    function startTimer() {
        try {
            gameStartTime = Date.now();
            elapsedTime = 0;
            if (timerInterval) clearInterval(timerInterval);
            timerInterval = setInterval(() => {
                if (gameRunning && !isGameOver) {
                    elapsedTime = Math.floor((Date.now() - gameStartTime) / 1000);
                    if (timeEl) {
                        timeEl.textContent = 'Time: ' + formatTime(elapsedTime);
                    }
                }
            }, 200);
        } catch (error) {
            console.log('Timer error:', error);
        }
    }

    function stopTimer() {
        try {
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
        } catch (error) {
            console.log('Stop timer error:', error);
        }
    }

    function updateUI() {
        try {
            if (highBtn) highBtn.textContent = 'High: ' + highScore;
            if (curEl) curEl.textContent = 'Score: ' + score;
            if (timeEl) timeEl.textContent = 'Time: ' + formatTime(elapsedTime);
        } catch (error) {
            console.log('Update UI error:', error);
        }
    }

    function drawRoad() {
        try {
            // Gambar background landscape fullscreen tanpa zoom berlebihan
            if (images.road.complete && images.road.naturalWidth > 0) {
                const imgW = images.road.width;
                const imgH = images.road.height;
                
                // Scale untuk fit di layar tanpa zoom berlebihan
                const scaleW = canvas.width / imgW;
                const scaleH = canvas.height / imgH;
                const scale = Math.min(scaleW, scaleH); // Gunakan min agar tidak zoom berlebihan
                
                const scaledW = imgW * scale;
                const scaledH = imgH * scale;
                
                // Center background
                const bgX = (canvas.width - scaledW) / 2;
                const bgY = ((roadOffset % scaledH) - scaledH);
                
                // Draw background berulang vertikal
                const repeats = Math.ceil(canvas.height / scaledH) + 2;
                for (let i = 0; i < repeats; i++) {
                    ctx.drawImage(images.road, bgX, bgY + (i * scaledH), scaledW, scaledH);
                }
                
                roadOffset += gameSpeed;
            } else {
                // Fallback background
                ctx.fillStyle = '#5a7c99';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            
            // TIDAK ADA garis-garis lagi - background bersih
            
        } catch (error) {
            console.log('Draw road error:', error);
        }
    }

    function drawCar(x, y, img, w, h, fallbackColor) {
        try {
            if (img && img.complete && img.naturalWidth > 0) {
                ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
            } else {
                ctx.fillStyle = fallbackColor;
                ctx.fillRect(x - w / 2, y - h / 2, w, h);
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.strokeRect(x - w / 2, y - h / 2, w, h);
            }
        } catch (error) {
            console.log('Draw car error:', error);
        }
    }

    function spawnEnemy() {
        try {
            const lane = lanes[Math.floor(Math.random() * lanes.length)];
            const enemyImgs = [
                { img: images.enemy1, color: '#ff0000' },
                { img: images.enemy2, color: '#0000ff' },
                { img: images.enemy3, color: '#666666' }
            ];
            const enemy = enemyImgs[Math.floor(Math.random() * enemyImgs.length)];

            enemies.push({
                x: lane,
                y: -84,
                width: 56,
                height: 84,
                image: enemy.img,
                color: enemy.color
            });
        } catch (error) {
            console.log('Spawn enemy error:', error);
        }
    }

    function checkCollision(a, b) {
        try {
            const pad = 8;
            return a.x - a.width / 2 < b.x + b.width / 2 - pad &&
                a.x + a.width / 2 > b.x - b.width / 2 + pad &&
                a.y - a.height / 2 < b.y + b.height / 2 - pad &&
                a.y + a.height / 2 > b.y - b.height / 2 + pad;
        } catch (error) {
            console.log('Check collision error:', error);
            return false;
        }
    }

    function update() {
        if (!gameRunning || isGameOver) return;

        try {
            const minX = PLAY_X + player.width / 2;
            const maxX = PLAY_X + PLAY_W - player.width / 2;

            if ((keys['ArrowLeft'] || keys['a'] || keys['A']) && player.x > minX) {
                player.x -= player.speed;
            }
            if ((keys['ArrowRight'] || keys['d'] || keys['D']) && player.x < maxX) {
                player.x += player.speed;
            }

            // Update enemies
            for (let i = enemies.length - 1; i >= 0; i--) {
                enemies[i].y += gameSpeed;

                if (checkCollision(player, enemies[i])) {
                    endGame();
                    return;
                }

                if (enemies[i].y > PLAY_Y + PLAY_H + 84) {
                    enemies.splice(i, 1);
                    score += 10;
                    if (score % 50 === 0 && gameSpeed < 6) {
                        gameSpeed += 0.2;
                    }
                    if (curEl) {
                        curEl.textContent = 'Score: ' + score;
                    }
                }
            }

            // Spawn new enemies
            if (Math.random() < 0.005) {
                spawnEnemy();
            }
        } catch (error) {
            console.log('Update error:', error);
        }
    }

    function draw() {
        try {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawRoad();

            if (!isGameOver) {
                // Draw player
                drawCar(player.x, player.y, images.player, player.width, player.height, '#00ff00');

                // Draw enemies
                enemies.forEach(e => {
                    drawCar(e.x, e.y, e.image, e.width, e.height, e.color);
                });
            } else {
                // Game over overlay di area bermain
                ctx.fillStyle = 'rgba(0,0,0,0.8)';
                ctx.fillRect(PLAY_X, PLAY_Y, PLAY_W, PLAY_H);
                
                if (images.gameover.complete && images.gameover.naturalWidth > 0) {
                    ctx.drawImage(images.gameover, PLAY_X, PLAY_Y, PLAY_W, PLAY_H);
                } else {
                    ctx.font = 'bold 40px Courier New';
                    ctx.fillStyle = '#fff';
                    ctx.textAlign = 'center';
                    ctx.fillText('YOU LOSE', PLAY_X + PLAY_W / 2, PLAY_Y + PLAY_H * 0.25);
                }

                const cx = PLAY_X + PLAY_W / 2;
                ctx.font = '20px Courier New';
                ctx.textAlign = 'center';

                ctx.fillStyle = 'rgba(20,40,70,0.95)';
                ctx.fillRect(cx - 130, PLAY_Y + PLAY_H * 0.40 - 18, 260, 36);
                ctx.fillStyle = '#cfe6ff';
                ctx.fillText('Score: ' + score, cx, PLAY_Y + PLAY_H * 0.40 + 8);

                ctx.fillStyle = 'rgba(20,40,70,0.95)';
                ctx.fillRect(cx - 130, PLAY_Y + PLAY_H * 0.50 - 18, 260, 36);
                ctx.fillStyle = '#fff3a0';
                ctx.fillText('Best: ' + formatTime(bestTime), cx, PLAY_Y + PLAY_H * 0.50 + 8);

                ctx.fillStyle = 'rgba(20,40,70,0.95)';
                ctx.fillRect(cx - 130, PLAY_Y + PLAY_H * 0.60 - 18, 260, 36);
                ctx.fillStyle = '#a0e0ff';
                ctx.fillText('Your Time: ' + formatTime(elapsedTime), cx, PLAY_Y + PLAY_H * 0.60 + 8);
            }
        } catch (error) {
            console.log('Draw error:', error);
        }
    }

    function gameLoop() {
        try {
            update();
            draw();
            requestAnimationFrame(gameLoop);
        } catch (error) {
            console.log('Game loop error:', error);
        }
    }

    // ========== FUNGSI endGame() YANG SUDAH DIMODIFIKASI ==========
    async function endGame() {
        try {
            isGameOver = true;
            gameRunning = false;
            stopTimer();
            
            // Play gameover sound
            playGameoverSound();
            
            // Pause background music
            pauseBackgroundMusic();

            // ========== TAMBAHAN BARU: Simpan score ke database ==========
            const savedData = await saveScoreToDatabase(score, elapsedTime);
            
            if (savedData) {
                // Update dari database
                highScore = savedData.high_score;
                bestTime = savedData.best_time;
            } else {
                // Fallback jika database gagal, gunakan localStorage
                if (elapsedTime > bestTime) {
                    bestTime = elapsedTime;
                    localStorage.setItem('bestTime', bestTime);
                }

                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('highScore', highScore);
                }
            }
            // ========== AKHIR TAMBAHAN BARU ==========

            updateUI();

            if (curEl) curEl.style.display = 'none';
            if (timeEl) timeEl.style.display = 'none';
            if (highBtn) highBtn.style.display = 'none';

            if (retryBtnBottom) {
                retryBtnBottom.style.display = 'block';
                retryBtnBottom.focus();
            }
        } catch (error) {
            console.log('End game error:', error);
            // Fallback minimal jika error terjadi
            isGameOver = true;
            gameRunning = false;
        }
    }

    function restartGame() {
        try {
            score = 0;
            gameSpeed = 2;
            enemies = [];
            player.x = PLAY_X + PLAY_W / 2;
            player.y = PLAY_Y + PLAY_H - 100;
            isGameOver = false;
            gameRunning = true;
            roadOffset = 0;

            if (curEl) curEl.style.display = '';
            if (timeEl) timeEl.style.display = '';
            if (highBtn) highBtn.style.display = '';
            if (retryBtnBottom) retryBtnBottom.style.display = 'none';

            // Play background music again if enabled
            setTimeout(() => {
                playBackgroundMusic();
            }, 300);

            startTimer();
            if (curEl) curEl.textContent = 'Score: 0';
            updateUI();
        } catch (error) {
            console.log('Restart game error:', error);
        }
    }

    if (retryBtnBottom) {
        retryBtnBottom.addEventListener('click', restartGame);
        retryBtnBottom.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                restartGame();
            }
        });
    }

    if (highBtn) {
        highBtn.addEventListener('click', () => {
            alert('High Score: ' + highScore);
        });
    }

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            stopTimer();
            // Pause background music saat kembali ke menu
            pauseBackgroundMusic();
            window.location.href = 'menu.html';
        });
    }

    updateUI();
    startTimer();

    console.log('Starting game loop...');
    requestAnimationFrame(gameLoop);

    // Handle window resize
    function resizeCanvas() {
        try {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            
            // Recalculate play area
            const PLAY_W_NEW = 400;
            const PLAY_H_NEW = 600;
            const PLAY_X_NEW = (canvas.width - PLAY_W_NEW) / 2;
            const PLAY_Y_NEW = (canvas.height - PLAY_H_NEW) / 2;
            
            // Update constants (we need to make them accessible)
            window.PLAY_X = PLAY_X_NEW;
            window.PLAY_Y = PLAY_Y_NEW;
        } catch (error) {
            console.log('Resize canvas error:', error);
        }
    }
    
    window.addEventListener('resize', resizeCanvas);

    console.log('Game initialized!');

}); // End of DOMContentLoaded