(function () {
    const userInp = document.getElementById('user');
    const passInp = document.getElementById('pass');
    const confirmPassInp = document.getElementById('confirmPass');
    const btnRegister = document.getElementById('btnRegister');
    const toLogin = document.getElementById('toLogin');

    // Cek apakah sudah login
    const existing = localStorage.getItem('playerName');
    if (existing) {
        window.location.href = 'menu.html';
    }

    btnRegister.addEventListener('click', async () => {
        const username = (userInp.value || '').trim();
        const password = passInp.value || '';
        const confirmPassword = confirmPassInp.value || '';

        // Validasi username
        if (!username) {
            Popup.warning('Username tidak boleh kosong');
            return;
        }
        if (username.length < 4) {
            Popup.warning('Username minimal 4 karakter');
            return;
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            Popup.warning('Username hanya boleh huruf, angka, dan underscore');
            return;
        }

        // Validasi password
        if (!password) {
            Popup.warning('Password tidak boleh kosong');
            return;
        }
        if (password.length < 6) {
            Popup.warning('Password minimal 6 karakter');
            return;
        }

        // Validasi konfirmasi password
        if (password !== confirmPassword) {
            Popup.error('Password dan konfirmasi password tidak sama', 'Password Tidak Cocok');
            return;
        }

        try {
            const response = await fetch('api_register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    username, 
                    password, 
                    confirmPassword 
                })
            });

            const result = await response.json();

            if (result.success) {
                Popup.success('Registrasi berhasil! Silakan login dengan akun Anda.', 'Registrasi Berhasil!');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                Popup.error(result.message || 'Registrasi gagal', 'Registrasi Gagal');
            }
        } catch (error) {
            console.error('Register error:', error);
            Popup.error('Terjadi kesalahan saat registrasi. Silakan coba lagi.', 'Error');
        }
    });

    toLogin.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // Enter key support
    confirmPassInp.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            btnRegister.click();
        }
    });
})();