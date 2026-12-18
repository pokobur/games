/* ==========================================================
   background.js - 絵本風の背景3段階 (テーマ別) と台座
   すべてオフスクリーンキャンバスに事前描画してクロスフェードする
   ========================================================== */
(function () {
    'use strict';

    const C = window.Crayon;
    const P = C.P;
    const BIG = { bounds: 800 };

    function makeLayer(W, H, k, painter, seed) {
        const c = document.createElement('canvas');
        c.width = Math.round(W * k);
        c.height = Math.round(H * k);
        const g = c.getContext('2d');
        g.scale(k, k);
        painter(g, W, H, C.rng(seed));
        return c;
    }

    function sky(g, W, H, top, bottom) {
        const grd = g.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, top);
        grd.addColorStop(1, bottom);
        g.fillStyle = grd;
        g.fillRect(0, 0, W, H);
        // 紙の質感
        g.save();
        g.globalAlpha = 0.5;
        g.fillStyle = g.createPattern(C.grain(), 'repeat');
        g.fillRect(0, 0, W, H);
        g.restore();
        // クレヨンの空ストローク
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < 70; i++) {
            const y = Math.random() * H * 0.8;
            const x = Math.random() * W;
            g.strokeStyle = 'rgba(255,255,255,.18)';
            g.lineWidth = 3 + Math.random() * 4;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + 30 + Math.random() * 50, y - 6 - Math.random() * 6);
            g.stroke();
        }
        g.restore();
    }

    function cloud(g, x, y, s, r, color = '#ffffff') {
        const pts = [];
        const n = 9;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            const rr = (i % 2 ? 0.75 : 1) * s;
            pts.push([x + Math.cos(a) * rr * 1.7, y + Math.sin(a) * rr * 0.8]);
        }
        C.shape(g, P.smooth(pts), color, { rand: r, bounds: 800, lineColor: '#9fb6cc', lineWidth: 2 });
    }

    function flower(g, x, y, r, color) {
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            C.fill(g, P.circle(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.6), color, { hatch: false });
        }
        C.fill(g, P.circle(x, y, 2), '#ffd84a', { hatch: false });
    }

    /* --- 1. 草原 --- */
    function meadow(g, W, H, r) {
        sky(g, W, H, '#a9dcff', '#eaf8ff');
        // おひさま
        g.save();
        g.strokeStyle = '#ffc93c';
        g.lineCap = 'round';
        g.lineWidth = 4;
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            g.beginPath();
            g.moveTo(60 + Math.cos(a) * 34, 70 + Math.sin(a) * 34);
            g.lineTo(60 + Math.cos(a) * 46, 70 + Math.sin(a) * 46);
            g.stroke();
        }
        g.restore();
        C.shape(g, P.circle(60, 70, 27), '#ffd84a', { rand: r, lineColor: '#e8a93a', bounds: 800 });
        C.dot(g, 52, 67, 2.2);
        C.dot(g, 68, 67, 2.2);
        C.stroke(g, P.curve(54, 76, 60, 81, 66, 76), '#a8632a', 2, { rand: r });
        cloud(g, 300, 80, 22, r);
        cloud(g, 200, 170, 15, r);
        cloud(g, 350, 230, 12, r);
        // おか
        C.shape(g, P.smooth([[-40, 470], [60, 410], [170, 440], [260, 400], [380, 430], [460, 420], [460, 640], [-40, 640]]), '#a9df8f', Object.assign({ rand: r, lineColor: '#6fa95c' }, BIG));
        C.shape(g, P.smooth([[-40, 520], [90, 480], [200, 505], [320, 470], [460, 500], [460, 640], [-40, 640]]), '#7ccb6a', Object.assign({ rand: r, lineColor: '#4f9a45' }, BIG));
        // 木
        C.shape(g, P.rrc(355, 430, 10, 40, 3), '#a86b3c', { rand: r, bounds: 800 });
        C.shape(g, P.smooth([[360, 380], [385, 395], [385, 420], [360, 430], [335, 420], [335, 395]]), '#5fb35a', { rand: r, bounds: 800 });
        C.shape(g, P.rrc(40, 455, 8, 30, 3), '#a86b3c', { rand: r, bounds: 800 });
        C.shape(g, P.smooth([[44, 420], [62, 432], [62, 452], [44, 460], [26, 452], [26, 432]]), '#6cc070', { rand: r, bounds: 800 });
        // おはな
        const colors = ['#ff8fab', '#ffffff', '#b28dff', '#ffb347'];
        for (let i = 0; i < 26; i++) {
            const x = r() * W;
            const y = 520 + r() * 75;
            if (Math.abs(x - 200) < 120 && y < 560) continue;
            flower(g, x, y, r, colors[i % colors.length]);
        }
        // 草
        g.save();
        g.strokeStyle = '#3f8a3a';
        g.lineWidth = 1.6;
        g.lineCap = 'round';
        for (let i = 0; i < 60; i++) {
            const x = r() * W, y = 500 + r() * 100;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x - 2, y - 6);
            g.moveTo(x, y);
            g.lineTo(x + 2, y - 7);
            g.stroke();
        }
        g.restore();
    }

    /* --- 2. 木の上 --- */
    function treetop(g, W, H, r) {
        sky(g, W, H, '#86c8ff', '#d8f1ff');
        cloud(g, 90, 90, 18, r);
        cloud(g, 320, 150, 14, r);
        // 鳥
        g.save();
        g.strokeStyle = '#5a3d2b';
        g.lineWidth = 2;
        g.lineCap = 'round';
        [[250, 70], [275, 85], [150, 210]].forEach(([x, y]) => {
            g.beginPath();
            g.moveTo(x - 7, y);
            g.quadraticCurveTo(x - 3, y - 5, x, y);
            g.quadraticCurveTo(x + 3, y - 5, x + 7, y);
            g.stroke();
        });
        g.restore();
        // 左右の幹と枝
        C.shape(g, P.poly([[-20, 640], [-20, 120], [22, 140], [30, 640]]), '#9c6235', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[20, 300], [90, 270], [95, 282], [24, 320]]), '#9c6235', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[420, 640], [420, 200], [380, 215], [372, 640]]), '#9c6235', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[380, 380], [310, 350], [306, 362], [378, 400]]), '#9c6235', Object.assign({ rand: r }, BIG));
        // 葉っぱのかたまり
        const leaf = (x, y, s, col) => {
            const pts = [];
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2;
                const rr = s * (i % 2 ? 0.8 : 1);
                pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]);
            }
            C.shape(g, P.smooth(pts), col, Object.assign({ rand: r, lineColor: '#3a7a35' }, BIG));
        };
        leaf(10, 110, 50, '#5fb35a');
        leaf(85, 265, 28, '#6cc070');
        leaf(400, 190, 48, '#5fb35a');
        leaf(305, 345, 26, '#6cc070');
        // 足元の葉っぱの海
        for (let i = 0; i < 9; i++) leaf(i * 52 - 10, 560 + (i % 2) * 14, 44, i % 2 ? '#4fa04c' : '#5fb35a');
        for (let i = 0; i < 7; i++) {
            C.fill(g, P.circle(30 + i * 58 + r() * 10, 540 + r() * 40, 4), '#ff6b6b', { hatch: false });
        }
    }

    /* --- 3. 雲の上 --- */
    function sky3(g, W, H, r) {
        sky(g, W, H, '#7f8fe3', '#ffd2e6');
        // ほし
        for (let i = 0; i < 40; i++) {
            const x = r() * W, y = r() * 330, s = 1 + r() * 2.2;
            g.save();
            g.fillStyle = `rgba(255,250,210,${0.5 + r() * 0.5})`;
            g.translate(x, y);
            g.rotate(r());
            g.beginPath();
            for (let j = 0; j < 10; j++) {
                const a = (j / 10) * Math.PI * 2;
                const rr = j % 2 ? s * 0.45 : s * 1.6;
                g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
            }
            g.closePath();
            g.fill();
            g.restore();
        }
        // おつきさま
        C.shape(g, P.circle(330, 80, 26), '#fff1a8', { rand: r, lineColor: '#e8c860', bounds: 800 });
        C.fill(g, P.circle(342, 72, 22), '#8d98e2', { hatch: false });
        // にじ
        const bands = ['#ff8f8f', '#ffc56b', '#fff17a', '#9be38f', '#8fc8ff', '#c39bff'];
        g.save();
        g.globalAlpha = 0.55;
        g.lineCap = 'round';
        bands.forEach((col, i) => {
            g.strokeStyle = col;
            g.lineWidth = 9;
            g.beginPath();
            g.arc(120, 520, 230 - i * 9, Math.PI * 1.08, Math.PI * 1.55);
            g.stroke();
        });
        g.restore();
        // 雲の海
        for (let i = 0; i < 8; i++) cloud(g, i * 60 - 10, 545 + (i % 2) * 18, 26, r, i % 2 ? '#fff6fb' : '#ffffff');
        for (let i = 0; i < 7; i++) cloud(g, i * 66 + 20, 590, 26, r, '#ffffff');
        cloud(g, 70, 300, 13, r, '#fff0f7');
        cloud(g, 300, 260, 16, r, '#fff0f7');
    }

    /* ==========================================================
       追加テーマ用 共通描画ヘルパー
       ========================================================== */
    function gradSky(g, W, H, stops, strokeAlpha = 0.16, r = Math.random) {
        const grd = g.createLinearGradient(0, 0, 0, H);
        stops.forEach(([pos, col]) => grd.addColorStop(pos, col));
        g.fillStyle = grd;
        g.fillRect(0, 0, W, H);
        g.save();
        g.globalAlpha = 0.48;
        g.fillStyle = g.createPattern(C.grain(), 'repeat');
        g.fillRect(0, 0, W, H);
        g.restore();
        if (strokeAlpha > 0) {
            g.save();
            g.lineCap = 'round';
            for (let i = 0; i < 65; i++) {
                const y = r() * H * 0.8;
                const x = r() * W;
                g.strokeStyle = `rgba(255,255,255,${strokeAlpha})`;
                g.lineWidth = 3 + r() * 4;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + 28 + r() * 46, y - 5 - r() * 6);
                g.stroke();
            }
            g.restore();
        }
    }

    function drawStar(g, x, y, s, alpha, color = '#fffad2', rot = 0) {
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = color;
        g.translate(x, y);
        g.rotate(rot);
        g.beginPath();
        for (let j = 0; j < 10; j++) {
            const a = (j / 10) * Math.PI * 2;
            const rr = j % 2 ? s * 0.45 : s * 1.6;
            g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        g.closePath();
        g.fill();
        g.restore();
    }

    function drawSmallFish(g, x, y, len, dir, color) {
        g.save();
        g.translate(x, y);
        g.scale(dir, 1);
        g.fillStyle = color;
        g.globalAlpha = 0.85;
        g.beginPath();
        g.ellipse(0, 0, len * 0.52, len * 0.3, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.moveTo(-len * 0.42, 0);
        g.lineTo(-len * 0.82, -len * 0.28);
        g.lineTo(-len * 0.82, len * 0.28);
        g.closePath();
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(len * 0.24, -len * 0.06, Math.max(1, len * 0.08), 0, Math.PI * 2);
        g.fill();
        g.restore();
    }

    function drawBubble(g, x, y, rad) {
        g.save();
        g.fillStyle = 'rgba(255,255,255,0.38)';
        g.strokeStyle = 'rgba(255,255,255,0.75)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(x - rad * 0.32, y - rad * 0.32, Math.max(0.8, rad * 0.26), 0, Math.PI * 2);
        g.fill();
        g.restore();
    }

    function drawBirdSilhouette(g, x, y, s = 7, color = '#5a3d2b') {
        g.save();
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x - s, y);
        g.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
        g.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y);
        g.stroke();
        g.restore();
    }

    function drawPineTree(g, x, y, s, r, snowy = true) {
        C.shape(g, P.rrc(x, y - 8 * s, 9 * s, 24 * s, 2), '#8c5a37', Object.assign({ rand: r }, BIG));
        const tiers = [
            { topY: y - 58 * s, botY: y - 34 * s, hw: 18 * s },
            { topY: y - 42 * s, botY: y - 18 * s, hw: 24 * s },
            { topY: y - 26 * s, botY: y - 2 * s, hw: 30 * s },
        ];
        tiers.slice().reverse().forEach((t) => {
            C.shape(g, P.poly([[x, t.topY], [x + t.hw, t.botY], [x - t.hw, t.botY]]), '#4f915b', Object.assign({ rand: r, lineColor: '#366940' }, BIG));
            if (snowy) {
                const mx = t.topY + (t.botY - t.topY) * 0.48;
                const mhw = t.hw * 0.48;
                C.shape(g, P.smooth([[x, t.topY - 1], [x + mhw, mx], [x + mhw * 0.35, mx + 3 * s], [x - mhw * 0.35, mx + 2 * s], [x - mhw, mx]]), '#f6fbff', Object.assign({ rand: r, lineColor: '#9abbd6', lineWidth: 1.6 }, BIG));
            }
        });
    }

    function drawLeafCluster(g, x, y, s, col, lineCol, r) {
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            const rr = s * (i % 2 ? 0.8 : 1);
            pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]);
        }
        C.shape(g, P.smooth(pts), col, Object.assign({ rand: r, lineColor: lineCol }, BIG));
    }

    function drawSunRays(g, cx, cy, rIn, rOut, color = '#ffc93c', alpha = 1) {
        g.save();
        g.globalAlpha = alpha;
        g.strokeStyle = color;
        g.lineCap = 'round';
        g.lineWidth = 3.5;
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            g.beginPath();
            g.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
            g.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
            g.stroke();
        }
        g.restore();
    }

    function drawTropLeaf(g, x, y, len, wid, angle, col, r) {
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        C.shape(g, P.smooth([[0, 0], [len * 0.45, -wid], [len, 0], [len * 0.45, wid]]), col, Object.assign({ rand: r, lineColor: '#2d6a36', lineWidth: 2 }, BIG));
        g.strokeStyle = 'rgba(255,255,255,0.35)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(4, 0);
        g.lineTo(len * 0.86, 0);
        g.stroke();
        g.restore();
    }

    function drawVine(g, x, yTop, yBot, r, col = '#449e48') {
        g.save();
        g.strokeStyle = '#367e3a';
        g.lineWidth = 2.6;
        g.lineCap = 'round';
        const midY = (yTop + yBot) / 2;
        const sway = (r() - 0.5) * 18;
        g.beginPath();
        g.moveTo(x, yTop);
        g.quadraticCurveTo(x + sway, midY, x + sway * 0.6, yBot);
        g.stroke();
        const steps = Math.max(3, Math.floor((yBot - yTop) / 24));
        for (let i = 1; i <= steps; i++) {
            const t = i / (steps + 0.5);
            const lx = x + sway * (1 - Math.abs(t - 0.5)) * 0.7;
            const ly = yTop + (yBot - yTop) * t;
            const side = i % 2 ? 1 : -1;
            C.fill(g, P.ellipse(lx + side * 6, ly, 6, 3.2, side * 0.4), col, { hatch: false });
        }
        g.restore();
    }

    /* ==========================================================
       テーマ2: うみ (sea)
       ========================================================== */
    function seaFloor(g, W, H, r) {
        gradSky(g, W, H, [[0, '#6dc8f5'], [0.45, '#a8e6fe'], [1, '#d6f7ff']], 0.14, r);
        // 海藻 (左右端)
        const seaweed = (x, yBase, h, col) => {
            g.save();
            g.fillStyle = col;
            g.strokeStyle = '#2d7d4f';
            g.lineWidth = 1.8;
            g.beginPath();
            g.moveTo(x - 6, yBase);
            g.quadraticCurveTo(x - 14, yBase - h * 0.35, x - 2, yBase - h * 0.68);
            g.quadraticCurveTo(x + 6, yBase - h * 0.88, x + 1, yBase - h);
            g.quadraticCurveTo(x + 12, yBase - h * 0.72, x + 7, yBase - h * 0.38);
            g.quadraticCurveTo(x + 10, yBase - h * 0.15, x + 6, yBase);
            g.closePath();
            g.fill();
            g.stroke();
            g.restore();
        };
        seaweed(22, 540, 110, '#4bb877');
        seaweed(38, 550, 82, '#3a9f65');
        seaweed(368, 545, 118, '#4bb877');
        seaweed(384, 555, 86, '#3a9f65');

        // 砂底
        C.shape(g, P.smooth([[-30, 515], [70, 492], [195, 510], [320, 488], [430, 508], [430, 640], [-30, 640]]), '#f6e4b8', Object.assign({ rand: r, lineColor: '#c7a46a' }, BIG));
        C.shape(g, P.smooth([[-30, 552], [95, 535], [220, 555], [345, 534], [430, 548], [430, 640], [-30, 640]]), '#ebd094', Object.assign({ rand: r, lineColor: '#b89054' }, BIG));

        // サンゴ (左右端)
        const coral = (x, y, col, lineCol) => {
            C.shape(g, P.smooth([
                [x - 7, y], [x - 16, y - 24], [x - 22, y - 42], [x - 13, y - 44], [x - 7, y - 24],
                [x - 2, y - 54], [x + 7, y - 54], [x + 6, y - 25], [x + 16, y - 40], [x + 23, y - 36], [x + 9, y]
            ]), col, Object.assign({ rand: r, lineColor: lineCol }, BIG));
        };
        coral(58, 532, '#ff8e8e', '#cc5656');
        coral(346, 526, '#ffad6b', '#cf7734');
        coral(32, 566, '#c49bff', '#855cc9');

        // 砂上の小石・貝殻
        C.fill(g, P.ellipse(86, 576, 8, 5, 0.1), '#e2c598', { hatch: false });
        C.fill(g, P.ellipse(315, 578, 9, 5, -0.15), '#ffd3c4', { hatch: false });

        // 小魚 (端寄り)
        drawSmallFish(g, 52, 195, 15, 1, '#ff9f68');
        drawSmallFish(g, 74, 212, 12, 1, '#ffd166');
        drawSmallFish(g, 344, 150, 14, -1, '#ff8fab');
        drawSmallFish(g, 326, 168, 11, -1, '#ffd166');
        drawSmallFish(g, 355, 365, 14, -1, '#68b6ff');

        // 泡 (端寄り)
        [[26, 420, 5], [38, 370, 7], [24, 315, 4], [52, 275, 6], [362, 415, 6], [376, 355, 4], [350, 290, 7], [372, 235, 5]].forEach(([bx, by, br]) => drawBubble(g, bx, by, br));
    }

    function seaMid(g, W, H, r) {
        gradSky(g, W, H, [[0, '#50c9d4'], [0.45, '#8ee5e7'], [1, '#c6f7f2']], 0.12, r);
        // 斜めの光の筋
        g.save();
        const beams = [[40, 62], [115, 48], [205, 56], [295, 42]];
        beams.forEach(([bx, bw]) => {
            const bgrd = g.createLinearGradient(bx, 0, bx + 110, H * 0.85);
            bgrd.addColorStop(0, 'rgba(255,255,255,0.26)');
            bgrd.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = bgrd;
            g.beginPath();
            g.moveTo(bx, 0);
            g.lineTo(bx + bw, 0);
            g.lineTo(bx + bw + 115, H * 0.9);
            g.lineTo(bx + 90, H * 0.9);
            g.closePath();
            g.fill();
        });
        g.restore();

        // 魚の群れ (左右端寄り)
        [[36, 132, 1], [54, 122, 1], [62, 142, 1], [32, 152, 1], [76, 134, 1]].forEach(([fx, fy, d], i) => {
            drawSmallFish(g, fx, fy, 10 + (i % 2) * 2, d, i % 2 ? '#ffd166' : '#ff9f68');
        });
        [[348, 200, -1], [366, 214, -1], [334, 222, -1], [358, 235, -1], [374, 194, -1]].forEach(([fx, fy, d], i) => {
            drawSmallFish(g, fx, fy, 10 + (i % 2) * 2, d, i % 2 ? '#78b8ff' : '#96e6a1');
        });
        [[40, 415, 1], [58, 428, 1], [30, 438, 1], [68, 412, 1]].forEach(([fx, fy, d], i) => {
            drawSmallFish(g, fx, fy, 10, d, '#ff9ebb');
        });

        // 小さな淡いクラゲ (端寄り)
        const jellyfish = (jx, jy, s, col) => {
            g.save();
            g.globalAlpha = 0.65;
            g.fillStyle = col;
            g.strokeStyle = 'rgba(255,255,255,0.8)';
            g.lineWidth = 1.6;
            g.beginPath();
            g.arc(jx, jy, 14 * s, Math.PI, 0);
            g.quadraticCurveTo(jx + 14 * s, jy + 5 * s, jx, jy + 3 * s);
            g.quadraticCurveTo(jx - 14 * s, jy + 5 * s, jx - 14 * s, jy);
            g.closePath();
            g.fill();
            g.stroke();
            g.strokeStyle = col;
            g.lineWidth = 1.4;
            [-7, 0, 7].forEach((dx, idx) => {
                g.beginPath();
                g.moveTo(jx + dx * s, jy + 3 * s);
                g.quadraticCurveTo(jx + (dx + (idx % 2 ? 4 : -4)) * s, jy + 15 * s, jx + dx * s, jy + 26 * s);
                g.stroke();
            });
            g.restore();
        };
        jellyfish(44, 275, 0.95, '#ffcce5');
        jellyfish(356, 360, 1.05, '#dcd0ff');
        jellyfish(362, 110, 0.72, '#ffe0f0');

        // 泡 (下部・端)
        [[28, 520, 6], [46, 480, 4], [358, 510, 7], [374, 465, 5], [34, 210, 5], [370, 295, 4]].forEach(([bx, by, br]) => drawBubble(g, bx, by, br));
    }

    function seaSurface(g, W, H, r) {
        // 上部は空
        gradSky(g, W, 455, [[0, '#80ccff'], [1, '#eaf8ff']], 0.16, r);
        drawSunRays(g, 62, 68, 32, 43, '#ffd84a', 0.95);
        C.shape(g, P.circle(62, 68, 25), '#ffd84a', { rand: r, lineColor: '#e8a93a', bounds: 800 });
        cloud(g, 305, 82, 20, r);
        cloud(g, 205, 155, 13, r);
        cloud(g, 355, 205, 11, r);

        // 小鳥シルエット
        drawBirdSilhouette(g, 145, 92, 6, '#5a3d2b');
        drawBirdSilhouette(g, 168, 108, 5, '#5a3d2b');
        drawBirdSilhouette(g, 255, 128, 5, '#5a3d2b');

        // 小さな島 (左端)
        C.shape(g, P.smooth([[-10, 455], [14, 426], [54, 432], [80, 455]]), '#f4d998', Object.assign({ rand: r, lineColor: '#c29b5a' }, BIG));
        // ヤシの木シルエット
        g.save();
        g.strokeStyle = '#6f4e37';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(32, 432);
        g.quadraticCurveTo(26, 405, 36, 384);
        g.stroke();
        g.strokeStyle = '#47944f';
        g.lineWidth = 2.6;
        [[-16, -4], [-12, 8], [14, -6], [16, 7], [0, -14]].forEach(([dx, dy]) => {
            g.beginPath();
            g.moveTo(36, 384);
            g.quadraticCurveTo(36 + dx * 0.6, 384 + dy - 5, 36 + dx, 384 + dy);
            g.stroke();
        });
        g.restore();

        // ヨットシルエット (右端水平線)
        C.shape(g, P.poly([[326, 444], [364, 444], [356, 454], [334, 454]]), '#a86b3c', Object.assign({ rand: r, lineWidth: 1.8 }, BIG));
        C.shape(g, P.poly([[344, 442], [344, 402], [362, 438]]), '#ffffff', Object.assign({ rand: r, lineColor: '#7a9ab8', lineWidth: 1.6 }, BIG));
        C.shape(g, P.poly([[342, 440], [342, 412], [329, 438]]), '#ffe29a', Object.assign({ rand: r, lineColor: '#b89448', lineWidth: 1.4 }, BIG));

        // 下部は水面と波
        const wgrd = g.createLinearGradient(0, 448, 0, H);
        wgrd.addColorStop(0, '#72cbf7');
        wgrd.addColorStop(1, '#3e9bd6');
        g.fillStyle = wgrd;
        g.fillRect(0, 448, W, H - 448);

        // クレヨンの波ライン
        g.save();
        g.lineCap = 'round';
        for (let row = 0; row < 5; row++) {
            const wy = 452 + row * 28;
            g.strokeStyle = row === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.42)';
            g.lineWidth = row === 0 ? 3 : 2.2;
            g.beginPath();
            for (let x = -10; x <= W + 20; x += 24) {
                if (x === -10) g.moveTo(x, wy);
                else g.quadraticCurveTo(x - 12, wy - 4, x, wy);
            }
            g.stroke();
        }
        g.restore();
    }

    /* ==========================================================
       テーマ3: よる (night)
       ========================================================== */
    function nightSunset(g, W, H, r) {
        gradSky(g, W, H, [[0, '#fa9d7c'], [0.5, '#ffc2ad'], [1, '#ffe7be']], 0.14, r);
        // 夕焼け雲 (端寄り)
        cloud(g, 82, 108, 17, r, '#ffe0d4');
        cloud(g, 315, 160, 15, r, '#ffd6ca');

        // 低い太陽 (右寄り)
        g.save();
        g.fillStyle = 'rgba(255, 224, 130, 0.35)';
        g.beginPath();
        g.arc(325, 425, 38, 0, Math.PI * 2);
        g.fill();
        g.restore();
        C.shape(g, P.circle(325, 425, 24), '#ffd66b', { rand: r, lineColor: '#e69945', bounds: 800 });

        // 小鳥シルエット
        drawBirdSilhouette(g, 92, 220, 6, '#7a495c');
        drawBirdSilhouette(g, 114, 236, 5, '#7a495c');

        // 丘シルエット2段
        C.shape(g, P.smooth([[-30, 472], [75, 438], [195, 465], [310, 434], [430, 460], [430, 640], [-30, 640]]), '#c48996', Object.assign({ rand: r, lineColor: '#8d5b6d' }, BIG));
        C.shape(g, P.smooth([[-30, 520], [100, 488], [215, 512], [335, 482], [430, 505], [430, 640], [-30, 640]]), '#8d5d75', Object.assign({ rand: r, lineColor: '#5e3c50' }, BIG));

        // 端の木シルエット
        C.shape(g, P.rrc(38, 465, 8, 32, 3), '#694458', { rand: r, bounds: 800 });
        drawLeafCluster(g, 38, 434, 20, '#784e66', '#563649', r);
        C.shape(g, P.rrc(362, 468, 9, 34, 3), '#694458', { rand: r, bounds: 800 });
        drawLeafCluster(g, 362, 436, 22, '#784e66', '#563649', r);
    }

    function nightDusk(g, W, H, r) {
        gradSky(g, W, H, [[0, '#645eb2'], [0.5, '#9183ce'], [1, '#ccc0ed']], 0.1, r);

        // 星 (上部中心に28個)
        for (let i = 0; i < 28; i++) {
            const x = 15 + r() * (W - 30);
            const y = 16 + r() * 280;
            drawStar(g, x, y, 1.2 + r() * 2, 0.45 + r() * 0.45, '#fff8c9', r() * 3);
        }

        // 木のシルエット (左右端)
        C.shape(g, P.poly([[-15, 640], [-15, 290], [22, 305], [32, 640]]), '#51447b', Object.assign({ rand: r, lineColor: '#3a2f5e' }, BIG));
        C.shape(g, P.poly([[415, 640], [415, 310], [378, 325], [368, 640]]), '#51447b', Object.assign({ rand: r, lineColor: '#3a2f5e' }, BIG));
        drawLeafCluster(g, 20, 285, 42, '#5e508d', '#3e3263', r);
        drawLeafCluster(g, 380, 305, 40, '#5e508d', '#3e3263', r);

        // 丘シルエット
        C.shape(g, P.smooth([[-30, 505], [85, 476], [205, 500], [325, 472], [430, 498], [430, 640], [-30, 640]]), '#6b5da0', Object.assign({ rand: r, lineColor: '#483b75' }, BIG));

        // ホタル (端・下部にふんわり発光)
        const fireflies = [
            [42, 435], [64, 468], [28, 495], [76, 520], [52, 555],
            [355, 428], [334, 462], [372, 492], [344, 525], [368, 558],
            [115, 545], [285, 548], [62, 365], [342, 380], [22, 398]
        ];
        fireflies.forEach(([fx, fy]) => {
            g.save();
            g.fillStyle = 'rgba(255, 240, 120, 0.32)';
            g.beginPath();
            g.arc(fx, fy, 7.5, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#fff8a8';
            g.beginPath();
            g.arc(fx, fy, 2.4, 0, Math.PI * 2);
            g.fill();
            g.restore();
        });
    }

    function nightSky(g, W, H, r) {
        // 上部は紺、下部は動物が見やすいよう少し明るい紫に
        gradSky(g, W, H, [[0, '#2a376c'], [0.52, '#51589c'], [1, '#9886cb']], 0.08, r);

        // 多くの星
        for (let i = 0; i < 58; i++) {
            const x = 10 + r() * (W - 20);
            const y = 12 + r() * 410;
            drawStar(g, x, y, 1 + r() * 2.4, 0.45 + r() * 0.55, i % 5 === 0 ? '#ffd8ea' : '#fff8c9', r() * 3);
        }

        // 大きな満月 (右上)
        g.save();
        g.fillStyle = 'rgba(255, 244, 180, 0.22)';
        g.beginPath();
        g.arc(328, 84, 46, 0, Math.PI * 2);
        g.fill();
        g.restore();
        C.shape(g, P.circle(328, 84, 32), '#fff2b2', { rand: r, lineColor: '#e5c45e', bounds: 800 });
        C.fill(g, P.circle(316, 76, 6), 'rgba(225,190,100,0.35)', { hatch: false });
        C.fill(g, P.circle(336, 94, 4.5), 'rgba(225,190,100,0.35)', { hatch: false });
        C.fill(g, P.circle(338, 71, 3), 'rgba(225,190,100,0.35)', { hatch: false });

        // 淡い夜雲
        cloud(g, 72, 165, 14, r, '#7b78b8');
        cloud(g, 330, 250, 12, r, '#7b78b8');

        // 下部の紫の丘と左右端の小さな木
        C.shape(g, P.smooth([[-30, 520], [80, 492], [200, 518], [325, 488], [430, 512], [430, 640], [-30, 640]]), '#6b5e9e', Object.assign({ rand: r, lineColor: '#483d76' }, BIG));
        C.shape(g, P.rrc(34, 492, 7, 26, 3), '#4b3f72', { rand: r, bounds: 800 });
        drawLeafCluster(g, 34, 468, 17, '#5a4d86', '#3d3262', r);
    }

    /* ==========================================================
       テーマ4: ゆき (snow)
       ========================================================== */
    function snowField(g, W, H, r) {
        gradSky(g, W, H, [[0, '#a8daf7'], [1, '#f0f9ff']], 0.14, r);
        cloud(g, 85, 84, 16, r);
        cloud(g, 318, 124, 18, r);

        // 雪の野原 2段
        C.shape(g, P.smooth([[-30, 472], [75, 448], [205, 470], [330, 444], [430, 465], [430, 640], [-30, 640]]), '#dfeffb', Object.assign({ rand: r, lineColor: '#9abbd6' }, BIG));
        C.shape(g, P.smooth([[-30, 516], [100, 494], [215, 514], [340, 492], [430, 508], [430, 640], [-30, 640]]), '#f7fbff', Object.assign({ rand: r, lineColor: '#8eb4d1' }, BIG));

        // 雪をかぶった松 (奥と右端)
        drawPineTree(g, 24, 472, 0.72, r, true);
        drawPineTree(g, 326, 474, 0.72, r, true);
        drawPineTree(g, 362, 504, 1.0, r, true);

        // 雪だるま (左端)
        const sx = 52, sy = 502;
        C.shape(g, P.circle(sx, sy + 14, 15), '#ffffff', { rand: r, lineColor: '#8eb4d1', bounds: 800 });
        C.shape(g, P.circle(sx, sy - 6, 11), '#ffffff', { rand: r, lineColor: '#8eb4d1', bounds: 800 });
        // マフラー
        C.shape(g, P.rrc(sx, sy + 4, 18, 5, 2), '#ff7575', { rand: r, lineColor: '#b84242', bounds: 800 });
        C.shape(g, P.rrc(sx + 6, sy + 10, 4.5, 11, 2), '#ff7575', { rand: r, lineColor: '#b84242', bounds: 800 });
        // バケツ帽子
        C.shape(g, P.poly([[sx - 7, sy - 15], [sx + 7, sy - 15], [sx + 5, sy - 25], [sx - 5, sy - 25]]), '#ff7575', { rand: r, lineColor: '#b84242', bounds: 800 });
        C.dot(g, sx - 3.5, sy - 8, 1.4);
        C.dot(g, sx + 3.5, sy - 8, 1.4);
        C.fill(g, P.poly([[sx, sy - 5], [sx + 7, sy - 4], [sx, sy - 2.5]]), '#ff9f43', { hatch: false });

        // まばらな降雪
        for (let i = 0; i < 20; i++) {
            g.save();
            g.fillStyle = 'rgba(255,255,255,0.8)';
            g.beginPath();
            g.arc(r() * W, r() * 460, 1.6 + r() * 2.2, 0, Math.PI * 2);
            g.fill();
            g.restore();
        }
    }

    function snowMountain(g, W, H, r) {
        gradSky(g, W, H, [[0, '#8cc2ea'], [1, '#e6f5fd']], 0.14, r);
        cloud(g, 290, 95, 16, r);

        // 白い山並み (遠景・近景、中央は低めで動物を見やすく)
        C.shape(g, P.poly([[-20, 640], [-20, 410], [55, 345], [140, 435], [205, 415], [275, 438], [355, 338], [420, 410], [420, 640]]), '#c5e0f4', Object.assign({ rand: r, lineColor: '#8bb4d4' }, BIG));
        C.shape(g, P.poly([[-20, 640], [-20, 460], [38, 405], [115, 475], [205, 490], [295, 470], [372, 398], [420, 455], [420, 640]]), '#eef8ff', Object.assign({ rand: r, lineColor: '#8eb4d1' }, BIG));

        // 左右端の雪木
        drawPineTree(g, 22, 485, 0.78, r, true);
        drawPineTree(g, 56, 512, 0.9, r, true);
        drawPineTree(g, 345, 505, 0.85, r, true);
        drawPineTree(g, 378, 480, 0.75, r, true);

        // 多めの降雪
        for (let i = 0; i < 46; i++) {
            g.save();
            g.fillStyle = `rgba(255,255,255,${0.55 + r() * 0.4})`;
            g.beginPath();
            g.arc(r() * W, r() * 540, 1.5 + r() * 2.6, 0, Math.PI * 2);
            g.fill();
            g.restore();
        }
        // 雪の結晶 (端に少し)
        [[38, 120], [358, 150], [46, 260], [348, 285]].forEach(([cx, cy]) => {
            g.save();
            g.strokeStyle = 'rgba(255,255,255,0.8)';
            g.lineWidth = 1.5;
            for (let a = 0; a < 3; a++) {
                const ang = (a / 3) * Math.PI;
                g.beginPath();
                g.moveTo(cx - Math.cos(ang) * 6, cy - Math.sin(ang) * 6);
                g.lineTo(cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6);
                g.stroke();
            }
            g.restore();
        });
    }

    function snowAurora(g, W, H, r) {
        gradSky(g, W, H, [[0, '#243566'], [0.55, '#466199'], [1, '#8ca4ce']], 0.08, r);

        // 星
        for (let i = 0; i < 40; i++) {
            drawStar(g, 10 + r() * (W - 20), 12 + r() * 340, 1 + r() * 2, 0.45 + r() * 0.5, '#fffad6', r() * 3);
        }

        // オーロラのリボン
        const drawRibbon = (yBase, amp, colTop, colMid, colBot, alpha) => {
            g.save();
            g.globalAlpha = alpha;
            const agrd = g.createLinearGradient(0, yBase - 45, 0, yBase + 45);
            agrd.addColorStop(0, colTop);
            agrd.addColorStop(0.5, colMid);
            agrd.addColorStop(1, colBot);
            g.fillStyle = agrd;
            g.beginPath();
            g.moveTo(-20, yBase - 25);
            g.bezierCurveTo(100, yBase - 25 - amp, 220, yBase - 25 + amp, W + 20, yBase - 30);
            g.lineTo(W + 20, yBase + 25);
            g.bezierCurveTo(220, yBase + 25 + amp, 100, yBase + 25 - amp, -20, yBase + 28);
            g.closePath();
            g.fill();
            g.restore();
        };
        drawRibbon(128, 36, 'rgba(110, 248, 185, 0)', 'rgba(110, 248, 185, 0.52)', 'rgba(120, 232, 255, 0)', 0.9);
        drawRibbon(168, -28, 'rgba(245, 156, 214, 0)', 'rgba(245, 156, 214, 0.42)', 'rgba(110, 248, 185, 0)', 0.85);
        drawRibbon(206, 24, 'rgba(120, 232, 255, 0)', 'rgba(120, 232, 255, 0.36)', 'rgba(120, 232, 255, 0)', 0.8);

        // 下部の雪山
        C.shape(g, P.poly([[-20, 640], [-20, 485], [65, 435], [145, 495], [220, 475], [305, 495], [370, 438], [420, 485], [420, 640]]), '#c5ddf2', Object.assign({ rand: r, lineColor: '#7b9ec2' }, BIG));
        C.shape(g, P.smooth([[-30, 526], [85, 498], [210, 522], [335, 496], [430, 518], [430, 640], [-30, 640]]), '#e8f3fc', Object.assign({ rand: r, lineColor: '#8baad0' }, BIG));

        drawPineTree(g, 28, 512, 0.72, r, true);
        drawPineTree(g, 370, 514, 0.74, r, true);
    }

    /* ==========================================================
       テーマ5: ジャングル (jungle)
       ========================================================== */
    function jungleGround(g, W, H, r) {
        gradSky(g, W, H, [[0, '#6dc077'], [0.48, '#d4f5c9'], [1, '#98da8c']], 0.12, r);

        // 木漏れ日
        g.save();
        [[48, 44], [145, 36], [260, 40]].forEach(([bx, bw]) => {
            const bgrd = g.createLinearGradient(bx, 0, bx + 95, H * 0.85);
            bgrd.addColorStop(0, 'rgba(255,253,215,0.28)');
            bgrd.addColorStop(1, 'rgba(255,253,215,0)');
            g.fillStyle = bgrd;
            g.beginPath();
            g.moveTo(bx, 0);
            g.lineTo(bx + bw, 0);
            g.lineTo(bx + bw + 90, H * 0.88);
            g.lineTo(bx + 70, H * 0.88);
            g.closePath();
            g.fill();
        });
        g.restore();

        // 垂れるつる (左右端)
        drawVine(g, 26, -5, 165, r);
        drawVine(g, 52, -5, 115, r, '#55b35a');
        drawVine(g, 372, -5, 175, r);
        drawVine(g, 348, -5, 120, r, '#55b35a');

        // 地面
        C.shape(g, P.smooth([[-30, 490], [80, 462], [205, 488], [325, 460], [430, 482], [430, 640], [-30, 640]]), '#63ad5a', Object.assign({ rand: r, lineColor: '#3a7a36' }, BIG));
        C.shape(g, P.smooth([[-30, 535], [105, 514], [220, 536], [335, 512], [430, 530], [430, 640], [-30, 640]]), '#488d45', Object.assign({ rand: r, lineColor: '#2d632c' }, BIG));

        // 南国の大きな葉 (画面端に配置)
        drawTropLeaf(g, -6, 485, 76, 22, -0.32, '#3d9148', r);
        drawTropLeaf(g, -8, 525, 68, 20, 0.12, '#4ea655', r);
        drawTropLeaf(g, 406, 482, 76, 22, Math.PI + 0.34, '#3d9148', r);
        drawTropLeaf(g, 408, 524, 68, 20, Math.PI - 0.12, '#4ea655', r);

        // 赤い水玉キノコ (左右端下部)
        const mushroom = (mx, my, s) => {
            C.shape(g, P.rrc(mx, my - 7 * s, 9 * s, 14 * s, 3), '#fff4dc', { rand: r, bounds: 800 });
            C.shape(g, P.smooth([[mx - 14 * s, my - 12 * s], [mx - 10 * s, my - 24 * s], [mx, my - 27 * s], [mx + 10 * s, my - 24 * s], [mx + 14 * s, my - 12 * s]]), '#ff6363', { rand: r, lineColor: '#a83232', bounds: 800 });
            C.fill(g, P.circle(mx - 5 * s, my - 19 * s, 2.3 * s), '#ffffff', { hatch: false });
            C.fill(g, P.circle(mx + 4 * s, my - 21 * s, 2 * s), '#ffffff', { hatch: false });
            C.fill(g, P.circle(mx + 1 * s, my - 15 * s, 1.8 * s), '#ffffff', { hatch: false });
        };
        mushroom(38, 558, 0.9);
        mushroom(64, 574, 0.65);
        mushroom(360, 562, 0.9);

        // 色鮮やかな花 (端下部)
        const jFlowers = [[24, 512, '#ff6b6b'], [56, 535, '#ffd84a'], [76, 560, '#ff8fab'], [342, 530, '#ff9f43'], [376, 512, '#ff6b6b'], [330, 566, '#ffd84a']];
        jFlowers.forEach(([fx, fy, fc]) => flower(g, fx, fy, r, fc));
    }

    function jungleCanopy(g, W, H, r) {
        gradSky(g, W, H, [[0, '#85d490'], [1, '#e3fad5']], 0.12, r);

        // 左右の太い幹と枝
        C.shape(g, P.poly([[-18, 640], [-18, 80], [28, 100], [38, 640]]), '#8a552f', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[22, 275], [88, 245], [92, 258], [26, 296]]), '#8a552f', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[418, 640], [418, 90], [372, 110], [362, 640]]), '#8a552f', Object.assign({ rand: r }, BIG));
        C.shape(g, P.poly([[378, 345], [312, 318], [308, 330], [374, 366]]), '#8a552f', Object.assign({ rand: r }, BIG));

        // 垂れるつる (左右端)
        drawVine(g, 56, 15, 210, r);
        drawVine(g, 344, 15, 225, r);

        // 葉の天井 (上端左右厚め・中央は浅め)
        drawLeafCluster(g, 20, 26, 46, '#489c4c', '#2e6b32', r);
        drawLeafCluster(g, 82, 14, 34, '#58b058', '#2e6b32', r);
        drawLeafCluster(g, 150, -6, 28, '#62b860', '#2e6b32', r);
        drawLeafCluster(g, 255, -6, 28, '#62b860', '#2e6b32', r);
        drawLeafCluster(g, 322, 16, 36, '#58b058', '#2e6b32', r);
        drawLeafCluster(g, 382, 28, 46, '#489c4c', '#2e6b32', r);
        drawLeafCluster(g, 82, 240, 24, '#5fb35a', '#3a7a35', r);
        drawLeafCluster(g, 314, 312, 24, '#5fb35a', '#3a7a35', r);

        // 下部の葉の茂み
        for (let i = 0; i < 9; i++) {
            drawLeafCluster(g, i * 52 - 10, 562 + (i % 2) * 14, 42, i % 2 ? '#459646' : '#58ad56', '#2e6b32', r);
        }

        // 木の実 (天井や茂み)
        [[28, 38, '#ff6b6b'], [72, 22, '#ffd84a'], [334, 24, '#ff9f43'], [376, 36, '#ff6b6b'],
         [78, 244, '#ff6b6b'], [316, 316, '#ffd84a'],
         [42, 548, '#ff6b6b'], [118, 566, '#ff9f43'], [288, 562, '#ffd84a'], [358, 545, '#ff6b6b']].forEach(([bx, by, bc]) => {
            C.fill(g, P.circle(bx, by, 4.5), bc, { hatch: false });
        });
    }

    function jungleTop(g, W, H, r) {
        gradSky(g, W, H, [[0, '#78c6ff'], [1, '#e8f8ff']], 0.16, r);
        drawSunRays(g, 60, 68, 32, 43, '#ffd84a', 0.95);
        C.shape(g, P.circle(60, 68, 25), '#ffd84a', { rand: r, lineColor: '#e8a93a', bounds: 800 });
        cloud(g, 295, 78, 19, r);
        cloud(g, 195, 145, 13, r);

        // 小鳥シルエット
        drawBirdSilhouette(g, 125, 118, 6, '#5a3d2b');
        drawBirdSilhouette(g, 148, 132, 5, '#5a3d2b');

        // 小さな虹 (右寄り)
        const bands = ['#ff8f8f', '#ffc56b', '#fff17a', '#9be38f', '#8fc8ff', '#c39bff'];
        g.save();
        g.globalAlpha = 0.5;
        g.lineCap = 'round';
        bands.forEach((col, i) => {
            g.strokeStyle = col;
            g.lineWidth = 6.5;
            g.beginPath();
            g.arc(365, 360, 140 - i * 6.5, Math.PI * 1.12, Math.PI * 1.48);
            g.stroke();
        });
        g.restore();

        // 下部の葉の海
        for (let i = 0; i < 8; i++) {
            drawLeafCluster(g, i * 60 - 15, 535 + (i % 2) * 16, 46, i % 2 ? '#4ca34b' : '#5fb85c', '#2e6b32', r);
        }
        for (let i = 0; i < 8; i++) {
            drawLeafCluster(g, i * 58 + 10, 582, 46, '#3f8f40', '#295e2a', r);
        }
        [[36, 522, '#ff6b6b'], [352, 518, '#ffd84a'], [70, 558, '#ff9f43'], [326, 555, '#ff8fab']].forEach(([fx, fy, fc]) => flower(g, fx, fy, r, fc));
    }

    /* --- 台座 --- */
    function pedestal(g, W, H, r, base) {
        const left = base.x - base.w / 2;
        // 柱
        C.shape(g, P.poly([[base.x - 44, base.top + 10], [base.x + 44, base.top + 10], [base.x + 52, H + 10], [base.x - 52, H + 10]]), '#b07443', Object.assign({ rand: r }, BIG));
        g.save();
        g.strokeStyle = 'rgba(90,61,43,.35)';
        g.lineWidth = 1.5;
        [-24, 0, 24].forEach((dx) => {
            g.beginPath();
            g.moveTo(base.x + dx, base.top + 20);
            g.lineTo(base.x + dx * 1.1, H);
            g.stroke();
        });
        g.restore();
        // 天板
        C.shape(g, P.rrc(base.x, base.top + base.h / 2, base.w, base.h, 5), '#d9995a', Object.assign({ rand: r, lineWidth: 2.6 }, BIG));
        C.fill(g, P.rrc(base.x, base.top + 3, base.w - 8, 3, 1.5), '#f2c08a', { hatch: false });
        g.save();
        g.strokeStyle = 'rgba(122,74,38,.45)';
        g.lineWidth = 1.2;
        for (let i = 0; i < 5; i++) {
            const x = left + 20 + r() * (base.w - 60);
            const y = base.top + 8 + r() * 6;
            g.beginPath();
            g.moveTo(x, y);
            g.quadraticCurveTo(x + 12, y - 2, x + 24 + r() * 10, y);
            g.stroke();
        }
        g.restore();
    }

    const THEMES = {
        forest: [meadow, treetop, sky3],
        sea: [seaFloor, seaMid, seaSurface],
        night: [nightSunset, nightDusk, nightSky],
        snow: [snowField, snowMountain, snowAurora],
        jungle: [jungleGround, jungleCanopy, jungleTop],
    };

    const Background = {
        layers: [],
        pedestal: null,
        build(W, H, k, base, theme) {
            const painters = THEMES[theme] || THEMES.forest;
            this.layers = [
                makeLayer(W, H, k, painters[0], 11),
                makeLayer(W, H, k, painters[1], 22),
                makeLayer(W, H, k, painters[2], 33),
            ];
            this.pedestal = makeLayer(W, H, k, (g, w, h, r) => pedestal(g, w, h, r, base), 44);
        },
        /** stage: 0(草原) 〜 1(木の上) 〜 2(雲の上) の連続値 */
        draw(ctx, W, H, stage) {
            if (!this.layers.length) return;
            ctx.drawImage(this.layers[0], 0, 0, W, H);
            const a1 = Math.max(0, Math.min(1, stage));
            const a2 = Math.max(0, Math.min(1, stage - 1));
            if (a1 > 0) {
                ctx.globalAlpha = a1;
                ctx.drawImage(this.layers[1], 0, 0, W, H);
            }
            if (a2 > 0) {
                ctx.globalAlpha = a2;
                ctx.drawImage(this.layers[2], 0, 0, W, H);
            }
            ctx.globalAlpha = 1;
            ctx.drawImage(this.pedestal, 0, 0, W, H);
        },
    };

    window.TowerBackground = Background;
})();
