/* ==========================================================
   platform.js - 実行環境判定 (PWA / ブラウザ / TWA)
   ========================================================== */
(function () {
    'use strict';

    const TWA_STORAGE_KEY = 'animal-tower-twa';

    function detectTWA() {
        try {
            const params = new URLSearchParams(window.location.search);
            if (params.get('source') === 'twa') {
                localStorage.setItem(TWA_STORAGE_KEY, '1');
                return true;
            }
            if (localStorage.getItem(TWA_STORAGE_KEY) === '1') {
                return true;
            }
        } catch (e) { /* プライベートモード等では無視 */ }

        if (typeof document.referrer === 'string' && document.referrer.startsWith('android-app://')) {
            return true;
        }
        return false;
    }

    // 起動時に一度判定し、source=twa の永続化を確実に行う
    detectTWA();

    window.TowerPlatform = {
        isTWA: detectTWA,
    };
})();
