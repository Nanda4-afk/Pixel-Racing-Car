// Popup Notification System
const Popup = {
    overlay: null,

    init() {
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.className = 'popup-overlay';
            document.body.appendChild(this.overlay);

            this.overlay.addEventListener('click', (e) => {
                if (e.target === this.overlay) {
                    this.hide();
                }
            });
        }
    },

    show(options) {
        this.init();

        const {
            type = 'info',
            title = 'Notification',
            message = '',
            buttons = [{ text: 'OK', primary: true }],
            icon = this.getIcon(type)
        } = options;

        this.overlay.innerHTML = `
            <div class="popup-box ${type}">
                <div class="popup-header">
                    <div class="popup-icon">${icon}</div>
                    <div class="popup-title">${title}</div>
                </div>
                <div class="popup-message">${message}</div>
                <div class="popup-buttons">
                    ${buttons.map((btn, index) => {
                        const btnClass = btn.primary ? 'popup-btn-primary' : 
                                       btn.danger ? 'popup-btn-danger' : 
                                       'popup-btn-secondary';
                        return `<button class="popup-btn ${btnClass}" data-index="${index}">${btn.text}</button>`;
                    }).join('')}
                </div>
            </div>
        `;

        const btnElements = this.overlay.querySelectorAll('.popup-btn');
        btnElements.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                if (buttons[index].onClick) {
                    buttons[index].onClick();
                }
                this.hide();
            });
        });

        setTimeout(() => {
            this.overlay.classList.add('show');
        }, 10);
    },

    hide() {
        if (this.overlay) {
            this.overlay.classList.remove('show');
        }
    },

    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ',
            question: '?'
        };
        return icons[type] || icons.info;
    },

    // Convenience methods
    success(message, title = 'Berhasil!') {
        this.show({
            type: 'success',
            title,
            message,
            buttons: [{ text: 'OK', primary: true }]
        });
    },

    error(message, title = 'Error!') {
        this.show({
            type: 'error',
            title,
            message,
            buttons: [{ text: 'OK', primary: true }]
        });
    },

    warning(message, title = 'Peringatan!') {
        this.show({
            type: 'warning',
            title,
            message,
            buttons: [{ text: 'OK', primary: true }]
        });
    },

    info(message, title = 'Informasi') {
        this.show({
            type: 'info',
            title,
            message,
            buttons: [{ text: 'OK', primary: true }]
        });
    },

    confirm(message, onConfirm, title = 'Konfirmasi') {
        this.show({
            type: 'question',
            title,
            message,
            buttons: [
                { text: 'Batal', primary: false },
                { text: 'Ya', primary: true, onClick: onConfirm }
            ]
        });
    }
};