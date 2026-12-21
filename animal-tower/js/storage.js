/* ==========================================================
   storage.js - localStorage による永続化
   (ランキング[毎週日曜日自動リセット]・ベストスコア・サウンド/音量・台座サイズ・なまえ)
   ========================================================== */
(function () {
    'use strict';

    const KEY = {
        ranking: 'animalTower.ranking.v2',
        week: 'animalTower.rankingWeek.v2',
        best: 'animalTower.best.v1',
        sound: 'animalTower.sound.v1',
        name: 'animalTower.name.v1',
        seVol: 'animalTower.seVol.v1',
        bgmVol: 'animalTower.bgmVol.v1',
        baseSize: 'animalTower.baseSize.v1',
        bgTheme: 'animalTower.bgTheme.v1',
        newsSeen: 'animalTower.newsSeen.v1',
        customSets: 'animalTower.customSets.v1',
    };
    const MAX_RANK = 10;
    const VALID_THEMES = ['forest', 'sea', 'night', 'snow', 'jungle'];
    const VALID_BASE_SIZES = [190, 230, 270];
    const CUSTOM_SET_COUNT = 3;
    const CUSTOM_MAX_IDS = 20;

    function normalizeBaseSize(s) {
        const n = Number(s);
        return VALID_BASE_SIZES.includes(n) ? n : 230;
    }

    function normalizeCustomSets(raw) {
        const baseSets = [];
        const srcSets = raw && Array.isArray(raw.sets) ? raw.sets : [];
        for (let i = 0; i < CUSTOM_SET_COUNT; i++) {
            const s = srcSets[i] && typeof srcSets[i] === 'object' ? srcSets[i] : {};
            const rawIds = Array.isArray(s.ids) ? s.ids : [];
            const ids = [];
            for (const id of rawIds) {
                if (typeof id === 'string' && id && !ids.includes(id)) {
                    ids.push(id);
                    if (ids.length >= CUSTOM_MAX_IDS) break;
                }
            }
            const bg = VALID_THEMES.includes(s.bg) ? s.bg : 'forest';
            baseSets.push({ ids, bg });
        }
        const act = Number(raw && raw.active);
        const active = [0, 1, 2].includes(act) ? act : 0;
        return { active, sets: baseSets };
    }

    /**
     * 直近の日曜日 00:00:00 (週の起点) の日付文字列 (YYYY-MM-DD) を返す
     */
    function getCurrentWeekKey() {
        const now = new Date();
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const day = d.getDay(); // 0 = 日曜日
        d.setDate(d.getDate() - day);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dt = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dt}`;
    }

    function read(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw == null ? fallback : JSON.parse(raw);
        } catch (e) {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) { /* プライベートモード等では無視 */ }
    }

    /** 毎週日曜日にランキングデータをデータベース(localStorage)から自動削除する */
    function checkWeeklyReset() {
        const curWeek = getCurrentWeekKey();
        const savedWeek = read(KEY.week, null);
        if (savedWeek !== curWeek) {
            write(KEY.ranking, []);
            write(KEY.week, curWeek);
            return true;
        }
        return false;
    }

    const Storage = {
        getWeekKey() {
            return getCurrentWeekKey();
        },

        getRanking(baseSize) {
            checkWeeklyReset();
            const raw = read(KEY.ranking, []);
            const list = Array.isArray(raw) ? raw : [];
            if (baseSize === undefined) return list;
            const target = normalizeBaseSize(baseSize);
            return list
                .filter((e) => normalizeBaseSize(e.baseSize) === target)
                .sort((a, b) => b.score - a.score || b.count - a.count || a.date - b.date);
        },

        /** エントリーを追加し、同じ台座サイズ内でのランクイン順位(1始まり)を返す。圏外なら 0 */
        addRanking(entry) {
            checkWeeklyReset();
            const list = this.getRanking();
            list.push(entry);
            list.sort((a, b) => b.score - a.score || b.count - a.count || a.date - b.date);
            const counts = { 190: 0, 230: 0, 270: 0 };
            const trimmed = [];
            for (const item of list) {
                const sz = normalizeBaseSize(item.baseSize);
                if (counts[sz] < MAX_RANK) {
                    counts[sz] += 1;
                    trimmed.push(item);
                }
            }
            write(KEY.ranking, trimmed);
            const entrySize = normalizeBaseSize(entry.baseSize);
            const sameSize = trimmed.filter((e) => normalizeBaseSize(e.baseSize) === entrySize);
            const idx = sameSize.findIndex((e) => e.id === entry.id);
            return idx + 1;
        },

        renameRanking(id, name) {
            checkWeeklyReset();
            const list = this.getRanking();
            const e = list.find((x) => x.id === id);
            if (e) {
                e.name = name;
                write(KEY.ranking, list);
            }
        },

        removeRanking(id) {
            checkWeeklyReset();
            const list = this.getRanking().filter((x) => x.id !== id);
            write(KEY.ranking, list);
        },

        getBest() {
            return Number(read(KEY.best, 0)) || 0;
        },

        setBest(v) {
            write(KEY.best, v);
        },

        getSound() {
            return read(KEY.sound, true) !== false;
        },

        setSound(on) {
            write(KEY.sound, !!on);
        },

        getName() {
            return String(read(KEY.name, '') || '');
        },

        setName(name) {
            write(KEY.name, name);
        },

        getSEVolume() {
            const v = read(KEY.seVol, 0.7);
            return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0.7;
        },

        setSEVolume(v) {
            write(KEY.seVol, Math.max(0, Math.min(1, Number(v) || 0)));
        },

        getBGMVolume() {
            const v = read(KEY.bgmVol, 0.4);
            return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : 0.4;
        },

        setBGMVolume(v) {
            write(KEY.bgmVol, Math.max(0, Math.min(1, Number(v) || 0)));
        },

        /** 台座の幅: 190 (ちいさめ), 230 (ふつう), 270 (おおきめ) */
        getBaseSize() {
            const s = Number(read(KEY.baseSize, 230));
            return [190, 230, 270].includes(s) ? s : 230;
        },

        setBaseSize(s) {
            write(KEY.baseSize, Number(s) || 230);
        },

        getBgTheme() {
            const t = read(KEY.bgTheme, 'forest');
            return VALID_THEMES.includes(t) ? t : 'forest';
        },

        setBgTheme(t) {
            if (VALID_THEMES.includes(t)) write(KEY.bgTheme, t);
        },

        getNewsSeen() {
            const v = read(KEY.newsSeen, null);
            return typeof v === 'string' && v ? v : null;
        },

        setNewsSeen(date) {
            if (typeof date === 'string' && date) write(KEY.newsSeen, date);
        },

        getCustomSets() {
            return normalizeCustomSets(read(KEY.customSets, null));
        },

        setCustomSets(data) {
            write(KEY.customSets, normalizeCustomSets(data));
        },
    };

    window.TowerStorage = Storage;
})();
