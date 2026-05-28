(function () {
    const userInp = document.getElementById('user');
    const passInp = document.getElementById('pass');
    const btnLogin = document.getElementById('btnLogin');
    const btnGuest = document.getElementById('btnGuest');
    const toRegister = document.getElementById('toRegister');

    // Cek apakah sudah login
    const existing = localStorage.getItem('playerName');
    if (existing) {
        window.location.href = 'menu.html';
    }

    btnLogin.addEventListener('click', async () => {
        const username = (userInp.value || '').trim();
        const password = passInp.value || '';

        if (!username || !password) {
            Popup.warning('Username dan password harus diisi');
            return;
        }

        try {
            const response = await fetch('api_login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();

            if (result.success) {
                // Simpan data user ke localStorage
                localStorage.setItem('playerName', result.data.username);
                localStorage.setItem('userId', result.data.user_id);
                localStorage.setItem('highScore', result.data.high_score);
                localStorage.setItem('bestTime', result.data.best_time);
                
                Popup.success('Login berhasil! Selamat bermain.', 'Selamat Datang!');
                
                setTimeout(() => {
                    window.location.href = 'menu.html';
                }, 1500);
            } else {
                Popup.error(result.message || 'Login gagal', 'Login Gagal');
            }
        } catch (error) {
            console.error('Login error:', error);
            Popup.error('Terjadi kesalahan saat login. Silakan coba lagi.', 'Error');
        }
    });

    btnGuest.addEventListener('click', async () => {
        try {
            const response = await fetch('api_guest.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                // Simpan data guest ke localStorage
                localStorage.setItem('playerName', result.data.username);
                localStorage.setItem('userId', result.data.user_id);
                localStorage.setItem('highScore', result.data.high_score);
                localStorage.setItem('bestTime', result.data.best_time);
                
                window.location.href = 'menu.html';
            } else {
                Popup.error(result.message || 'Guest login gagal', 'Login Gagal');
            }
        } catch (error) {
            console.error('Guest login error:', error);
            Popup.error('Terjadi kesalahan saat guest login. Silakan coba lagi.', 'Error');
        }
    });

    toRegister.addEventListener('click', () => {
        window.location.href = 'register.html';
    });

    // Enter key support
    passInp.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            btnLogin.click();
        }
    });
})();