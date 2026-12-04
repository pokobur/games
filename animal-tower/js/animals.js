/* ==========================================================
   animals.js - テーマ別どうぶつ全57種の 物理形状 + クレヨン調グラフィック
   座標はすべて「デザイン座標」(原点=キャラの見た目中心, y下向き, px)
   ========================================================== */
(function () {
    'use strict';

    const C = window.Crayon;
    const P = C.P;
    const INK = '#5a3d2b';

    /** 楕円を凸多角形の点列に */
    function ellipsePts(cx, cy, rx, ry, n = 12) {
        const pts = [];
        for (let i = 0; i < n; i++) {
            const t = (i / n) * Math.PI * 2;
            pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
        }
        return pts;
    }

    /** 回転付きで描くヘルパー */
    function rotated(ctx, x, y, a, fn) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        fn();
        ctx.restore();
    }

    function eye(ctx, x, y, r = 2.2) { C.dot(ctx, x, y, r); }

    function smile(ctx, x, y, w = 3, rand) {
        C.stroke(ctx, P.curve(x - w, y, x, y + w * 0.8, x + w, y), INK, 1.6, { rand });
    }

    // カメの甲羅（平たいドーム）
    const turtleDome = (() => {
        const pts = [];
        const n = 10;
        for (let i = 0; i <= n; i++) {
            const t = Math.PI - (i / n) * Math.PI;
            const s = Math.sin(t);
            pts.push([Math.round(Math.cos(t) * 24 * 10) / 10, Math.round((4 - 14 * Math.pow(s, 0.55)) * 10) / 10]);
        }
        return pts;
    })();

    const BASE_PHYS = { density: 0.003, friction: 1.0, frictionStatic: 1.5, restitution: 0.01 };

    const ROSTERS = {
        /* ======================================================
           1. もり (forest) - 12種 (小: ant, mouse / 大: beaver)
           ====================================================== */
        forest: [
            /* クマ */
            Object.assign({
                id: 'bear', name: 'クマ', emoji: '🐻',
                parts: [
                    { t: 'rect', x: 6, y: 3, w: 46, h: 28 },
                    { t: 'rect', x: -8, y: 20, w: 12, h: 12 },
                    { t: 'rect', x: 20, y: 20, w: 12, h: 12 },
                    { t: 'circle', x: -16, y: -8, r: 14 },
                    { t: 'circle', x: -24, y: -20, r: 5 },
                    { t: 'circle', x: -8, y: -20, r: 5 },
                ],
                draw(ctx, r) {
                    const col = '#9c6644', dark = '#7f5135', snout = '#e8c59e';
                    C.shape(ctx, P.circle(30, 0, 5), dark, { rand: r });
                    C.shape(ctx, P.rrc(20, 20, 12, 12, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(6, 3, 46, 28, 12), col, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 12, 12, 3), col, { rand: r });
                    C.shape(ctx, P.circle(-24, -20, 5.5), col, { rand: r });
                    C.shape(ctx, P.circle(-8, -20, 5.5), col, { rand: r });
                    C.fill(ctx, P.circle(-24, -20, 3), snout, { hatch: false });
                    C.fill(ctx, P.circle(-8, -20, 3), snout, { hatch: false });
                    C.shape(ctx, P.circle(-16, -8, 14), col, { rand: r });
                    C.fill(ctx, P.ellipse(-20, -4, 7, 5.5), snout, { rand: r });
                    C.fill(ctx, P.ellipse(-22, -6, 3, 2), '#3a2618', { hatch: false });
                    smile(ctx, -20, -2, 2.5, r);
                    eye(ctx, -20, -11, 2);
                    eye(ctx, -11, -11, 2);
                    C.cheek(ctx, -24, -6, 2.5);
                },
            }, BASE_PHYS),
            /* シカ */
            Object.assign({
                id: 'deer', name: 'シカ', emoji: '🦌',
                parts: [
                    { t: 'rect', x: 6, y: 8, w: 42, h: 20 },
                    { t: 'rect', x: -7, y: 23, w: 9, h: 12 },
                    { t: 'rect', x: 19, y: 23, w: 9, h: 12 },
                    { t: 'rect', x: -12, y: -6, w: 10, h: 22 },
                    { t: 'circle', x: -17, y: -18, r: 10 },
                    { t: 'circle', x: -14, y: -33, r: 6 },
                ],
                draw(ctx, r) {
                    const col = '#d48b52', belly = '#f7dec0';
                    C.shape(ctx, P.ellipse(27, 4, 4, 5, -0.3), '#fffaf0', { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(19, 23, 8, 12, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-7, 23, 8, 12, 3), col, { rand: r });
                    C.fill(ctx, P.rrc(19, 27, 8, 4, 1), '#5a3d2b', { hatch: false });
                    C.fill(ctx, P.rrc(-7, 27, 8, 4, 1), '#5a3d2b', { hatch: false });
                    C.shape(ctx, P.rrc(6, 8, 42, 20, 9), col, { rand: r });
                    C.fill(ctx, P.ellipse(7, 14, 13, 5), belly, { rand: r });
                    [[2, 4], [10, 7], [18, 4], [14, 11], [-2, 10]].forEach(([x, y]) =>
                        C.fill(ctx, P.circle(x, y, 2.2), '#fff8ea', { hatch: false }));
                    C.shape(ctx, P.rrc(-12, -6, 10, 22, 5), col, { rand: r });
                    // つの
                    C.stroke(ctx, P.line([[-15, -26], [-18, -38]]), '#7a4a26', 2.6, { rand: r });
                    C.stroke(ctx, P.line([[-17, -33], [-22, -36]]), '#7a4a26', 2.2, { rand: r });
                    C.stroke(ctx, P.line([[-10, -26], [-8, -38]]), '#7a4a26', 2.6, { rand: r });
                    C.stroke(ctx, P.line([[-9, -32], [-4, -36]]), '#7a4a26', 2.2, { rand: r });
                    C.shape(ctx, P.ellipse(-8, -23, 5, 3, -0.4), col, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(-17, -18, 10), col, { rand: r });
                    C.fill(ctx, P.circle(-26, -16, 2), '#3a2618', { hatch: false });
                    eye(ctx, -18, -20, 1.9);
                    C.cheek(ctx, -16, -14, 2.3);
                },
            }, BASE_PHYS),
            /* ウサギ */
            Object.assign({
                id: 'rabbit', name: 'ウサギ', emoji: '🐰',
                parts: [
                    { t: 'circle', x: 2, y: 6, r: 17 },
                    { t: 'rect', x: 0, y: 20, w: 46, h: 8 },
                    { t: 'circle', x: -10, y: -11, r: 12 },
                    { t: 'rect', x: -14, y: -30, w: 8, h: 18 },
                    { t: 'rect', x: -5, y: -30, w: 8, h: 18 },
                    { t: 'circle', x: 23, y: 14, r: 6 },
                ],
                draw(ctx, r) {
                    const col = '#fff8f2', earIn = '#ffb5c5';
                    C.shape(ctx, P.circle(23, 14, 6), '#ffffff', { rand: r });
                    C.shape(ctx, P.ellipse(-5, -30, 4.2, 10, 0.15), col, { rand: r });
                    C.fill(ctx, P.ellipse(-5, -30, 2, 6.5, 0.15), earIn, { hatch: false });
                    C.shape(ctx, P.ellipse(-14, -30, 4.2, 10, -0.1), col, { rand: r });
                    C.fill(ctx, P.ellipse(-14, -30, 2, 6.5, -0.1), earIn, { hatch: false });
                    C.shape(ctx, P.ellipse(2, 7, 18, 16), col, { rand: r });
                    C.shape(ctx, P.rrc(-14, 20, 16, 6, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(12, 20, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.circle(-10, -11, 12), col, { rand: r });
                    C.fill(ctx, P.ellipse(-19, -10, 2.2, 1.5), '#ff7b9c', { hatch: false });
                    eye(ctx, -13, -13, 1.9);
                    smile(ctx, -16, -7, 2, r);
                    C.cheek(ctx, -10, -8, 2.8);
                },
            }, BASE_PHYS),
            /* リス */
            Object.assign({
                id: 'squirrel', name: 'リス', emoji: '🐿️',
                parts: [
                    { t: 'rect', x: -3, y: 4, w: 32, h: 24 },
                    { t: 'rect', x: -1, y: 16, w: 36, h: 8 },
                    { t: 'circle', x: -15, y: -10, r: 12 },
                    { t: 'circle', x: 20, y: -4, r: 14 },
                    { t: 'circle', x: 24, y: -14, r: 10 },
                ],
                draw(ctx, r) {
                    const col = '#d97a3a', belly = '#fbe5c8';
                    // 大きな尻尾
                    C.shape(ctx, P.smooth([[10, 12], [28, 12], [35, -6], [28, -24], [14, -22], [11, -8]]), col, { rand: r });
                    C.stroke(ctx, P.curve(18, -14, 26, -12, 24, 4), '#a85520', 1.8, { rand: r });
                    C.shape(ctx, P.ellipse(-3, 5, 16, 14), col, { rand: r });
                    C.fill(ctx, P.ellipse(-8, 7, 7, 9), belly, { rand: r });
                    C.shape(ctx, P.rrc(-11, 17, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(9, 17, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.ellipse(-10, -22, 3.5, 5, 0.2), col, { rand: r });
                    C.shape(ctx, P.ellipse(-18, -22, 3.5, 5, -0.2), col, { rand: r });
                    C.shape(ctx, P.circle(-15, -10, 12), col, { rand: r });
                    C.fill(ctx, P.ellipse(-20, -6, 5, 4), belly, { rand: r });
                    C.fill(ctx, P.circle(-25, -10, 1.8), '#3a2618', { hatch: false });
                    eye(ctx, -17, -12, 2);
                    C.cheek(ctx, -14, -7, 2.5);
                },
            }, BASE_PHYS),
            /* キツネ */
            Object.assign({
                id: 'fox', name: 'キツネ', emoji: '🦊',
                parts: [
                    { t: 'rect', x: 5, y: 6, w: 42, h: 20 },
                    { t: 'rect', x: -7, y: 20, w: 10, h: 10 },
                    { t: 'rect', x: 18, y: 20, w: 10, h: 10 },
                    { t: 'circle', x: -15, y: -8, r: 12 },
                    { t: 'rect', x: -27, y: -4, w: 12, h: 8 },
                    { t: 'rect', x: 30, y: 2, w: 12, h: 16 },
                ],
                draw(ctx, r) {
                    const col = '#f07b3f', white = '#fffaf0', dark = '#45352d';
                    // しっぽ
                    C.shape(ctx, P.smooth([[22, 6], [36, -6], [40, 6], [34, 16], [22, 12]]), col, { rand: r });
                    C.fill(ctx, P.circle(36, 1, 5), white, { hatch: false });
                    C.shape(ctx, P.rrc(18, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-7, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(5, 6, 42, 20, 9), col, { rand: r });
                    C.shape(ctx, P.poly([[-22, -16], [-18, -26], [-12, -18]]), col, { rand: r });
                    C.shape(ctx, P.poly([[-12, -16], [-7, -26], [-4, -15]]), col, { rand: r });
                    C.shape(ctx, P.circle(-15, -8, 12), col, { rand: r });
                    C.shape(ctx, P.rrc(-26, -4, 14, 8, 4), col, { rand: r });
                    C.fill(ctx, P.ellipse(-18, -2, 8, 5), white, { rand: r });
                    C.fill(ctx, P.circle(-32, -5, 2), dark, { hatch: false });
                    eye(ctx, -17, -10, 1.9);
                    C.cheek(ctx, -13, -5, 2.3);
                },
            }, BASE_PHYS),
            /* イノシシ */
            Object.assign({
                id: 'boar', name: 'イノシシ', emoji: '🐗',
                parts: [
                    { t: 'rect', x: 4, y: 1, w: 48, h: 28 },
                    { t: 'rect', x: -10, y: 18, w: 10, h: 10 },
                    { t: 'rect', x: 18, y: 18, w: 10, h: 10 },
                    { t: 'rect', x: -24, y: 4, w: 12, h: 12 },
                    { t: 'circle', x: -12, y: -12, r: 7 },
                ],
                draw(ctx, r) {
                    const col = '#7b5239', dark = '#5a3a28', snout = '#e8a8a8';
                    C.stroke(ctx, P.curve(28, -2, 34, -4, 33, 4), INK, 1.8, { rand: r });
                    C.shape(ctx, P.rrc(18, 18, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-10, 18, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.ellipse(-13, -13, 4, 6, -0.3), col, { rand: r });
                    C.shape(ctx, P.rrc(3, 1, 50, 28, 13), col, { rand: r });
                    // うりぼう縞
                    [[2, -4], [10, -4], [18, -4]].forEach(([x, y]) =>
                        C.stroke(ctx, P.curve(x, y, x + 2, y + 6, x, y + 12), '#d6a47a', 2.4, { rand: r }));
                    C.shape(ctx, P.rrc(-24, 4, 12, 12, 5), snout, { rand: r });
                    C.fill(ctx, P.circle(-27, 3, 1.3), dark, { hatch: false });
                    C.fill(ctx, P.circle(-24, 3, 1.3), dark, { hatch: false });
                    // 小さなキバ
                    C.shape(ctx, P.poly([[-21, 9], [-24, 2], [-18, 7]]), '#fffaf0', { rand: r, lineWidth: 1.4 });
                    eye(ctx, -15, -3, 2);
                    C.cheek(ctx, -11, 2, 2.3);
                },
            }, BASE_PHYS),
            /* モグラ */
            Object.assign({
                id: 'mole', name: 'モグラ', emoji: '🐾',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 0, 23, 21, 12) },
                    { t: 'rect', x: 0, y: 15, w: 62, h: 10 },
                    { t: 'rect', x: -27, y: 10, w: 12, h: 10 },
                    { t: 'rect', x: 27, y: 10, w: 12, h: 10 },
                ],
                draw(ctx, r) {
                    const col = '#5a4e5e', hand = '#f2b8b5';
                    C.shape(ctx, P.smooth([[0, -21], [17, -18], [23, 0], [22, 18], [-22, 18], [-23, 0], [-17, -18]]), col, { rand: r });
                    C.fill(ctx, P.ellipse(0, 8, 14, 10), '#827387', { rand: r });
                    // 両手
                    C.shape(ctx, P.rrc(-26, 11, 13, 10, 4), hand, { rand: r });
                    C.shape(ctx, P.rrc(26, 11, 13, 10, 4), hand, { rand: r });
                    [[-30, 15], [-26, 16], [26, 16], [30, 15]].forEach(([x, y]) =>
                        C.stroke(ctx, P.line([[x, y - 2], [x, y + 2]]), '#fffaf0', 1.5, { rand: r }));
                    C.fill(ctx, P.ellipse(0, -1, 7, 5), '#e8d0c0', { rand: r });
                    C.shape(ctx, P.circle(0, -3, 3.2), '#ff8fa3', { rand: r, lineWidth: 1.4 });
                    C.stroke(ctx, P.line([[-10, -8], [-5, -7]]), INK, 1.8, { rand: r });
                    C.stroke(ctx, P.line([[5, -7], [10, -8]]), INK, 1.8, { rand: r });
                    C.cheek(ctx, -11, 0, 2.5);
                    C.cheek(ctx, 11, 0, 2.5);
                },
            }, BASE_PHYS),
            /* キツツキ */
            Object.assign({
                id: 'woodpecker', name: 'キツツキ', emoji: '🐦',
                parts: [
                    { t: 'poly', pts: ellipsePts(4, 2, 15, 22, 12) },
                    { t: 'circle', x: 0, y: -21, r: 11 },
                    { t: 'poly', pts: [[-9, -24], [-29, -20], [-9, -16]] },
                    { t: 'rect', x: 20, y: 18, w: 12, h: 16, a: 0.35 },
                    { t: 'rect', x: 2, y: 24, w: 30, h: 6 },
                ],
                draw(ctx, r) {
                    const dark = '#363b48', white = '#fffaf0', red = '#e84855';
                    rotated(ctx, 20, 18, 0.35, () => C.shape(ctx, P.rrc(0, 0, 10, 18, 4), dark, { rand: r }));
                    C.shape(ctx, P.rrc(2, 24, 30, 6, 3), '#8a6b52', { rand: r });
                    C.shape(ctx, P.ellipse(4, 2, 15, 22), dark, { rand: r });
                    C.fill(ctx, P.ellipse(-3, 4, 8, 16), white, { rand: r });
                    C.shape(ctx, P.ellipse(8, 2, 8, 14, 0.15), '#4e5566', { rand: r });
                    C.fill(ctx, P.circle(8, 0, 2.5), white, { hatch: false });
                    C.fill(ctx, P.circle(9, 6, 2.5), white, { hatch: false });
                    C.shape(ctx, P.circle(0, -21, 11), dark, { rand: r });
                    C.fill(ctx, P.ellipse(0, -20, 6, 6), white, { rand: r });
                    // 赤い冠羽
                    C.shape(ctx, P.poly([[-4, -29], [4, -36], [10, -27], [6, -24]]), red, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.poly([[-9, -24], [-29, -20], [-9, -16]]), '#f7c948', { rand: r });
                    eye(ctx, -2, -22, 1.9);
                    C.cheek(ctx, 2, -17, 2.2);
                },
            }, BASE_PHYS),
            /* オオカミ */
            Object.assign({
                id: 'wolf', name: 'オオカミ', emoji: '🐺',
                parts: [
                    { t: 'rect', x: 6, y: 4, w: 44, h: 24 },
                    { t: 'rect', x: -8, y: 20, w: 10, h: 12 },
                    { t: 'rect', x: 20, y: 20, w: 10, h: 12 },
                    { t: 'circle', x: -15, y: -10, r: 13 },
                    { t: 'rect', x: -27, y: -6, w: 12, h: 9 },
                    { t: 'circle', x: -13, y: -25, r: 6 },
                    { t: 'rect', x: 29, y: 0, w: 10, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#7f8c9d', light = '#dce3ec', dark = '#5a6675';
                    C.shape(ctx, P.smooth([[24, 4], [36, -10], [36, 10], [24, 12]]), col, { rand: r });
                    C.shape(ctx, P.rrc(20, 20, 9, 12, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 9, 12, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(6, 4, 44, 24, 10), col, { rand: r });
                    C.fill(ctx, P.ellipse(4, 11, 14, 6), light, { rand: r });
                    C.shape(ctx, P.poly([[-21, -18], [-17, -30], [-10, -20]]), col, { rand: r });
                    C.shape(ctx, P.poly([[-11, -18], [-6, -30], [-3, -17]]), col, { rand: r });
                    C.shape(ctx, P.circle(-15, -10, 13), col, { rand: r });
                    C.shape(ctx, P.rrc(-26, -6, 14, 9, 4), light, { rand: r });
                    C.fill(ctx, P.ellipse(-15, -4, 7, 5), light, { rand: r });
                    C.fill(ctx, P.circle(-32, -7, 2.2), '#3a2618', { hatch: false });
                    eye(ctx, -17, -12, 2);
                    C.cheek(ctx, -12, -6, 2.3);
                },
            }, BASE_PHYS),
            /* 小：アリ */
            Object.assign({
                id: 'ant', name: 'アリ', emoji: '🐜',
                parts: [
                    { t: 'circle', x: 10, y: 3, r: 7 },
                    { t: 'circle', x: 0, y: 3, r: 5 },
                    { t: 'circle', x: -10, y: 1, r: 6 },
                    { t: 'rect', x: 0, y: 9, w: 28, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#4a3228', legc = '#3a2618';
                    [[-7, 6, -11, 12], [0, 6, 0, 12], [7, 6, 11, 12]].forEach(([x1, y1, x2, y2]) =>
                        C.stroke(ctx, P.line([[x1, y1], [x2, y2]]), legc, 1.8, { rand: r }));
                    C.stroke(ctx, P.line([[-12, -4], [-15, -10]]), legc, 1.5, { rand: r });
                    C.stroke(ctx, P.line([[-8, -4], [-6, -10]]), legc, 1.5, { rand: r });
                    C.shape(ctx, P.circle(10, 3, 7), col, { rand: r });
                    C.shape(ctx, P.circle(0, 3, 5), col, { rand: r });
                    C.shape(ctx, P.circle(-10, 1, 6), col, { rand: r });
                    C.fill(ctx, P.circle(-12, -0.5, 1.4), '#ffffff', { hatch: false });
                    C.fill(ctx, P.circle(-12, -0.5, 0.8), '#1a110c', { hatch: false });
                },
            }, BASE_PHYS),
            /* 小：ネズミ */
            Object.assign({
                id: 'mouse', name: 'ネズミ', emoji: '🐭',
                parts: [
                    { t: 'rect', x: 2, y: 2, w: 22, h: 14 },
                    { t: 'rect', x: 2, y: 8, w: 26, h: 6 },
                    { t: 'circle', x: -9, y: -1, r: 7 },
                    { t: 'circle', x: -6, y: -9, r: 4.5 },
                    { t: 'circle', x: -12, y: -8, r: 4 },
                    { t: 'rect', x: -16, y: 1, w: 6, h: 5 },
                ],
                draw(ctx, r) {
                    const col = '#c5ccd4', earIn = '#ffb5c5';
                    C.stroke(ctx, P.curve(13, 5, 18, 2, 19, -5), '#f2a2b0', 1.8, { rand: r });
                    C.shape(ctx, P.circle(-12, -8, 4.2), col, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.ellipse(2, 3, 12, 8), col, { rand: r });
                    C.shape(ctx, P.rrc(-6, 8, 9, 4, 2), col, { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.rrc(8, 8, 9, 4, 2), col, { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.circle(-9, -1, 7), col, { rand: r });
                    C.shape(ctx, P.circle(-6, -9, 4.5), col, { rand: r, lineWidth: 1.6 });
                    C.fill(ctx, P.circle(-6, -9, 2.3), earIn, { hatch: false });
                    C.fill(ctx, P.circle(-17, 1, 1.8), '#ff7b9c', { hatch: false });
                    eye(ctx, -11, -3, 1.4);
                    C.cheek(ctx, -8, 1, 1.8);
                },
            }, BASE_PHYS),
            /* ビーバー (大) */
            Object.assign({
                id: 'beaver', name: 'ビーバー', emoji: '🦫', big: true,
                parts: [
                    { t: 'rect', x: -4, y: 2, w: 50, h: 32 },
                    { t: 'rect', x: -4, y: 19, w: 52, h: 10 },
                    { t: 'circle', x: -24, y: -6, r: 16 },
                    { t: 'circle', x: -30, y: -21, r: 5 },
                    { t: 'circle', x: -16, y: -21, r: 5 },
                    { t: 'rect', x: 31, y: 17, w: 28, h: 14 },
                ],
                draw(ctx, r) {
                    const col = '#8d5524', dark = '#6e401a', belly = '#e8c7a3', tailCol = '#5a4236';
                    // 平たい大きな尻尾
                    C.shape(ctx, P.rrc(30, 17, 29, 13, 6), tailCol, { rand: r });
                    for (let x = 22; x <= 40; x += 6) {
                        C.stroke(ctx, P.line([[x, 12], [x + 4, 22]]), '#3e2c23', 1.2, { rand: r });
                        C.stroke(ctx, P.line([[x + 4, 12], [x, 22]]), '#3e2c23', 1.2, { rand: r });
                    }
                    // 奥の足
                    C.shape(ctx, P.rrc(11, 20, 16, 8, 3.5), dark, { rand: r });
                    // 体とおなか
                    C.shape(ctx, P.rrc(-4, 2, 50, 32, 15), col, { rand: r });
                    C.fill(ctx, P.ellipse(-4, 8, 17, 9), belly, { rand: r });
                    // 前足・手前の後ろ足
                    C.shape(ctx, P.rrc(-20, 20, 15, 8, 3.5), col, { rand: r });
                    C.shape(ctx, P.rrc(8, 20, 16, 8, 3.5), col, { rand: r });
                    // 耳
                    C.shape(ctx, P.circle(-30, -21, 5), col, { rand: r });
                    C.shape(ctx, P.circle(-16, -21, 5), col, { rand: r });
                    C.fill(ctx, P.circle(-30, -21, 2.5), belly, { hatch: false });
                    C.fill(ctx, P.circle(-16, -21, 2.5), belly, { hatch: false });
                    // 頭
                    C.shape(ctx, P.circle(-24, -6, 16), col, { rand: r });
                    // 口元と前歯2本
                    C.fill(ctx, P.ellipse(-30, -1, 8, 6), '#d9b186', { rand: r });
                    C.shape(ctx, P.rrc(-33, 5, 4, 5.5, 1), '#fffaf0', { rand: r, lineWidth: 1.3 });
                    C.shape(ctx, P.rrc(-29, 5, 4, 5.5, 1), '#fffaf0', { rand: r, lineWidth: 1.3 });
                    C.fill(ctx, P.ellipse(-33, -4, 3.2, 2.2), '#3a2618', { hatch: false });
                    eye(ctx, -29, -11, 2.2);
                    eye(ctx, -19, -11, 2.2);
                    C.cheek(ctx, -20, -2, 3);
                },
            }, BASE_PHYS),
        ],

        /* ======================================================
           2. うみ (sea) - 13種 (既存流用: turtle→ウミガメ, platypus / 小: shrimp / 大: seabream)
           ====================================================== */
        sea: [
            /* カニ */
            Object.assign({
                id: 'crab', name: 'カニ', emoji: '🦀',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 4, 25, 15, 12) },
                    { t: 'rect', x: 0, y: 17, w: 60, h: 6 },
                    { t: 'circle', x: -24, y: -14, r: 9 },
                    { t: 'circle', x: 24, y: -14, r: 9 },
                ],
                draw(ctx, r) {
                    const col = '#ff6355', dark = '#d9483b';
                    [[-18, 12, -27, 18], [-12, 14, -18, 20], [12, 14, 18, 20], [18, 12, 27, 18]].forEach(([x1, y1, x2, y2]) =>
                        C.stroke(ctx, P.line([[x1, y1], [x2, y2]]), dark, 3, { rand: r }));
                    // ハサミ
                    C.stroke(ctx, P.line([[-18, -4], [-24, -11]]), dark, 3.2, { rand: r });
                    C.stroke(ctx, P.line([[18, -4], [24, -11]]), dark, 3.2, { rand: r });
                    C.shape(ctx, P.circle(-24, -14, 8), col, { rand: r });
                    C.shape(ctx, P.circle(24, -14, 8), col, { rand: r });
                    // 目
                    C.stroke(ctx, P.line([[-9, -9], [-11, -17]]), dark, 2.4, { rand: r });
                    C.stroke(ctx, P.line([[9, -9], [11, -17]]), dark, 2.4, { rand: r });
                    C.shape(ctx, P.circle(-11, -18, 4), '#fffaf0', { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(11, -18, 4), '#fffaf0', { rand: r, lineWidth: 1.6 });
                    eye(ctx, -11, -18, 1.8);
                    eye(ctx, 11, -18, 1.8);
                    C.shape(ctx, P.ellipse(0, 4, 25, 15), col, { rand: r });
                    smile(ctx, 0, 6, 4, r);
                    C.cheek(ctx, -13, 6, 3);
                    C.cheek(ctx, 13, 6, 3);
                },
            }, BASE_PHYS),
            /* タコ */
            Object.assign({
                id: 'octopus', name: 'タコ', emoji: '🐙',
                parts: [
                    { t: 'circle', x: 0, y: -8, r: 19 },
                    { t: 'rect', x: 0, y: 14, w: 58, h: 14 },
                ],
                draw(ctx, r) {
                    const col = '#ff7b89', spot = '#ffbcc4';
                    for (let i = -2; i <= 2; i++) {
                        const x = i * 11;
                        C.shape(ctx, P.rrc(x, 14, 10, 14, 5), col, { rand: r });
                        C.fill(ctx, P.circle(x, 16, 1.8), spot, { hatch: false });
                    }
                    C.shape(ctx, P.circle(0, -8, 19), col, { rand: r });
                    C.shape(ctx, P.ellipse(15, -4, 5, 3.5, -0.3), col, { rand: r, lineWidth: 1.6 });
                    eye(ctx, -7, -9, 2.4);
                    eye(ctx, 7, -9, 2.4);
                    C.shape(ctx, P.circle(0, -2, 3), '#e04f5f', { rand: r, lineWidth: 1.6 });
                    C.cheek(ctx, -12, -4, 3);
                    C.cheek(ctx, 12, -4, 3);
                },
            }, BASE_PHYS),
            /* クジラ */
            Object.assign({
                id: 'whale', name: 'クジラ', emoji: '🐳',
                parts: [
                    { t: 'rect', x: 0, y: 1, w: 54, h: 32 },
                    { t: 'rect', x: 0, y: 15, w: 56, h: 8 },
                    { t: 'rect', x: 0, y: -20, w: 14, h: 10 },
                    { t: 'rect', x: 31, y: -6, w: 12, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#5ca9e6', belly = '#e8f4fc';
                    // 尾びれ
                    C.shape(ctx, P.smooth([[24, 4], [35, -12], [37, -4], [31, 4], [37, 11], [24, 12]]), col, { rand: r });
                    // しおふき
                    C.stroke(ctx, P.curve(-2, -14, -4, -22, -10, -24), '#80d0ff', 2.4, { rand: r });
                    C.stroke(ctx, P.curve(-2, -14, 0, -22, 6, -24), '#80d0ff', 2.4, { rand: r });
                    C.shape(ctx, P.rrc(0, 1, 54, 32, 15), col, { rand: r });
                    C.fill(ctx, P.rrc(-3, 10, 44, 13, 6), belly, { rand: r });
                    for (let i = -2; i <= 2; i++) {
                        C.stroke(ctx, P.line([[i * 7 - 4, 6], [i * 7 - 4, 16]]), '#9ec5e0', 1.2, { rand: r });
                    }
                    eye(ctx, -16, -2, 2.2);
                    smile(ctx, -20, 4, 3, r);
                    C.cheek(ctx, -12, 3, 2.8);
                },
            }, BASE_PHYS),
            /* イルカ */
            Object.assign({
                id: 'dolphin', name: 'イルカ', emoji: '🐬',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 2, 27, 14, 12) },
                    { t: 'poly', pts: [[-4, -10], [8, -26], [12, -10]] },
                    { t: 'rect', x: -27, y: 6, w: 14, h: 7 },
                    { t: 'rect', x: 30, y: 0, w: 12, h: 16 },
                    { t: 'rect', x: -2, y: 14, w: 54, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#6bb6e8', belly = '#e6f5ff';
                    C.shape(ctx, P.smooth([[22, 2], [35, -8], [34, 2], [35, 10], [22, 7]]), col, { rand: r });
                    C.shape(ctx, P.poly([[-4, -10], [8, -26], [12, -10]]), col, { rand: r });
                    C.shape(ctx, P.ellipse(0, 2, 27, 14), col, { rand: r });
                    C.shape(ctx, P.rrc(-26, 6, 15, 7, 3.5), col, { rand: r });
                    C.fill(ctx, P.ellipse(-2, 9, 19, 6), belly, { rand: r });
                    C.shape(ctx, P.ellipse(2, 12, 5, 7, 0.4), col, { rand: r, lineWidth: 1.6 });
                    eye(ctx, -15, -1, 2);
                    smile(ctx, -21, 5, 2.5, r);
                    C.cheek(ctx, -12, 3, 2.4);
                },
            }, BASE_PHYS),
            /* ウミガメ (既存 turtle 流用・name変更) */
            {
                id: 'turtle', name: 'ウミガメ', emoji: '🐢',
                density: 0.0022, friction: 1.0, frictionStatic: 1.5, restitution: 0.01,
                parts: [
                    { t: 'poly', pts: turtleDome },
                    { t: 'rect', x: 0, y: 9, w: 52, h: 10, d: 0.0042 },
                    { t: 'circle', x: 30, y: 4, r: 7, d: 0.0015 },
                ],
                draw(ctx, r) {
                    const skin = '#bfdc7f';
                    C.shape(ctx, P.poly([[-24, 6], [-31, 9], [-24, 11]]), skin, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(-15, 10.5, 10, 7, 3), skin, { rand: r });
                    C.shape(ctx, P.rrc(15, 10.5, 10, 7, 3), skin, { rand: r });
                    C.shape(ctx, P.ellipse(30, 4, 8, 7), skin, { rand: r });
                    C.shape(ctx, P.smooth(turtleDome.concat([[24, 6], [-24, 6]])), '#79c46a', { rand: r });
                    C.shape(ctx, P.rrc(0, 7, 52, 6, 3), '#4f9a45', { rand: r });
                    C.stroke(ctx, P.poly([[-6, -6], [6, -6], [9, 0], [6, 4], [-6, 4], [-9, 0]]), '#3c7c35', 1.8, { rand: r });
                    C.stroke(ctx, P.line([[-9, 0], [-19, 0]]), '#3c7c35', 1.6, { rand: r });
                    C.stroke(ctx, P.line([[9, 0], [19, 0]]), '#3c7c35', 1.6, { rand: r });
                    C.stroke(ctx, P.line([[-6, -6], [-10, -10]]), '#3c7c35', 1.6, { rand: r });
                    C.stroke(ctx, P.line([[6, -6], [10, -10]]), '#3c7c35', 1.6, { rand: r });
                    eye(ctx, 32, 2, 1.8);
                    smile(ctx, 31, 6, 2.2, r);
                    C.cheek(ctx, 27, 6, 2);
                },
            },
            /* サメ */
            Object.assign({
                id: 'shark', name: 'サメ', emoji: '🦈',
                parts: [
                    { t: 'rect', x: -2, y: 4, w: 50, h: 22 },
                    { t: 'rect', x: -28, y: 6, w: 14, h: 10 },
                    { t: 'poly', pts: [[-6, -6], [8, -27], [14, -6]] },
                    { t: 'rect', x: 29, y: -2, w: 12, h: 22 },
                    { t: 'rect', x: -2, y: 14, w: 52, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#7a95ad', belly = '#f2f7fa';
                    C.shape(ctx, P.smooth([[22, 2], [35, -13], [32, 4], [35, 11], [22, 9]]), col, { rand: r });
                    C.shape(ctx, P.poly([[-6, -6], [8, -27], [14, -6]]), col, { rand: r });
                    C.shape(ctx, P.rrc(-4, 4, 52, 22, 11), col, { rand: r });
                    C.shape(ctx, P.poly([[-22, -4], [-35, 4], [-22, 12]]), col, { rand: r });
                    C.fill(ctx, P.ellipse(-6, 10, 19, 5.5), belly, { rand: r });
                    C.stroke(ctx, P.line([[-28, 7], [-17, 7]]), INK, 1.6, { rand: r });
                    [[-26, 7], [-23, 7], [-20, 7]].forEach(([tx, ty]) =>
                        C.fill(ctx, P.poly([[tx - 1.5, ty], [tx + 1.5, ty], [tx, ty + 2.5]]), '#ffffff', { hatch: false }));
                    eye(ctx, -18, 0, 2);
                    C.cheek(ctx, -13, 4, 2.3);
                },
            }, BASE_PHYS),
            /* ヒトデ */
            Object.assign({
                id: 'starfish', name: 'ヒトデ', emoji: '⭐',
                parts: [
                    { t: 'rect', x: 0, y: 17, w: 50, h: 10 },
                    { t: 'rect', x: 0, y: -3, w: 60, h: 14 },
                    { t: 'poly', pts: [[-10, -8], [0, -30], [10, -8]] },
                ],
                draw(ctx, r) {
                    const col = '#ff9f43';
                    const pts = [];
                    for (let i = 0; i < 10; i++) {
                        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
                        const rad = i % 2 ? 14 : 31;
                        pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
                    }
                    C.shape(ctx, P.smooth(pts), col, { rand: r });
                    [[0, -14], [-13, -3], [13, -3], [-8, 12], [8, 12]].forEach(([sx, sy]) =>
                        C.fill(ctx, P.circle(sx, sy, 2), '#ffd89a', { hatch: false }));
                    eye(ctx, -5, -2, 1.9);
                    eye(ctx, 5, -2, 1.9);
                    smile(ctx, 0, 3, 2.5, r);
                    C.cheek(ctx, -8, 2, 2.4);
                    C.cheek(ctx, 8, 2, 2.4);
                },
            }, BASE_PHYS),
            /* クリオネ */
            Object.assign({
                id: 'clione', name: 'クリオネ', emoji: '🫧',
                parts: [
                    { t: 'circle', x: 0, y: -19, r: 12 },
                    { t: 'poly', pts: [[-11, -10], [11, -10], [16, 17], [-16, 17]] },
                    { t: 'rect', x: -21, y: 0, w: 14, h: 10 },
                    { t: 'rect', x: 21, y: 0, w: 14, h: 10 },
                    { t: 'rect', x: 0, y: 17, w: 36, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#e8f6ff', pink = '#ff8fab';
                    C.shape(ctx, P.ellipse(-20, 0, 8, 5, -0.2), col, { rand: r, lineColor: '#6ca8cc' });
                    C.shape(ctx, P.ellipse(20, 0, 8, 5, 0.2), col, { rand: r, lineColor: '#6ca8cc' });
                    C.shape(ctx, P.ellipse(-7, -31, 4, 6, -0.2), pink, { rand: r, lineColor: '#6ca8cc' });
                    C.shape(ctx, P.ellipse(7, -31, 4, 6, 0.2), pink, { rand: r, lineColor: '#6ca8cc' });
                    C.shape(ctx, P.smooth([[0, -30], [11, -24], [12, -8], [16, 16], [0, 20], [-16, 16], [-12, -8], [-11, -24]]), col, { rand: r, lineColor: '#6ca8cc' });
                    C.fill(ctx, P.ellipse(0, 4, 6, 10), pink, { rand: r });
                    eye(ctx, -4.5, -19, 1.8);
                    eye(ctx, 4.5, -19, 1.8);
                    C.cheek(ctx, -8, -15, 2.2);
                    C.cheek(ctx, 8, -15, 2.2);
                },
            }, BASE_PHYS),
            /* フグ */
            Object.assign({
                id: 'pufferfish', name: 'フグ', emoji: '🐡',
                parts: [
                    { t: 'circle', x: 0, y: 0, r: 22 },
                    { t: 'rect', x: 0, y: 21, w: 36, h: 6 },
                    { t: 'rect', x: -26, y: 0, w: 8, h: 10 },
                    { t: 'rect', x: 26, y: 0, w: 8, h: 10 },
                    { t: 'rect', x: 0, y: -23, w: 10, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#f6d167', belly = '#fff7dc';
                    for (let i = 0; i < 12; i++) {
                        const a = (i / 12) * Math.PI * 2;
                        C.stroke(ctx, P.line([[Math.cos(a) * 20, Math.sin(a) * 20], [Math.cos(a) * 26, Math.sin(a) * 26]]), '#c48f36', 2, { rand: r });
                    }
                    C.shape(ctx, P.ellipse(-25, 0, 5, 7), '#ffe599', { rand: r });
                    C.shape(ctx, P.ellipse(25, 0, 5, 7), '#ffe599', { rand: r });
                    C.shape(ctx, P.circle(0, 0, 21), col, { rand: r });
                    C.fill(ctx, P.ellipse(0, 8, 16, 11), belly, { rand: r });
                    [[-10, -10], [8, -11], [12, -3], [-12, -2]].forEach(([x, y]) =>
                        C.fill(ctx, P.circle(x, y, 2.2), '#d49a35', { hatch: false }));
                    eye(ctx, -7, -2, 2.2);
                    eye(ctx, 7, -2, 2.2);
                    C.shape(ctx, P.circle(0, 3, 2.8), '#ff8fab', { rand: r, lineWidth: 1.5 });
                    C.cheek(ctx, -11, 3, 2.8);
                    C.cheek(ctx, 11, 3, 2.8);
                },
            }, BASE_PHYS),
            /* タツノオトシゴ */
            Object.assign({
                id: 'seahorse', name: 'タツノオトシゴ', emoji: '🐉',
                parts: [
                    { t: 'rect', x: 2, y: 20, w: 34, h: 12 },
                    { t: 'rect', x: 4, y: 2, w: 24, h: 28 },
                    { t: 'rect', x: 18, y: 2, w: 10, h: 16 },
                    { t: 'circle', x: -4, y: -20, r: 12 },
                    { t: 'rect', x: -21, y: -18, w: 16, h: 7 },
                    { t: 'rect', x: 0, y: -33, w: 10, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#ffaa5a', fin = '#ffe082';
                    C.shape(ctx, P.ellipse(18, 2, 6, 9), fin, { rand: r });
                    C.shape(ctx, P.poly([[-6, -29], [-2, -36], [2, -31], [7, -35], [6, -28]]), fin, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.smooth([[4, -12], [15, -6], [16, 12], [10, 26], [-8, 26], [-13, 19], [-4, 16], [0, 8], [-5, -6]]), col, { rand: r });
                    C.fill(ctx, P.ellipse(1, 3, 5, 11), fin, { rand: r });
                    C.shape(ctx, P.rrc(-19, -18, 17, 7, 3.5), col, { rand: r });
                    C.shape(ctx, P.circle(-4, -20, 11.5), col, { rand: r });
                    eye(ctx, -6, -21, 2);
                    C.cheek(ctx, -2, -16, 2.4);
                },
            }, BASE_PHYS),
            /* カモノハシ (既存流用) */
            {
                id: 'platypus', name: 'カモノハシ', emoji: '🦫',
                density: 0.0014, friction: 0.98, frictionStatic: 1.4, restitution: 0.02,
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 0, 17, 11, 12) },
                    { t: 'rect', x: -23, y: 1, w: 16, h: 8 },
                    { t: 'rect', x: 24, y: 3, w: 16, h: 9 },
                    { t: 'rect', x: -8, y: 12, w: 8, h: 4 },
                    { t: 'rect', x: 8, y: 12, w: 8, h: 4 },
                ],
                draw(ctx, r) {
                    const col = '#a8754b';
                    const bill = '#5d6577';
                    C.shape(ctx, P.rrc(-8, 12, 9, 4, 2), bill, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(8, 12, 9, 4, 2), bill, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(24, 3, 18, 9, 4.5), '#8a5a35', { rand: r });
                    C.stroke(ctx, P.line([[19, 1], [31, 1]]), '#6b4325', 1.2, { rand: r });
                    C.stroke(ctx, P.line([[19, 5], [31, 5]]), '#6b4325', 1.2, { rand: r });
                    C.shape(ctx, P.ellipse(0, 0, 17, 11), col, { rand: r });
                    C.fill(ctx, P.ellipse(2, 5, 10, 4.5), '#d6a77a', { rand: r });
                    C.shape(ctx, P.rrc(-23, 1, 18, 8, 4), bill, { rand: r });
                    C.fill(ctx, P.circle(-28, -0.5, 0.9), '#2c2f38', { hatch: false });
                    C.fill(ctx, P.circle(-25, -0.5, 0.9), '#2c2f38', { hatch: false });
                    eye(ctx, -9, -4, 2);
                    C.cheek(ctx, -6, 1, 2.5);
                },
            },
            /* 小：エビ */
            Object.assign({
                id: 'shrimp', name: 'エビ', emoji: '🦐',
                parts: [
                    { t: 'rect', x: 0, y: 2, w: 26, h: 14 },
                    { t: 'circle', x: -11, y: 0, r: 7 },
                    { t: 'rect', x: 14, y: 5, w: 8, h: 9 },
                    { t: 'rect', x: 0, y: 9, w: 28, h: 5 },
                ],
                draw(ctx, r) {
                    const col = '#ff7b6b';
                    C.stroke(ctx, P.curve(-16, -2, -20, -8, -12, -11), col, 1.4, { rand: r });
                    C.shape(ctx, P.poly([[11, 4], [18, 1], [18, 10]]), col, { rand: r, lineWidth: 1.5 });
                    C.shape(ctx, P.smooth([[-12, -6], [2, -7], [13, 0], [13, 9], [-12, 9], [-17, 2]]), col, { rand: r });
                    C.stroke(ctx, P.line([[-2, -5], [-2, 8]]), '#d95344', 1.4, { rand: r });
                    C.stroke(ctx, P.line([[5, -4], [5, 8]]), '#d95344', 1.4, { rand: r });
                    eye(ctx, -12, -1, 1.5);
                    C.cheek(ctx, -9, 3, 1.8);
                },
            }, BASE_PHYS),
            /* タイ (大) */
            Object.assign({
                id: 'seabream', name: 'タイ', emoji: '🐟', big: true,
                parts: [
                    { t: 'poly', pts: ellipsePts(-8, 1, 33, 21, 12) },
                    { t: 'rect', x: -6, y: 20, w: 56, h: 10 },
                    { t: 'rect', x: -5, y: -21, w: 34, h: 10 },
                    { t: 'rect', x: 34, y: 1, w: 20, h: 30 },
                ],
                draw(ctx, r) {
                    const col = '#ef626c', fin = '#e04e5a', belly = '#ffe8ec';
                    // 尾びれ（二股・右側）
                    C.shape(ctx, P.smooth([[21, 1], [42, -13], [36, 1], [42, 15], [21, 5]]), fin, { rand: r });
                    // 背びれ（とげとげ山型）
                    C.shape(ctx, P.poly([[-22, -15], [-16, -25], [-9, -20], [-2, -26], [5, -20], [12, -25], [16, -15]]), fin, { rand: r });
                    // 下側の腹びれ・しりびれ（底面を平らに揃える）
                    C.shape(ctx, P.rrc(-20, 20, 14, 9, 4), fin, { rand: r });
                    C.shape(ctx, P.rrc(6, 20, 22, 9, 4), fin, { rand: r });
                    // 本体
                    C.shape(ctx, P.ellipse(-8, 1, 33, 21), col, { rand: r });
                    C.fill(ctx, P.ellipse(-10, 11, 21, 8), belly, { rand: r });
                    // 青い点模様（マダイらしさ）
                    [[-10, -8], [-2, -10], [6, -7], [-5, -3], [4, -1], [11, -3]].forEach(([x, y]) =>
                        C.fill(ctx, P.circle(x, y, 1.5), '#6ec6ff', { hatch: false }));
                    // うろこ・えら線
                    C.stroke(ctx, P.curve(-18, -10, -14, 1, -18, 12), '#9c2c38', 1.8, { rand: r });
                    C.stroke(ctx, P.curve(-4, -5, -1, -2, -4, 1), '#c9404d', 1.3, { rand: r });
                    C.stroke(ctx, P.curve(4, 2, 7, 5, 4, 8), '#c9404d', 1.3, { rand: r });
                    // 胸びれ
                    C.shape(ctx, P.ellipse(-8, 6, 7, 4.5, 0.25), '#ffa1a8', { rand: r, lineWidth: 1.5 });
                    // 目・ほっぺ・にっこり口
                    C.shape(ctx, P.circle(-27, -4, 4.5), '#fffaf0', { rand: r, lineWidth: 1.4 });
                    eye(ctx, -28, -4, 2.3);
                    smile(ctx, -35, 3, 2.5, r);
                    C.cheek(ctx, -24, 3, 3);
                },
            }, BASE_PHYS),
        ],

        /* ======================================================
           3. よる (night) - 9種 (全て新規 / 小: firefly / 大: gecko)
           ====================================================== */
        night: [
            /* フクロウ */
            Object.assign({
                id: 'owl', name: 'フクロウ', emoji: '🦉',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 0, 24, 22, 12) },
                    { t: 'circle', x: -15, y: -22, r: 6 },
                    { t: 'circle', x: 15, y: -22, r: 6 },
                    { t: 'rect', x: -26, y: 2, w: 8, h: 18 },
                    { t: 'rect', x: 26, y: 2, w: 8, h: 18 },
                    { t: 'rect', x: 0, y: 20, w: 44, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#9c7352', wing = '#7d593e', belly = '#f5e1c3';
                    C.shape(ctx, P.ellipse(-24, 2, 5, 11, 0.2), wing, { rand: r });
                    C.shape(ctx, P.ellipse(24, 2, 5, 11, -0.2), wing, { rand: r });
                    C.shape(ctx, P.poly([[-20, -16], [-16, -28], [-8, -19]]), col, { rand: r });
                    C.shape(ctx, P.poly([[20, -16], [16, -28], [8, -19]]), col, { rand: r });
                    C.shape(ctx, P.ellipse(0, 0, 23, 21), col, { rand: r });
                    C.fill(ctx, P.ellipse(0, 8, 14, 11), belly, { rand: r });
                    C.shape(ctx, P.circle(-8, -7, 7), '#fffaf0', { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(8, -7, 7), '#fffaf0', { rand: r, lineWidth: 1.6 });
                    eye(ctx, -8, -7, 2.3);
                    eye(ctx, 8, -7, 2.3);
                    C.shape(ctx, P.poly([[-3.5, -3], [3.5, -3], [0, 3]]), '#ffb347', { rand: r, lineWidth: 1.5 });
                    C.shape(ctx, P.rrc(-9, 20, 10, 4, 2), '#ffb347', { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.rrc(9, 20, 10, 4, 2), '#ffb347', { rand: r, lineWidth: 1.4 });
                },
            }, BASE_PHYS),
            /* コウモリ */
            Object.assign({
                id: 'bat', name: 'コウモリ', emoji: '🦇',
                parts: [
                    { t: 'circle', x: 0, y: 2, r: 16 },
                    { t: 'rect', x: -10, y: -17, w: 8, h: 12 },
                    { t: 'rect', x: 10, y: -17, w: 8, h: 12 },
                    { t: 'rect', x: -24, y: -2, w: 22, h: 18 },
                    { t: 'rect', x: 24, y: -2, w: 22, h: 18 },
                    { t: 'rect', x: 0, y: 15, w: 50, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#665b8c', wing = '#4b416e';
                    C.shape(ctx, P.smooth([[-12, -5], [-34, -10], [-32, 10], [-20, 14], [-10, 8]]), wing, { rand: r });
                    C.shape(ctx, P.smooth([[12, -5], [34, -10], [32, 10], [20, 14], [10, 8]]), wing, { rand: r });
                    C.shape(ctx, P.poly([[-14, -8], [-10, -23], [-3, -12]]), col, { rand: r });
                    C.shape(ctx, P.poly([[14, -8], [10, -23], [3, -12]]), col, { rand: r });
                    C.shape(ctx, P.circle(0, 2, 16), col, { rand: r });
                    eye(ctx, -6, -1, 2);
                    eye(ctx, 6, -1, 2);
                    smile(ctx, 0, 4, 3, r);
                    C.fill(ctx, P.poly([[-3, 4], [-1, 4], [-2, 6.5]]), '#fff', { hatch: false });
                    C.fill(ctx, P.poly([[1, 4], [3, 4], [2, 6.5]]), '#fff', { hatch: false });
                    C.cheek(ctx, -10, 3, 2.5);
                    C.cheek(ctx, 10, 3, 2.5);
                },
            }, BASE_PHYS),
            /* タヌキ */
            Object.assign({
                id: 'tanuki', name: 'タヌキ', emoji: '🦝',
                parts: [
                    { t: 'rect', x: 4, y: 4, w: 42, h: 26 },
                    { t: 'rect', x: -8, y: 20, w: 10, h: 10 },
                    { t: 'rect', x: 18, y: 20, w: 10, h: 10 },
                    { t: 'circle', x: -16, y: -8, r: 14 },
                    { t: 'rect', x: 29, y: 4, w: 13, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#b88b5e', dark = '#4f3a2c', belly = '#f2dec2';
                    C.shape(ctx, P.smooth([[22, 4], [36, -6], [36, 13], [22, 13]]), col, { rand: r });
                    C.fill(ctx, P.ellipse(32, 3, 4, 7), dark, { hatch: false });
                    C.shape(ctx, P.rrc(18, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(4, 4, 42, 26, 13), col, { rand: r });
                    C.fill(ctx, P.ellipse(2, 10, 12, 8), belly, { rand: r });
                    C.shape(ctx, P.circle(-23, -19, 4.5), dark, { rand: r });
                    C.shape(ctx, P.circle(-9, -19, 4.5), dark, { rand: r });
                    C.shape(ctx, P.circle(-16, -8, 13.5), col, { rand: r });
                    C.fill(ctx, P.ellipse(-20, -9, 4.5, 4), dark, { hatch: false });
                    C.fill(ctx, P.ellipse(-12, -9, 4.5, 4), dark, { hatch: false });
                    C.fill(ctx, P.circle(-20, -9.5, 1.5), '#fff', { hatch: false });
                    C.fill(ctx, P.circle(-12, -9.5, 1.5), '#fff', { hatch: false });
                    C.fill(ctx, P.ellipse(-16, -4, 4, 3), belly, { hatch: false });
                    C.fill(ctx, P.circle(-16, -5, 1.8), dark, { hatch: false });
                    C.cheek(ctx, -23, -4, 2.3);
                },
            }, BASE_PHYS),
            /* ネコ */
            Object.assign({
                id: 'cat', name: 'ネコ', emoji: '🐱',
                parts: [
                    { t: 'rect', x: -2, y: 6, w: 36, h: 24 },
                    { t: 'rect', x: 0, y: 17, w: 48, h: 6 },
                    { t: 'circle', x: -6, y: -12, r: 14 },
                    { t: 'poly', pts: [[-19, -18], [-15, -34], [-6, -22]] },
                    { t: 'poly', pts: [[7, -18], [3, -34], [-5, -22]] },
                    { t: 'rect', x: 25, y: 6, w: 12, h: 22 },
                ],
                draw(ctx, r) {
                    const col = '#4a4e69', light = '#f2e9e4';
                    C.shape(ctx, P.smooth([[15, 16], [28, 16], [31, -4], [25, -4], [22, 11], [15, 11]]), col, { rand: r });
                    C.shape(ctx, P.rrc(-2, 6, 36, 24, 11), col, { rand: r });
                    C.shape(ctx, P.poly([[-19, -18], [-15, -34], [-6, -22]]), col, { rand: r });
                    C.shape(ctx, P.poly([[7, -18], [3, -34], [-5, -22]]), col, { rand: r });
                    C.shape(ctx, P.circle(-6, -12, 14), col, { rand: r });
                    C.fill(ctx, P.circle(-11, -13, 3.2), '#ffd166', { hatch: false });
                    C.fill(ctx, P.circle(-1, -13, 3.2), '#ffd166', { hatch: false });
                    C.fill(ctx, P.circle(-11, -13, 1.5), '#1a1a2e', { hatch: false });
                    C.fill(ctx, P.circle(-1, -13, 1.5), '#1a1a2e', { hatch: false });
                    C.fill(ctx, P.circle(-6, -9, 1.5), '#ffb5c5', { hatch: false });
                    C.stroke(ctx, P.line([[-15, -9], [-21, -10]]), light, 1.2, { rand: r });
                    C.stroke(ctx, P.line([[3, -9], [9, -10]]), light, 1.2, { rand: r });
                    C.cheek(ctx, -14, -8, 2.3);
                    C.cheek(ctx, 2, -8, 2.3);
                },
            }, BASE_PHYS),
            /* モモンガ */
            Object.assign({
                id: 'flyingsquirrel', name: 'モモンガ', emoji: '🐿️',
                parts: [
                    { t: 'rect', x: 0, y: 2, w: 62, h: 18 },
                    { t: 'circle', x: -8, y: -11, r: 12 },
                    { t: 'rect', x: -14, y: -22, w: 10, h: 8 },
                    { t: 'rect', x: 26, y: -6, w: 14, h: 16 },
                    { t: 'rect', x: 0, y: 11, w: 58, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#c89b72', edge = '#fff4e6';
                    C.shape(ctx, P.smooth([[18, 4], [33, -12], [35, 2], [22, 12]]), col, { rand: r });
                    C.shape(ctx, P.rrc(0, 2, 60, 18, 8), col, { rand: r });
                    C.fill(ctx, P.rrc(0, 5, 50, 10, 5), edge, { rand: r });
                    C.shape(ctx, P.ellipse(-14, -21, 3.5, 5, -0.2), col, { rand: r });
                    C.shape(ctx, P.ellipse(-2, -21, 3.5, 5, 0.2), col, { rand: r });
                    C.shape(ctx, P.circle(-8, -11, 12), col, { rand: r });
                    C.fill(ctx, P.ellipse(-8, -8, 8, 6), edge, { rand: r });
                    eye(ctx, -13, -12, 2.5);
                    eye(ctx, -3, -12, 2.5);
                    C.cheek(ctx, -16, -7, 2.5);
                    C.cheek(ctx, 0, -7, 2.5);
                },
            }, BASE_PHYS),
            /* ハリネズミ */
            Object.assign({
                id: 'hedgehog', name: 'ハリネズミ', emoji: '🦔',
                parts: [
                    { t: 'poly', pts: ellipsePts(3, 0, 26, 20, 12) },
                    { t: 'circle', x: -24, y: 6, r: 8 },
                    { t: 'rect', x: 0, y: 16, w: 52, h: 7 },
                ],
                draw(ctx, r) {
                    const spine = '#7d5a44', face = '#f2d3b1';
                    const pts = [];
                    for (let i = 0; i <= 10; i++) {
                        const a = Math.PI + (i / 10) * Math.PI;
                        const rr = i % 2 ? 26 : 21;
                        pts.push([3 + Math.cos(a) * rr, 6 + Math.sin(a) * rr * 0.95]);
                    }
                    pts.push([28, 16], [-20, 16]);
                    C.shape(ctx, P.smooth(pts), spine, { rand: r });
                    C.shape(ctx, P.ellipse(-15, 5, 13, 11), face, { rand: r });
                    C.shape(ctx, P.circle(-11, -3, 3.5), face, { rand: r, lineWidth: 1.5 });
                    C.fill(ctx, P.circle(-27, 5, 2.2), '#3a2618', { hatch: false });
                    eye(ctx, -18, 2, 1.9);
                    C.cheek(ctx, -15, 7, 2.5);
                    C.shape(ctx, P.rrc(-8, 17, 9, 4, 2), face, { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.rrc(14, 17, 9, 4, 2), face, { rand: r, lineWidth: 1.4 });
                },
            }, BASE_PHYS),
            /* アライグマ */
            Object.assign({
                id: 'raccoon', name: 'アライグマ', emoji: '🦝',
                parts: [
                    { t: 'rect', x: 4, y: 4, w: 42, h: 24 },
                    { t: 'rect', x: -8, y: 20, w: 10, h: 10 },
                    { t: 'rect', x: 18, y: 20, w: 10, h: 10 },
                    { t: 'circle', x: -16, y: -8, r: 13 },
                    { t: 'rect', x: 30, y: 0, w: 14, h: 20 },
                ],
                draw(ctx, r) {
                    const col = '#8d99ae', dark = '#2b2d42', white = '#edf2f4';
                    // しましま尻尾
                    C.shape(ctx, P.smooth([[22, 4], [36, -8], [38, 10], [24, 12]]), col, { rand: r });
                    C.stroke(ctx, P.line([[28, -1], [31, 10]]), dark, 3.2, { rand: r });
                    C.stroke(ctx, P.line([[34, -4], [36, 7]]), dark, 3, { rand: r });
                    C.shape(ctx, P.rrc(18, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 9, 10, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(4, 4, 42, 24, 11), col, { rand: r });
                    C.shape(ctx, P.poly([[-23, -16], [-20, -25], [-13, -19]]), col, { rand: r });
                    C.shape(ctx, P.poly([[-12, -16], [-8, -25], [-5, -15]]), col, { rand: r });
                    C.shape(ctx, P.circle(-16, -8, 13), col, { rand: r });
                    C.fill(ctx, P.rrc(-16, -9, 20, 7, 3.5), dark, { hatch: false });
                    C.fill(ctx, P.circle(-20, -9, 1.8), '#fff', { hatch: false });
                    C.fill(ctx, P.circle(-12, -9, 1.8), '#fff', { hatch: false });
                    C.fill(ctx, P.ellipse(-16, -3, 5, 3.5), white, { hatch: false });
                    C.fill(ctx, P.circle(-16, -4, 1.8), dark, { hatch: false });
                },
            }, BASE_PHYS),
            /* 小：ホタル */
            Object.assign({
                id: 'firefly', name: 'ホタル', emoji: '✨',
                parts: [
                    { t: 'circle', x: 8, y: 2, r: 8 },
                    { t: 'circle', x: -2, y: 2, r: 6 },
                    { t: 'circle', x: -11, y: 0, r: 6 },
                    { t: 'rect', x: 2, y: -6, w: 14, h: 7 },
                    { t: 'rect', x: -1, y: 8, w: 26, h: 5 },
                ],
                draw(ctx, r) {
                    C.fill(ctx, P.ellipse(3, -5, 8, 4, -0.2), 'rgba(220, 240, 255, 0.85)', { rand: r });
                    C.stroke(ctx, P.ellipse(3, -5, 8, 4, -0.2), '#7a8a9c', 1.4, { rand: r });
                    C.fill(ctx, P.circle(8, 2, 10), 'rgba(255, 240, 110, 0.38)', { hatch: false });
                    C.shape(ctx, P.circle(8, 2, 7.5), '#fff176', { rand: r, lineColor: '#c9a326' });
                    C.shape(ctx, P.circle(-2, 2, 5.5), '#3a3548', { rand: r });
                    C.shape(ctx, P.circle(-11, 0, 5.5), '#3a3548', { rand: r });
                    C.fill(ctx, P.circle(-12, -1, 1.5), '#fff', { hatch: false });
                    C.fill(ctx, P.circle(-12, -1, 0.8), '#1a110c', { hatch: false });
                },
            }, BASE_PHYS),
            /* ヤモリ (大) */
            Object.assign({
                id: 'gecko', name: 'ヤモリ', emoji: '🦎', big: true,
                parts: [
                    { t: 'rect', x: -3, y: 3, w: 46, h: 24 },
                    { t: 'rect', x: -4, y: 15, w: 56, h: 10 },
                    { t: 'poly', pts: ellipsePts(-28, -8, 15, 13, 12) },
                    { t: 'rect', x: 30, y: 11, w: 26, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#c9e49b', belly = '#f2f7d4', spot = '#92bd6c';
                    // ぷっくり尻尾（地面に沿わせて平らに）
                    C.shape(ctx, P.smooth([[16, 1], [34, 4], [43, 13], [39, 19], [16, 17]]), col, { rand: r });
                    // 奥の足
                    C.shape(ctx, P.rrc(-18, 14, 12, 10, 4), spot, { rand: r });
                    C.shape(ctx, P.rrc(12, 14, 12, 10, 4), spot, { rand: r });
                    // 胴体とおなか
                    C.shape(ctx, P.rrc(-3, 2, 46, 23, 11), col, { rand: r });
                    C.fill(ctx, P.ellipse(-2, 10, 17, 5.5), belly, { rand: r });
                    // 背中の斑点
                    [[-8, -4], [2, -5], [11, -3], [27, 9]].forEach(([x, y], idx) =>
                        C.fill(ctx, P.circle(x, y, idx === 3 ? 2.5 : 3.2), spot, { hatch: false }));
                    // 頭
                    C.shape(ctx, P.ellipse(-28, -8, 15, 13), col, { rand: r });
                    // 手前の前足・後ろ足 + 丸い吸盤指
                    C.shape(ctx, P.rrc(-22, 14, 12, 11, 4), col, { rand: r });
                    C.shape(ctx, P.rrc(8, 14, 12, 11, 4), col, { rand: r });
                    [-26, -22, -18, 4, 8, 12].forEach((tx) =>
                        C.shape(ctx, P.circle(tx, 19, 2.3), belly, { rand: r, lineWidth: 1.2 }));
                    // 大きな夜行性の目
                    C.shape(ctx, P.circle(-33, -10, 4.8), '#fff59d', { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.circle(-21, -10, 4.8), '#fff59d', { rand: r, lineWidth: 1.4 });
                    C.fill(ctx, P.ellipse(-33, -10, 1.8, 3.2), '#1a110c', { hatch: false });
                    C.fill(ctx, P.ellipse(-21, -10, 1.8, 3.2), '#1a110c', { hatch: false });
                    C.fill(ctx, P.circle(-34, -11.5, 1), '#fff', { hatch: false });
                    C.fill(ctx, P.circle(-22, -11.5, 1), '#fff', { hatch: false });
                    smile(ctx, -31, -2, 3, r);
                    C.cheek(ctx, -23, -3, 2.8);
                },
            }, BASE_PHYS),
        ],

        /* ======================================================
           4. ゆき (snow) - 11種 (既存流用: penguin / 小: ermine / 大: sealion)
           ====================================================== */
        snow: [
            /* ペンギン (既存流用) */
            {
                id: 'penguin', name: 'ペンギン', emoji: '🐧',
                density: 0.0014, friction: 0.95, frictionStatic: 1.4, restitution: 0.02,
                parts: [
                    { t: 'poly', pts: [[-12, -14], [12, -14], [20, 8], [17, 18], [-17, 18], [-20, 8]] },
                    { t: 'circle', x: 0, y: -16, r: 13 },
                    { t: 'rect', x: 0, y: 17, w: 34, h: 4, d: 0.003 },
                ],
                draw(ctx, r) {
                    const col = '#3f4f72';
                    C.shape(ctx, P.ellipse(-8, 16.5, 6, 2.6), '#ffa630', { rand: r });
                    C.shape(ctx, P.ellipse(8, 16.5, 6, 2.6), '#ffa630', { rand: r });
                    C.shape(ctx, P.ellipse(-19, 1, 4, 10, 0.35), col, { rand: r });
                    C.shape(ctx, P.ellipse(19, 1, 4, 10, -0.35), col, { rand: r });
                    C.shape(ctx, P.smooth([[0, -30], [11, -27], [14, -12], [20, 6], [17, 17], [0, 18.5], [-17, 17], [-20, 6], [-14, -12], [-11, -27]]), col, { rand: r });
                    C.fill(ctx, P.ellipse(0, 5, 12, 12.5), '#fffaf0', { rand: r });
                    C.fill(ctx, P.ellipse(-5, -16, 5.5, 5), '#fffaf0', { rand: r });
                    C.fill(ctx, P.ellipse(5, -16, 5.5, 5), '#fffaf0', { rand: r });
                    eye(ctx, -5, -16.5, 2);
                    eye(ctx, 5, -16.5, 2);
                    C.shape(ctx, P.poly([[-3.5, -12], [3.5, -12], [0, -7.5]]), '#ffa630', { rand: r, lineWidth: 1.4 });
                    C.cheek(ctx, -9, -11, 2.5);
                    C.cheek(ctx, 9, -11, 2.5);
                },
            },
            /* シロクマ */
            Object.assign({
                id: 'polarbear', name: 'シロクマ', emoji: '🐻‍❄️',
                parts: [
                    { t: 'rect', x: 6, y: 2, w: 48, h: 30 },
                    { t: 'rect', x: -8, y: 20, w: 12, h: 11 },
                    { t: 'rect', x: 21, y: 20, w: 12, h: 11 },
                    { t: 'circle', x: -18, y: -8, r: 14 },
                ],
                draw(ctx, r) {
                    const col = '#f8fbff', lineCol = '#7590a8';
                    C.shape(ctx, P.circle(31, 0, 5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(21, 20, 12, 11, 3), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(6, 2, 48, 30, 13), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(-8, 20, 12, 11, 3), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-25, -20, 5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-11, -20, 5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-18, -8, 14), col, { rand: r, lineColor: lineCol });
                    C.fill(ctx, P.circle(-25, -7, 2.4), '#3a2618', { hatch: false });
                    eye(ctx, -22, -11, 1.9);
                    eye(ctx, -13, -11, 1.9);
                    C.cheek(ctx, -25, -5, 2.5);
                },
            }, BASE_PHYS),
            /* アザラシ */
            Object.assign({
                id: 'seal', name: 'アザラシ', emoji: '🦭',
                parts: [
                    { t: 'rect', x: -2, y: 5, w: 50, h: 24 },
                    { t: 'circle', x: -18, y: -9, r: 13 },
                    { t: 'rect', x: 27, y: 6, w: 14, h: 14 },
                    { t: 'rect', x: -2, y: 15, w: 54, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#cfd8e3';
                    C.shape(ctx, P.smooth([[20, 6], [33, -2], [32, 6], [33, 14], [20, 14]]), col, { rand: r });
                    C.shape(ctx, P.rrc(-2, 5, 50, 24, 12), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -9, 13), col, { rand: r });
                    C.fill(ctx, P.ellipse(-20, -4, 6, 4.5), '#fffaf0', { hatch: false });
                    C.fill(ctx, P.circle(-22, -6, 2), '#3a2618', { hatch: false });
                    eye(ctx, -23, -11, 2);
                    eye(ctx, -14, -11, 2);
                    C.stroke(ctx, P.line([[-25, -5], [-31, -6]]), INK, 1.2, { rand: r });
                    C.stroke(ctx, P.line([[-25, -3], [-31, -2]]), INK, 1.2, { rand: r });
                    C.cheek(ctx, -14, -5, 2.6);
                },
            }, BASE_PHYS),
            /* トナカイ */
            Object.assign({
                id: 'reindeer', name: 'トナカイ', emoji: '🦌',
                parts: [
                    { t: 'rect', x: 6, y: 8, w: 42, h: 22 },
                    { t: 'rect', x: -8, y: 23, w: 10, h: 12 },
                    { t: 'rect', x: 20, y: 23, w: 10, h: 12 },
                    { t: 'rect', x: -12, y: -6, w: 10, h: 20 },
                    { t: 'circle', x: -18, y: -18, r: 10 },
                    { t: 'rect', x: -15, y: -35, w: 16, h: 12 },
                ],
                draw(ctx, r) {
                    const col = '#9c6644';
                    C.shape(ctx, P.rrc(20, 23, 9, 12, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-8, 23, 9, 12, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(6, 8, 42, 22, 9), col, { rand: r });
                    C.shape(ctx, P.rrc(-12, -6, 10, 20, 5), col, { rand: r });
                    C.stroke(ctx, P.line([[-15, -26], [-18, -40]]), '#6b4228', 2.8, { rand: r });
                    C.stroke(ctx, P.line([[-17, -33], [-23, -36]]), '#6b4228', 2.2, { rand: r });
                    C.stroke(ctx, P.line([[-11, -26], [-8, -40]]), '#6b4228', 2.8, { rand: r });
                    C.stroke(ctx, P.line([[-9, -32], [-4, -36]]), '#6b4228', 2.2, { rand: r });
                    C.shape(ctx, P.circle(-18, -18, 10), col, { rand: r });
                    // 赤い鼻
                    C.shape(ctx, P.circle(-27, -17, 3.8), '#ff4d4d', { rand: r, lineWidth: 1.5 });
                    eye(ctx, -18, -20, 1.9);
                    C.cheek(ctx, -15, -14, 2.3);
                },
            }, BASE_PHYS),
            /* シロウサギ */
            Object.assign({
                id: 'snowrabbit', name: 'シロウサギ', emoji: '🐇',
                parts: [
                    { t: 'poly', pts: ellipsePts(4, 4, 20, 16, 12) },
                    { t: 'rect', x: 2, y: 16, w: 48, h: 8 },
                    { t: 'circle', x: -12, y: -10, r: 12 },
                    { t: 'rect', x: -14, y: -28, w: 8, h: 16 },
                    { t: 'rect', x: -5, y: -28, w: 8, h: 15 },
                    { t: 'circle', x: 25, y: 10, r: 6 },
                ],
                draw(ctx, r) {
                    const col = '#ffffff', lineCol = '#7590a8';
                    C.shape(ctx, P.circle(25, 10, 6), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.ellipse(-5, -28, 4, 9, 0.25), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.ellipse(-14, -28, 4, 9, -0.05), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.ellipse(4, 4, 20, 16), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(-14, 17, 16, 5, 2.5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-12, -10, 12), col, { rand: r, lineColor: lineCol });
                    C.fill(ctx, P.circle(-16, -12, 2.1), '#ff5978', { hatch: false });
                    C.cheek(ctx, -13, -7, 2.6);
                },
            }, BASE_PHYS),
            /* シロフクロウ */
            Object.assign({
                id: 'snowyowl', name: 'シロフクロウ', emoji: '🦉',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 0, 25, 22, 12) },
                    { t: 'rect', x: -26, y: 2, w: 8, h: 18 },
                    { t: 'rect', x: 26, y: 2, w: 8, h: 18 },
                    { t: 'rect', x: 0, y: 20, w: 44, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#ffffff', lineCol = '#7590a8';
                    C.shape(ctx, P.ellipse(-24, 2, 5, 11, 0.2), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.ellipse(24, 2, 5, 11, -0.2), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.ellipse(0, 0, 24, 21), col, { rand: r, lineColor: lineCol });
                    [[-10, 8], [0, 11], [10, 8], [-6, 15], [6, 15]].forEach(([sx, sy]) =>
                        C.stroke(ctx, P.line([[sx - 2, sy], [sx + 2, sy]]), '#8c9eb0', 1.6, { rand: r }));
                    C.fill(ctx, P.circle(-7, -7, 4), '#ffd166', { hatch: false });
                    C.fill(ctx, P.circle(7, -7, 4), '#ffd166', { hatch: false });
                    eye(ctx, -7, -7, 2);
                    eye(ctx, 7, -7, 2);
                    C.shape(ctx, P.poly([[-3, -3], [3, -3], [0, 2]]), '#5a3d2b', { rand: r, lineWidth: 1.4 });
                },
            }, BASE_PHYS),
            /* ホッキョクギツネ */
            Object.assign({
                id: 'arcticfox', name: 'ホッキョクギツネ', emoji: '🦊',
                parts: [
                    { t: 'rect', x: 5, y: 6, w: 42, h: 22 },
                    { t: 'rect', x: -6, y: 20, w: 10, h: 10 },
                    { t: 'rect', x: 18, y: 20, w: 10, h: 10 },
                    { t: 'circle', x: -16, y: -8, r: 13 },
                    { t: 'rect', x: 30, y: 2, w: 13, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#f8fbff', lineCol = '#7590a8';
                    C.shape(ctx, P.smooth([[22, 6], [36, -6], [38, 8], [24, 14]]), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(18, 20, 9, 10, 3), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(-6, 20, 9, 10, 3), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.rrc(5, 6, 42, 22, 11), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-21, -20, 4.5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-11, -20, 4.5), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-16, -8, 13), col, { rand: r, lineColor: lineCol });
                    C.fill(ctx, P.circle(-28, -5, 2), '#3a2618', { hatch: false });
                    eye(ctx, -18, -10, 1.9);
                    C.cheek(ctx, -14, -5, 2.4);
                },
            }, BASE_PHYS),
            /* ユキヒョウ */
            Object.assign({
                id: 'snowleopard', name: 'ユキヒョウ', emoji: '🐆',
                parts: [
                    { t: 'rect', x: 4, y: 6, w: 44, h: 22 },
                    { t: 'rect', x: -8, y: 20, w: 10, h: 11 },
                    { t: 'rect', x: 18, y: 20, w: 10, h: 11 },
                    { t: 'circle', x: -18, y: -8, r: 13 },
                    { t: 'rect', x: 30, y: 8, w: 14, h: 16 },
                ],
                draw(ctx, r) {
                    const col = '#e6ecf2', spot = '#6b7785';
                    C.shape(ctx, P.smooth([[24, 12], [38, 12], [38, 2], [30, 4]]), col, { rand: r });
                    C.shape(ctx, P.rrc(18, 20, 9, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 9, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(4, 6, 44, 22, 10), col, { rand: r });
                    [[-2, 3], [8, 7], [18, 3], [14, 12], [2, 12]].forEach(([x, y]) =>
                        C.stroke(ctx, P.circle(x, y, 2.5), spot, 1.4, { rand: r }));
                    C.shape(ctx, P.circle(-23, -19, 4), col, { rand: r });
                    C.shape(ctx, P.circle(-13, -19, 4), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -8, 13), col, { rand: r });
                    eye(ctx, -22, -10, 1.9);
                    eye(ctx, -14, -10, 1.9);
                    C.fill(ctx, P.circle(-18, -6, 1.8), '#ff9ebb', { hatch: false });
                    C.cheek(ctx, -24, -5, 2.3);
                },
            }, BASE_PHYS),
            /* ニホンザル */
            Object.assign({
                id: 'snowmonkey', name: 'ニホンザル', emoji: '🐒',
                parts: [
                    { t: 'poly', pts: ellipsePts(2, 6, 20, 18, 12) },
                    { t: 'rect', x: 2, y: 20, w: 48, h: 7 },
                    { t: 'circle', x: -4, y: -14, r: 14 },
                    { t: 'circle', x: -18, y: -14, r: 5 },
                    { t: 'circle', x: 10, y: -14, r: 5 },
                    { t: 'rect', x: 23, y: 12, w: 10, h: 12 },
                ],
                draw(ctx, r) {
                    const col = '#b08b6a', face = '#ff7b89';
                    C.shape(ctx, P.rrc(24, 12, 8, 10, 4), col, { rand: r });
                    C.shape(ctx, P.ellipse(2, 6, 20, 18), col, { rand: r });
                    C.shape(ctx, P.rrc(-14, 20, 16, 6, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(12, 20, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -14, 5), face, { rand: r });
                    C.shape(ctx, P.circle(10, -14, 5), face, { rand: r });
                    C.shape(ctx, P.circle(-4, -14, 14), col, { rand: r });
                    C.fill(ctx, P.ellipse(-4, -13, 10, 9), face, { rand: r });
                    eye(ctx, -8, -15, 1.9);
                    eye(ctx, 0, -15, 1.9);
                    smile(ctx, -4, -9, 2.5, r);
                    C.cheek(ctx, -10, -10, 2);
                    C.cheek(ctx, 2, -10, 2);
                },
            }, BASE_PHYS),
            /* 小：オコジョ */
            Object.assign({
                id: 'ermine', name: 'オコジョ', emoji: '🐾',
                parts: [
                    { t: 'rect', x: 2, y: 2, w: 22, h: 12 },
                    { t: 'circle', x: -9, y: -4, r: 6.5 },
                    { t: 'rect', x: 15, y: 4, w: 8, h: 6 },
                    { t: 'rect', x: 1, y: 8, w: 28, h: 5 },
                ],
                draw(ctx, r) {
                    const col = '#ffffff', lineCol = '#7590a8';
                    C.shape(ctx, P.rrc(15, 4, 9, 5, 2.5), col, { rand: r, lineColor: lineCol });
                    C.fill(ctx, P.circle(18, 4, 2.2), '#2c2c38', { hatch: false });
                    C.shape(ctx, P.rrc(2, 2, 22, 12, 6), col, { rand: r, lineColor: lineCol });
                    C.shape(ctx, P.circle(-11, -10, 2.5), col, { rand: r, lineColor: lineCol, lineWidth: 1.4 });
                    C.shape(ctx, P.circle(-6, -10, 2.5), col, { rand: r, lineColor: lineCol, lineWidth: 1.4 });
                    C.shape(ctx, P.circle(-9, -4, 6.5), col, { rand: r, lineColor: lineCol });
                    eye(ctx, -11, -5, 1.4);
                    C.fill(ctx, P.circle(-15, -3, 1.4), '#ff8fab', { hatch: false });
                    C.cheek(ctx, -8, -1, 1.8);
                },
            }, BASE_PHYS),
            /* トド (大) */
            Object.assign({
                id: 'sealion', name: 'トド', emoji: '🦭', big: true,
                parts: [
                    { t: 'rect', x: -2, y: 5, w: 58, h: 32 },
                    { t: 'rect', x: -4, y: 21, w: 66, h: 12 },
                    { t: 'rect', x: -22, y: -9, w: 24, h: 24 },
                    { t: 'circle', x: -26, y: -22, r: 13 },
                    { t: 'rect', x: -39, y: -19, w: 12, h: 10 },
                    { t: 'rect', x: 34, y: 18, w: 18, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#b57c4a', dark = '#8c5a32', belly = '#deb482';
                    // 後ろヒレ
                    C.shape(ctx, P.smooth([[25, 14], [43, 10], [41, 19], [43, 26], [25, 25]]), dark, { rand: r });
                    // がっしりした胴体と太い首
                    C.shape(ctx, P.rrc(-2, 5, 58, 32, 15), col, { rand: r });
                    C.shape(ctx, P.rrc(-22, -9, 25, 26, 11), col, { rand: r });
                    C.fill(ctx, P.ellipse(-10, 12, 20, 9), belly, { rand: r });
                    // 大きな前ヒレ（左右で底面をしっかり支える）
                    C.shape(ctx, P.rrc(-25, 21, 20, 10, 4), dark, { rand: r });
                    C.shape(ctx, P.rrc(-8, 21, 22, 10, 4), col, { rand: r });
                    // 頭・マズル・小さな外耳
                    C.shape(ctx, P.circle(-26, -22, 13), col, { rand: r });
                    C.shape(ctx, P.ellipse(-37, -18, 7.5, 5.5), belly, { rand: r });
                    C.shape(ctx, P.ellipse(-16, -23, 2.5, 4, 0.3), dark, { rand: r, lineWidth: 1.4 });
                    C.fill(ctx, P.circle(-42, -20, 2.4), '#3a2618', { hatch: false });
                    // ひげ
                    C.stroke(ctx, P.line([[-39, -17], [-46, -18]]), INK, 1.2, { rand: r });
                    C.stroke(ctx, P.line([[-39, -15], [-46, -14]]), INK, 1.2, { rand: r });
                    eye(ctx, -30, -25, 2.1);
                    eye(ctx, -21, -25, 2.1);
                    smile(ctx, -35, -15, 2.5, r);
                    C.cheek(ctx, -25, -17, 2.8);
                },
            }, BASE_PHYS),
        ],

        /* ======================================================
           5. ジャングル (jungle) - 12種 (流用: elephant, lion, giraffe, shoebill / 小: chameleon / 大: gorilla)
           ====================================================== */
        jungle: [
            /* サル */
            Object.assign({
                id: 'monkey', name: 'サル', emoji: '🐵',
                parts: [
                    { t: 'poly', pts: ellipsePts(0, 6, 17, 17, 12) },
                    { t: 'rect', x: 0, y: 20, w: 46, h: 6 },
                    { t: 'circle', x: -4, y: -14, r: 13 },
                    { t: 'circle', x: -18, y: -14, r: 5 },
                    { t: 'circle', x: 10, y: -14, r: 5 },
                    { t: 'rect', x: 24, y: 4, w: 12, h: 22 },
                ],
                draw(ctx, r) {
                    const col = '#9c6644', face = '#f5d0a9';
                    C.stroke(ctx, P.curve(15, 14, 34, 12, 24, -6), col, 4, { rand: r });
                    C.shape(ctx, P.ellipse(0, 6, 17, 17), col, { rand: r });
                    C.fill(ctx, P.ellipse(-2, 8, 10, 10), face, { rand: r });
                    C.shape(ctx, P.rrc(-14, 20, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(10, 20, 14, 6, 3), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -14, 5), face, { rand: r });
                    C.shape(ctx, P.circle(10, -14, 5), face, { rand: r });
                    C.shape(ctx, P.circle(-4, -14, 13), col, { rand: r });
                    C.fill(ctx, P.ellipse(-4, -12, 9.5, 8.5), face, { rand: r });
                    eye(ctx, -8, -15, 2);
                    eye(ctx, 0, -15, 2);
                    smile(ctx, -4, -9, 3, r);
                    C.cheek(ctx, -10, -10, 2.2);
                    C.cheek(ctx, 2, -10, 2.2);
                },
            }, BASE_PHYS),
            /* ゾウ (既存流用) */
            {
                id: 'elephant', name: 'ゾウ', emoji: '🐘',
                density: 0.003, friction: 1.0, frictionStatic: 1.5, restitution: 0.01,
                parts: [
                    { t: 'rect', x: 6, y: 0, w: 48, h: 28 },
                    { t: 'rect', x: -10, y: 16, w: 12, h: 12 },
                    { t: 'rect', x: 22, y: 16, w: 12, h: 12 },
                    { t: 'circle', x: -18, y: -6, r: 14 },
                    { t: 'rect', x: -29, y: 8, w: 7, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#a9b8cc', dark = '#93a3b9';
                    C.stroke(ctx, P.curve(29, -4, 36, 0, 35, 8), INK, 2, { rand: r });
                    C.shape(ctx, P.rrc(22, 16, 12, 12, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(-10, 16, 12, 12, 3), dark, { rand: r });
                    C.shape(ctx, P.rrc(6, 0, 48, 28, 12), col, { rand: r });
                    C.shape(ctx, P.rrc(-29, 8, 7, 19, 3.5), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -6, 14), col, { rand: r });
                    C.shape(ctx, P.ellipse(-4, -4, 9, 12, 0.15), dark, { rand: r });
                    C.fill(ctx, P.ellipse(-4, -4, 5, 8, 0.15), '#f2bcc4', { rand: r });
                    [[-14, 21], [-6, 21], [18, 21], [26, 21]].forEach(([x, y]) =>
                        C.fill(ctx, P.ellipse(x, y, 2, 1.3), '#fffaf0', { hatch: false }));
                    eye(ctx, -23, -9);
                    C.cheek(ctx, -25, -1, 3);
                },
            },
            /* ライオン (既存流用) */
            {
                id: 'lion', name: 'ライオン', emoji: '🦁',
                density: 0.0018, friction: 0.98, frictionStatic: 1.4, restitution: 0.02,
                parts: [
                    { t: 'rect', x: 12, y: 8, w: 32, h: 18 },
                    { t: 'rect', x: 2, y: 21, w: 8, h: 10 },
                    { t: 'rect', x: 24, y: 21, w: 8, h: 10 },
                    { t: 'circle', x: -10, y: -6, r: 17 },
                    ...[150, 195, 240, 285, 330].map((deg) => ({
                        t: 'circle', r: 6,
                        x: Math.round((-10 + Math.cos(deg * Math.PI / 180) * 17) * 10) / 10,
                        y: Math.round((-6 + Math.sin(deg * Math.PI / 180) * 17) * 10) / 10,
                    })),
                ],
                draw(ctx, r) {
                    const col = '#f6c453', mane = '#e3892f';
                    C.stroke(ctx, P.curve(27, 4, 35, 2, 34, -6), INK, 2, { rand: r });
                    C.shape(ctx, P.circle(34, -8, 3.5), mane, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(24, 21, 8, 10, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(12, 8, 32, 18, 8), col, { rand: r });
                    C.shape(ctx, P.rrc(2, 21, 8, 10, 3), col, { rand: r });
                    const pts = [];
                    for (let i = 0; i < 18; i++) {
                        const a = (i / 18) * Math.PI * 2;
                        const rad = i % 2 ? 17.5 : 23;
                        pts.push([-10 + Math.cos(a) * rad, -6 + Math.sin(a) * rad]);
                    }
                    C.shape(ctx, P.smooth(pts), mane, { rand: r });
                    C.shape(ctx, P.circle(-19, -15, 4), col, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(-1, -15, 4), col, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(-10, -5, 11.5), col, { rand: r });
                    eye(ctx, -14, -8, 2);
                    eye(ctx, -6, -8, 2);
                    C.fill(ctx, P.poly([[-12.5, -4], [-7.5, -4], [-10, -1.5]]), '#7a4a26', { hatch: false });
                    smile(ctx, -12, 0, 2, r);
                    smile(ctx, -8, 0, 2, r);
                    C.cheek(ctx, -17, -2, 2.5);
                    C.cheek(ctx, -3, -2, 2.5);
                },
            },
            /* トラ */
            Object.assign({
                id: 'tiger', name: 'トラ', emoji: '🐯',
                parts: [
                    { t: 'rect', x: 6, y: 4, w: 44, h: 24 },
                    { t: 'rect', x: -8, y: 20, w: 10, h: 11 },
                    { t: 'rect', x: 20, y: 20, w: 10, h: 11 },
                    { t: 'circle', x: -18, y: -8, r: 14 },
                    { t: 'rect', x: 31, y: 4, w: 10, h: 18 },
                ],
                draw(ctx, r) {
                    const col = '#ff9f43', dark = '#3a2618';
                    C.stroke(ctx, P.curve(28, 2, 36, 0, 34, 11), col, 4, { rand: r });
                    C.shape(ctx, P.rrc(20, 20, 9, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 9, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(6, 4, 44, 24, 10), col, { rand: r });
                    [[0, -6], [8, -6], [16, -6]].forEach(([x, y]) =>
                        C.stroke(ctx, P.line([[x, y], [x, y + 10]]), dark, 2.4, { rand: r }));
                    C.shape(ctx, P.circle(-24, -19, 4.5), col, { rand: r });
                    C.shape(ctx, P.circle(-12, -19, 4.5), col, { rand: r });
                    C.shape(ctx, P.circle(-18, -8, 14), col, { rand: r });
                    C.stroke(ctx, P.line([[-21, -18], [-15, -18]]), dark, 2.2, { rand: r });
                    C.stroke(ctx, P.line([[-18, -20], [-18, -14]]), dark, 2.2, { rand: r });
                    C.fill(ctx, P.ellipse(-18, -4, 6, 4.5), '#fffaf0', { hatch: false });
                    eye(ctx, -22, -10, 2);
                    eye(ctx, -14, -10, 2);
                    C.cheek(ctx, -25, -5, 2.4);
                },
            }, BASE_PHYS),
            /* カバ */
            Object.assign({
                id: 'hippo', name: 'カバ', emoji: '🦛',
                parts: [
                    { t: 'rect', x: 6, y: 4, w: 46, h: 28 },
                    { t: 'rect', x: -8, y: 20, w: 12, h: 11 },
                    { t: 'rect', x: 20, y: 20, w: 12, h: 11 },
                    { t: 'rect', x: -22, y: 0, w: 22, h: 19 },
                    { t: 'circle', x: -15, y: -12, r: 11 },
                ],
                draw(ctx, r) {
                    const col = '#b39ddb', snout = '#d1c4e9';
                    C.shape(ctx, P.rrc(20, 20, 12, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-8, 20, 12, 11, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(6, 4, 46, 28, 13), col, { rand: r });
                    C.shape(ctx, P.circle(-20, -20, 3.5), col, { rand: r });
                    C.shape(ctx, P.circle(-10, -20, 3.5), col, { rand: r });
                    C.shape(ctx, P.circle(-15, -11, 11), col, { rand: r });
                    C.shape(ctx, P.rrc(-22, 0, 22, 19, 9), snout, { rand: r });
                    C.fill(ctx, P.circle(-27, -3, 1.8), '#5e4b7a', { hatch: false });
                    C.fill(ctx, P.circle(-21, -3, 1.8), '#5e4b7a', { hatch: false });
                    eye(ctx, -18, -12, 2);
                    eye(ctx, -10, -12, 2);
                    C.cheek(ctx, -23, 5, 2.8);
                },
            }, BASE_PHYS),
            /* ワニ */
            Object.assign({
                id: 'crocodile', name: 'ワニ', emoji: '🐊',
                parts: [
                    { t: 'rect', x: 0, y: 2, w: 50, h: 20 },
                    { t: 'rect', x: -27, y: 4, w: 18, h: 12 },
                    { t: 'rect', x: 27, y: 4, w: 16, h: 12 },
                    { t: 'circle', x: -12, y: -11, r: 6 },
                    { t: 'circle', x: -4, y: -11, r: 6 },
                    { t: 'rect', x: 0, y: 12, w: 60, h: 6 },
                ],
                draw(ctx, r) {
                    const col = '#6cc070', ridge = '#47944b';
                    C.shape(ctx, P.poly([[20, -2], [35, 4], [20, 12]]), col, { rand: r });
                    [[2, -8], [10, -8], [18, -8]].forEach(([x, y]) =>
                        C.shape(ctx, P.poly([[x - 3, y], [x, y - 5], [x + 3, y]]), ridge, { rand: r, lineWidth: 1.4 }));
                    C.shape(ctx, P.rrc(0, 2, 50, 20, 9), col, { rand: r });
                    C.shape(ctx, P.rrc(-25, 4, 20, 12, 5), col, { rand: r });
                    C.stroke(ctx, P.line([[-34, 6], [-18, 6]]), INK, 1.6, { rand: r });
                    [[-31, 6], [-27, 6], [-23, 6]].forEach(([tx, ty]) =>
                        C.fill(ctx, P.poly([[tx - 1.5, ty], [tx + 1.5, ty], [tx, ty + 2.5]]), '#fff', { hatch: false }));
                    C.shape(ctx, P.circle(-12, -10, 5), col, { rand: r });
                    C.shape(ctx, P.circle(-4, -10, 5), col, { rand: r });
                    eye(ctx, -12, -11, 2);
                    eye(ctx, -4, -11, 2);
                    C.cheek(ctx, -14, -1, 2.4);
                },
            }, BASE_PHYS),
            /* キリン (既存流用) */
            {
                id: 'giraffe', name: 'キリン', emoji: '🦒',
                density: 0.0016, friction: 0.98, frictionStatic: 1.4, restitution: 0.02,
                parts: [
                    { t: 'rect', x: 6, y: 10, w: 34, h: 18 },
                    { t: 'rect', x: -6, y: 26, w: 8, h: 16 },
                    { t: 'rect', x: 18, y: 26, w: 8, h: 16 },
                    { t: 'rect', x: -6, y: -14, w: 9, h: 36, d: 0.002 },
                    { t: 'rect', x: -11, y: -34, w: 20, h: 11, d: 0.0035 },
                ],
                draw(ctx, r) {
                    const col = '#f7c948', spot = '#d98a3a';
                    C.stroke(ctx, P.curve(22, 5, 28, 8, 27, 16), INK, 1.8, { rand: r });
                    C.fill(ctx, P.ellipse(27, 17, 2.5, 3.5), '#7a4a26', { hatch: false });
                    C.shape(ctx, P.rrc(18, 26, 6, 16, 3), col, { rand: r });
                    C.shape(ctx, P.rrc(-6, 26, 6, 16, 3), col, { rand: r });
                    C.fill(ctx, P.rrc(18, 32.5, 6, 3, 1), '#7a4a26', { hatch: false });
                    C.fill(ctx, P.rrc(-6, 32.5, 6, 3, 1), '#7a4a26', { hatch: false });
                    C.shape(ctx, P.rrc(6, 10, 34, 18, 8), col, { rand: r });
                    C.shape(ctx, P.rrc(-6, -13, 9, 38, 4.5), col, { rand: r });
                    C.stroke(ctx, P.line([[-1, -30], [-0.5, -20], [-1, -10], [-0.5, 0]]), '#b5652a', 2.4, { rand: r });
                    [[0, 8, 4, 3], [12, 13, 4, 3], [18, 6, 3, 2.5], [-6, -20, 2.5, 3], [-6, -6, 2.5, 3], [5, 15, 2.5, 2]].forEach(([x, y, a, b]) =>
                        C.fill(ctx, P.ellipse(x, y, a, b, 0.4), spot, { rand: r }));
                    C.stroke(ctx, P.line([[-7, -39], [-8, -45]]), INK, 2, { rand: r });
                    C.stroke(ctx, P.line([[-2, -39], [-1, -45]]), INK, 2, { rand: r });
                    C.fill(ctx, P.circle(-8, -45.5, 2), '#b5652a', { hatch: false });
                    C.fill(ctx, P.circle(-1, -45.5, 2), '#b5652a', { hatch: false });
                    C.shape(ctx, P.ellipse(1, -37, 4, 2, -0.4), col, { rand: r });
                    C.shape(ctx, P.rrc(-11, -34, 20, 11, 5.5), col, { rand: r });
                    C.fill(ctx, P.ellipse(-17, -32.5, 4.5, 4), '#fbe3a0', { rand: r });
                    C.fill(ctx, P.circle(-19, -33, 0.9), INK, { hatch: false });
                    eye(ctx, -9, -36, 1.9);
                    C.cheek(ctx, -10, -31, 2.5);
                },
            },
            /* オウム */
            Object.assign({
                id: 'parrot', name: 'オウム', emoji: '🦜',
                parts: [
                    { t: 'poly', pts: ellipsePts(2, 4, 16, 20, 12) },
                    { t: 'circle', x: -2, y: -19, r: 12 },
                    { t: 'rect', x: -17, y: -17, w: 12, h: 10 },
                    { t: 'rect', x: 20, y: 18, w: 14, h: 18 },
                    { t: 'rect', x: 2, y: 24, w: 42, h: 6 },
                ],
                draw(ctx, r) {
                    const red = '#ff595e', blue = '#3a86ff', yellow = '#ffca3a';
                    C.shape(ctx, P.poly([[10, 12], [27, 26], [16, 26], [6, 18]]), blue, { rand: r });
                    C.shape(ctx, P.rrc(2, 24, 42, 6, 3), '#8a6b52', { rand: r });
                    C.shape(ctx, P.ellipse(2, 4, 16, 20), red, { rand: r });
                    C.shape(ctx, P.ellipse(9, 4, 9, 14, 0.2), blue, { rand: r });
                    C.fill(ctx, P.ellipse(8, -1, 6, 5, 0.2), yellow, { rand: r });
                    C.shape(ctx, P.circle(-2, -19, 12), red, { rand: r });
                    C.fill(ctx, P.circle(-4, -19, 5), '#fffaf0', { hatch: false });
                    C.shape(ctx, P.smooth([[-12, -23], [-23, -18], [-21, -12], [-12, -14]]), '#f7c948', { rand: r });
                    eye(ctx, -5, -20, 2);
                    C.cheek(ctx, 1, -15, 2.2);
                },
            }, BASE_PHYS),
            /* ヘビ */
            Object.assign({
                id: 'snake', name: 'ヘビ', emoji: '🐍',
                parts: [
                    { t: 'rect', x: 0, y: 15, w: 58, h: 12 },
                    { t: 'rect', x: 2, y: 2, w: 44, h: 14 },
                    { t: 'circle', x: -12, y: -14, r: 11 },
                    { t: 'rect', x: 26, y: 10, w: 10, h: 8 },
                ],
                draw(ctx, r) {
                    const col = '#7ccb6a', belly = '#fff3b0';
                    C.shape(ctx, P.rrc(0, 15, 58, 12, 6), col, { rand: r });
                    C.shape(ctx, P.rrc(2, 2, 44, 14, 7), col, { rand: r });
                    C.fill(ctx, P.rrc(0, 16, 46, 5, 2.5), belly, { hatch: false });
                    C.fill(ctx, P.rrc(2, 3, 34, 5, 2.5), belly, { hatch: false });
                    C.shape(ctx, P.ellipse(-12, -14, 12, 10), col, { rand: r });
                    C.stroke(ctx, P.line([[-23, -12], [-28, -12], [-31, -14]]), '#ff595e', 1.6, { rand: r });
                    C.stroke(ctx, P.line([[-28, -12], [-31, -10]]), '#ff595e', 1.6, { rand: r });
                    eye(ctx, -16, -16, 2);
                    eye(ctx, -8, -16, 2);
                    C.cheek(ctx, -18, -11, 2.4);
                },
            }, BASE_PHYS),
            /* ハシビロコウ (既存流用) */
            {
                id: 'shoebill', name: 'ハシビロコウ', emoji: '🐦',
                density: 0.0016, friction: 0.98, frictionStatic: 1.4, restitution: 0.02,
                parts: [
                    { t: 'poly', pts: ellipsePts(6, -2, 13, 18, 12) },
                    { t: 'circle', x: 2, y: -24, r: 10 },
                    { t: 'poly', pts: [[-6, -30], [-30, -25], [-34, -19], [-6, -17]], d: 0.003 },
                    { t: 'rect', x: 2, y: 24, w: 4, h: 16 },
                    { t: 'rect', x: 10, y: 24, w: 4, h: 16 },
                    { t: 'rect', x: 6, y: 32, w: 22, h: 4, d: 0.002 },
                ],
                draw(ctx, r) {
                    const col = '#93a7b5';
                    const legc = '#626e78';
                    C.shape(ctx, P.rrc(2, 24, 4, 17, 2), legc, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(10, 24, 4, 17, 2), legc, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.rrc(6, 32, 23, 4, 2), legc, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.ellipse(6, -2, 13, 18), col, { rand: r });
                    C.shape(ctx, P.ellipse(11, 0, 8, 14, 0.15), '#7a8f9e', { rand: r });
                    C.shape(ctx, P.poly([[10, -32], [16, -36], [14, -28]]), col, { rand: r, lineWidth: 1.6 });
                    C.shape(ctx, P.circle(2, -24, 10), col, { rand: r });
                    C.shape(ctx, P.smooth([[-6, -31], [-20, -28], [-31, -26], [-35, -21], [-33, -18], [-20, -17], [-6, -16]]), '#e6d6a2', { rand: r });
                    C.stroke(ctx, P.curve(-7, -23, -20, -21, -32, -22), '#a8946a', 1.4, { rand: r });
                    C.fill(ctx, P.circle(-1, -26, 3), '#fff6d8', { hatch: false });
                    C.fill(ctx, P.circle(-1, -26, 1.4), '#3a2618', { hatch: false });
                    C.stroke(ctx, P.line([[-5, -30], [3, -29]]), INK, 1.8, { rand: r });
                },
            },
            /* 小：カメレオン */
            Object.assign({
                id: 'chameleon', name: 'カメレオン', emoji: '🦎',
                parts: [
                    { t: 'rect', x: 0, y: 0, w: 22, h: 14 },
                    { t: 'circle', x: -11, y: -3, r: 7 },
                    { t: 'rect', x: 14, y: 1, w: 10, h: 11 },
                    { t: 'rect', x: 0, y: 8, w: 28, h: 5 },
                ],
                draw(ctx, r) {
                    const col = '#8be066';
                    C.shape(ctx, P.circle(13, 2, 5.5), col, { rand: r });
                    C.stroke(ctx, P.circle(13, 2, 2.5), '#3c7c35', 1.3, { rand: r });
                    C.shape(ctx, P.rrc(-6, 8, 6, 4, 2), col, { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.rrc(6, 8, 6, 4, 2), col, { rand: r, lineWidth: 1.4 });
                    C.shape(ctx, P.ellipse(0, 0, 12, 8), col, { rand: r });
                    C.shape(ctx, P.circle(-11, -3, 7), col, { rand: r });
                    C.shape(ctx, P.circle(-12, -4, 3), '#fffaf0', { rand: r, lineWidth: 1.4 });
                    eye(ctx, -12, -4, 1.5);
                    C.cheek(ctx, -8, 1, 1.8);
                },
            }, BASE_PHYS),
            /* ゴリラ (大) */
            Object.assign({
                id: 'gorilla', name: 'ゴリラ', emoji: '🦍', big: true,
                parts: [
                    { t: 'rect', x: 4, y: 2, w: 58, h: 36 },
                    { t: 'rect', x: -22, y: 15, w: 20, h: 28 },
                    { t: 'rect', x: 24, y: 20, w: 20, h: 18 },
                    { t: 'rect', x: 1, y: 25, w: 66, h: 8 },
                    { t: 'circle', x: -27, y: -15, r: 16 },
                    { t: 'circle', x: -25, y: -27, r: 8 },
                    { t: 'circle', x: 32, y: 9, r: 11 },
                ],
                draw(ctx, r) {
                    const col = '#464a54', dark = '#2f333b', silver = '#b8c2cf', face = '#747985';
                    // 奥の前腕・後ろ足
                    C.shape(ctx, P.rrc(-16, 15, 16, 26, 7), dark, { rand: r });
                    C.shape(ctx, P.rrc(24, 19, 18, 18, 6), dark, { rand: r });
                    // がっしりした体 + シルバーバックの背中
                    C.shape(ctx, P.rrc(4, 2, 58, 36, 16), col, { rand: r });
                    C.fill(ctx, P.ellipse(10, -7, 21, 8, 0.12), silver, { rand: r });
                    // 手前の前腕（ナックルウォーク）・後ろ足
                    C.shape(ctx, P.rrc(-24, 15, 18, 27, 7), col, { rand: r });
                    C.shape(ctx, P.rrc(19, 20, 18, 17, 6), col, { rand: r });
                    C.fill(ctx, P.rrc(-24, 24, 16, 6, 3), face, { rand: r });
                    C.fill(ctx, P.rrc(19, 24, 16, 6, 3), face, { rand: r });
                    // 頭ととさか風の丸い頭頂・小さな耳
                    C.shape(ctx, P.circle(-25, -26, 8), col, { rand: r });
                    C.shape(ctx, P.circle(-27, -15, 16), col, { rand: r });
                    C.shape(ctx, P.circle(-13, -15, 4.5), face, { rand: r, lineWidth: 1.5 });
                    // 顔・鼻の穴・白目付きの目
                    C.fill(ctx, P.ellipse(-30, -11, 11, 10), face, { rand: r });
                    C.fill(ctx, P.circle(-35, -16, 3), '#fffaf0', { hatch: false });
                    C.fill(ctx, P.circle(-25, -16, 3), '#fffaf0', { hatch: false });
                    eye(ctx, -35, -16, 1.8);
                    eye(ctx, -25, -16, 1.8);
                    C.fill(ctx, P.circle(-33, -10, 1.4), '#1f2229', { hatch: false });
                    C.fill(ctx, P.circle(-28, -10, 1.4), '#1f2229', { hatch: false });
                    smile(ctx, -30, -5, 3.5, r);
                    C.cheek(ctx, -22, -9, 2.8);
                },
            }, BASE_PHYS),
        ],
    };

    const ANIMALS = Object.values(ROSTERS).flat();

    function byTheme(theme) {
        return ROSTERS[theme] || ROSTERS.forest;
    }

    /* ---------- 物理ボディ & スプライト生成 ---------- */
    const SPRITE_SCALE = 3;
    const SPRITE_PAD = 14;

    function partBounds(def) {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const add = (x, y) => {
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        };
        def.parts.forEach((p) => {
            if (p.t === 'circle') { add(p.x - p.r, p.y - p.r); add(p.x + p.r, p.y + p.r); }
            else if (p.t === 'rect') {
                const c = Math.cos(p.a || 0), s = Math.sin(p.a || 0);
                [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
                    const lx = sx * p.w / 2, ly = sy * p.h / 2;
                    add(p.x + lx * c - ly * s, p.y + lx * s + ly * c);
                });
            } else p.pts.forEach(([x, y]) => add(x, y));
        });
        return { minX, minY, maxX, maxY };
    }

    function buildSprite(def, index) {
        const b = def.bounds;
        const w = b.maxX - b.minX + SPRITE_PAD * 2;
        const h = b.maxY - b.minY + SPRITE_PAD * 2;
        const c = document.createElement('canvas');
        c.width = Math.ceil(w * SPRITE_SCALE);
        c.height = Math.ceil(h * SPRITE_SCALE);
        const g = c.getContext('2d');
        g.scale(SPRITE_SCALE, SPRITE_SCALE);
        g.translate(SPRITE_PAD - b.minX, SPRITE_PAD - b.minY);
        def.draw(g, C.rng(1000 + index * 77));
        return { canvas: c, ox: b.minX - SPRITE_PAD, oy: b.minY - SPRITE_PAD, w, h };
    }

    ANIMALS.forEach((def, i) => {
        def.index = i;
        def.bounds = partBounds(def);
        def.width = def.bounds.maxX - def.bounds.minX;
        def.height = def.bounds.maxY - def.bounds.minY;
    });

    let spritesReady = false;
    function ensureSprites() {
        if (spritesReady) return;
        ANIMALS.forEach((def, i) => { def.sprite = buildSprite(def, i); });
        spritesReady = true;
    }

    /** Matter.js 複合ボディを生成 (デザイン座標の原点 = (0,0)) */
    function createBody(def) {
        const { Bodies, Body, Vertices } = Matter;
        const parts = def.parts.map((p) => {
            const opt = { density: p.d || def.density };
            if (p.t === 'rect') return Bodies.rectangle(p.x, p.y, p.w, p.h, Object.assign(opt, { angle: p.a || 0 }));
            if (p.t === 'circle') return Bodies.circle(p.x, p.y, p.r, opt, 16);
            const verts = Vertices.clockwiseSort(p.pts.map(([x, y]) => ({ x, y })));
            const centre = Vertices.centre(verts);
            return Body.create(Object.assign(opt, { position: centre, vertices: verts }));
        });
        const body = Body.create({
            parts,
            friction: def.friction,
            frictionStatic: def.frictionStatic,
            restitution: def.restitution,
            frictionAir: 0.032,
            slop: 0.04,
            label: def.id,
        });
        // 転がり過ぎを防ぐため慣性モーメントを3.5倍にして踏ん張りやすくする
        Body.setInertia(body, body.inertia * 3.5);
        body.plugin = body.plugin || {};
        body.plugin.def = def;
        body.plugin.offset = { x: body.position.x, y: body.position.y };
        return body;
    }

    /** スプライトを描画 (ctx は既にデザイン座標系) */
    function drawSprite(ctx, def) {
        ensureSprites();
        const s = def.sprite;
        ctx.drawImage(s.canvas, s.ox, s.oy, s.w, s.h);
    }

    window.Animals = { list: ANIMALS, byTheme, createBody, drawSprite, ensureSprites };
})();
