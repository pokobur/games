/*
 * ブロックエクスプロージョン土台
 * 8×8盤面に3つのピースを置き、縦横の列をそろえて消すパズル。
 *
 * 前半 = 純粋なゲームロジック（Nodeでテスト可能）
 * 後半 = ブラウザUI（ドラッグ操作・描画・保存・音）
 * ロジックを変えたら tests/logic.test.js を必ず通すこと。
 */
(function () {
  'use strict';

  /* ================= ロジック ================= */

  var SIZE = 8;

  var COLORS = [
    '#ff5d5d', // 赤
    '#ff9f2e', // オレンジ
    '#ffd93d', // 黄
    '#5ecb5e', // 緑
    '#3ec6c6', // 青緑
    '#4d96ff', // 青
    '#9b5de5', // 紫
    '#f15bb5'  // ピンク
  ];

  // cells は [行, 列] の相対座標。左上原点に正規化済み。
  // weight は出現の重み（大きいほど出やすい）。難易度調整はここ。
  var SHAPES = [
    { id: 'single',     cells: [[0,0]], weight: 4 },
    { id: 'domino-h',   cells: [[0,0],[0,1]], weight: 7 },
    { id: 'domino-v',   cells: [[0,0],[1,0]], weight: 7 },
    { id: 'line3-h',    cells: [[0,0],[0,1],[0,2]], weight: 7 },
    { id: 'line3-v',    cells: [[0,0],[1,0],[2,0]], weight: 7 },
    { id: 'line4-h',    cells: [[0,0],[0,1],[0,2],[0,3]], weight: 4 },
    { id: 'line4-v',    cells: [[0,0],[1,0],[2,0],[3,0]], weight: 4 },
    { id: 'line5-h',    cells: [[0,0],[0,1],[0,2],[0,3],[0,4]], weight: 2 },
    { id: 'line5-v',    cells: [[0,0],[1,0],[2,0],[3,0],[4,0]], weight: 2 },
    { id: 'square2',    cells: [[0,0],[0,1],[1,0],[1,1]], weight: 8 },
    { id: 'square3',    cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], weight: 1 },
    { id: 'rect-2x3',   cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], weight: 2 },
    { id: 'rect-3x2',   cells: [[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]], weight: 2 },
    // L字（3マス）4方向
    { id: 'corner-a',   cells: [[0,0],[1,0],[1,1]], weight: 6 },
    { id: 'corner-b',   cells: [[0,1],[1,0],[1,1]], weight: 6 },
    { id: 'corner-c',   cells: [[0,0],[0,1],[1,0]], weight: 6 },
    { id: 'corner-d',   cells: [[0,0],[0,1],[1,1]], weight: 6 },
    // L字（4マス）4方向
    { id: 'l4-a',       cells: [[0,0],[1,0],[2,0],[2,1]], weight: 3 },
    { id: 'l4-b',       cells: [[0,1],[1,1],[2,0],[2,1]], weight: 3 },
    { id: 'l4-c',       cells: [[0,0],[0,1],[1,0],[2,0]], weight: 3 },
    { id: 'l4-d',       cells: [[0,0],[0,1],[1,1],[2,1]], weight: 3 },
    // 大きいL字（5マス、3×3）4方向
    { id: 'l5-a',       cells: [[0,0],[1,0],[2,0],[2,1],[2,2]], weight: 1 },
    { id: 'l5-b',       cells: [[0,2],[1,2],[2,0],[2,1],[2,2]], weight: 1 },
    { id: 'l5-c',       cells: [[0,0],[0,1],[0,2],[1,0],[2,0]], weight: 1 },
    { id: 'l5-d',       cells: [[0,0],[0,1],[0,2],[1,2],[2,2]], weight: 1 },
    // T字 4方向
    { id: 't-a',        cells: [[0,0],[0,1],[0,2],[1,1]], weight: 3 },
    { id: 't-b',        cells: [[0,1],[1,0],[1,1],[1,2]], weight: 3 },
    { id: 't-c',        cells: [[0,0],[1,0],[1,1],[2,0]], weight: 3 },
    { id: 't-d',        cells: [[0,1],[1,0],[1,1],[2,1]], weight: 3 },
    // S / Z
    { id: 's-h',        cells: [[0,1],[0,2],[1,0],[1,1]], weight: 2 },
    { id: 's-v',        cells: [[0,0],[1,0],[1,1],[2,1]], weight: 2 },
    { id: 'z-h',        cells: [[0,0],[0,1],[1,1],[1,2]], weight: 2 },
    { id: 'z-v',        cells: [[0,1],[1,0],[1,1],[2,0]], weight: 2 },
    { id: 'plus',       cells: [[0,1],[1,0],[1,1],[1,2],[2,1]], weight: 1 }
  ];

  function createEmptyBoard() {
    var board = [];
    for (var r = 0; r < SIZE; r++) {
      var row = [];
      for (var c = 0; c < SIZE; c++) row.push(null);
      board.push(row);
    }
    return board;
  }

  function shapeSize(cells) {
    var rows = 0, cols = 0;
    cells.forEach(function (cell) {
      if (cell[0] + 1 > rows) rows = cell[0] + 1;
      if (cell[1] + 1 > cols) cols = cell[1] + 1;
    });
    return { rows: rows, cols: cols };
  }

  function canPlace(board, cells, anchorRow, anchorCol) {
    for (var i = 0; i < cells.length; i++) {
      var r = anchorRow + cells[i][0];
      var c = anchorCol + cells[i][1];
      if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return false;
      if (board[r][c] !== null) return false;
    }
    return true;
  }

  function findFullLines(board) {
    var rows = [], cols = [], r, c, full;
    for (r = 0; r < SIZE; r++) {
      full = true;
      for (c = 0; c < SIZE; c++) if (board[r][c] === null) { full = false; break; }
      if (full) rows.push(r);
    }
    for (c = 0; c < SIZE; c++) {
      full = true;
      for (r = 0; r < SIZE; r++) if (board[r][c] === null) { full = false; break; }
      if (full) cols.push(c);
    }
    return { rows: rows, cols: cols };
  }

  // ピースを置いた結果を返す（元の盤面は変更しない）。
  // 戻り値: { board: 消去後の盤面, placedBoard: 消去前の盤面,
  //           clearedRows, clearedCols, clearedCells: [[r,c],...] }
  function applyPlacement(board, piece, anchorRow, anchorCol) {
    var placed = board.map(function (row) { return row.slice(); });
    piece.cells.forEach(function (cell) {
      placed[anchorRow + cell[0]][anchorCol + cell[1]] = piece.color;
    });

    var lines = findFullLines(placed);
    var clearedSet = {};
    var clearedCells = [];
    lines.rows.forEach(function (r) {
      for (var c = 0; c < SIZE; c++) {
        var key = r + ',' + c;
        if (!clearedSet[key]) { clearedSet[key] = true; clearedCells.push([r, c]); }
      }
    });
    lines.cols.forEach(function (c) {
      for (var r = 0; r < SIZE; r++) {
        var key = r + ',' + c;
        if (!clearedSet[key]) { clearedSet[key] = true; clearedCells.push([r, c]); }
      }
    });

    var after = placed.map(function (row) { return row.slice(); });
    clearedCells.forEach(function (cell) { after[cell[0]][cell[1]] = null; });

    return {
      board: after,
      placedBoard: placed,
      clearedRows: lines.rows,
      clearedCols: lines.cols,
      clearedCells: clearedCells
    };
  }

  function hasAnyPlacement(board, cells) {
    var size = shapeSize(cells);
    for (var r = 0; r <= SIZE - size.rows; r++) {
      for (var c = 0; c <= SIZE - size.cols; c++) {
        if (canPlace(board, cells, r, c)) return true;
      }
    }
    return false;
  }

  function anyPieceFits(board, tray) {
    return tray.some(function (piece) {
      return piece !== null && hasAnyPlacement(board, piece.cells);
    });
  }

  function isBoardEmpty(board) {
    return board.every(function (row) {
      return row.every(function (cell) { return cell === null; });
    });
  }

  // スコア: 置いたマス数×1 + 消去ボーナス。
  // 消去ボーナス = 10×(1+2+…+ライン数) × コンボ倍率（連続消去回数、上限5倍）
  // 全消し（盤面が空）になったら +100。
  function scoreForPlacement(cellCount, lineCount, streak, boardEmptyAfter) {
    var score = cellCount;
    if (lineCount > 0) {
      var triangular = (lineCount * (lineCount + 1)) / 2;
      var multiplier = Math.min(Math.max(streak, 1), 5);
      score += 10 * triangular * multiplier;
      if (boardEmptyAfter) score += 100;
    }
    return score;
  }

  // 盤面が埋まっているほど小さいピースが出やすく、大きいピースが出にくくなる。
  // fillRatio は盤面の埋まり具合（0〜1）。
  function effectiveWeight(shape, fillRatio) {
    var cells = shape.cells.length;
    if (cells <= 3) return shape.weight * (1 + fillRatio * 1.5);
    if (cells >= 6) return shape.weight * Math.max(0.15, 1 - fillRatio * 0.85);
    return shape.weight;
  }

  function pickShape(rng, fillRatio) {
    fillRatio = fillRatio || 0;
    var total = 0;
    SHAPES.forEach(function (s) { total += effectiveWeight(s, fillRatio); });
    var roll = rng() * total;
    for (var i = 0; i < SHAPES.length; i++) {
      roll -= effectiveWeight(SHAPES[i], fillRatio);
      if (roll < 0) return SHAPES[i];
    }
    return SHAPES[SHAPES.length - 1];
  }

  function createPiece(rng, fillRatio) {
    var shape = pickShape(rng, fillRatio);
    return {
      shapeId: shape.id,
      cells: shape.cells,
      color: COLORS[Math.floor(rng() * COLORS.length)]
    };
  }

  // トレイ3個を生成する。3個とも置けない組み合わせは引き直す（最大80回）。
  // 引き直しても駄目な場合はそのまま返し、ゲームオーバー判定に委ねる。
  function generateTray(board, rng) {
    rng = rng || Math.random;
    var filled = 0;
    board.forEach(function (row) {
      row.forEach(function (cell) { if (cell !== null) filled++; });
    });
    var fillRatio = filled / (SIZE * SIZE);
    var tray = null;
    for (var attempt = 0; attempt < 80; attempt++) {
      tray = [
        createPiece(rng, fillRatio),
        createPiece(rng, fillRatio),
        createPiece(rng, fillRatio)
      ];
      if (anyPieceFits(board, tray)) return tray;
    }
    return tray;
  }

  var Logic = {
    SIZE: SIZE,
    COLORS: COLORS,
    SHAPES: SHAPES,
    createEmptyBoard: createEmptyBoard,
    shapeSize: shapeSize,
    canPlace: canPlace,
    findFullLines: findFullLines,
    applyPlacement: applyPlacement,
    hasAnyPlacement: hasAnyPlacement,
    anyPieceFits: anyPieceFits,
    isBoardEmpty: isBoardEmpty,
    scoreForPlacement: scoreForPlacement,
    createPiece: createPiece,
    generateTray: generateTray
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Logic;
  }
  if (typeof document === 'undefined') return;

  /* ================= ブラウザUI ================= */

  var SAVE_KEY = 'block-puzzle-foundation-v1';
  var SETTINGS_KEY = 'block-explosion-settings-v1';
  var RANKING_KEY = 'block-explosion-ranking-v1';
  var VERSION = 'v0.2.1';

  // お知らせ（新しい順。追加したら id を増やすこと）
  var NOTICES = [
    {
      id: 3,
      date: '2026-12-20',
      title: 'ホームがめんに ついかできるよ',
      body: 'ブラウザの メニューから「ホームがめんに ついか」すると、アプリみたいに あそべるよ。\nいちど あそんだあとは、でんぱが なくても あそべるよ。'
    },
    {
      id: 2,
      date: '2026-12-20',
      title: 'ブロックエクスプロージョン たんじょう！',
      body: 'れつを そろえて ガッシャーン！！！ ばくはつと ながれぼしで すっきりできる ブロックパズルが できたよ。\nコンボを つないで、ランキング 1いを めざそう！'
    },
    {
      id: 1,
      date: '2026-12-20',
      title: 'ごいけん・ごようぼうを ぼしゅうちゅう',
      body: 'せっていがめんの「ごいけん・ごようぼう」から、かんそうや「こんな きのうが ほしい」を おくれるよ。\nぜんぶ よんで かいぜんに つかうね。'
    }
  ];

  var boardEl = document.getElementById('board');
  var trayEl = document.getElementById('tray');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var comboEl = document.getElementById('combo');
  var popupEl = document.getElementById('scorePopup');
  var gameOverEl = document.getElementById('gameOver');
  var finalScoreEl = document.getElementById('finalScore');
  var newRecordEl = document.getElementById('newRecord');
  var titleScreenEl = document.getElementById('titleScreen');
  var titleBestEl = document.getElementById('titleBest');
  var startBtn = document.getElementById('startBtn');
  var newGameBtn = document.getElementById('newGameBtn');

  var state = null;
  var busy = false; // 消去アニメーション中は操作を受け付けない
  var cellEls = [];

  var settings = {
    soundOn: true,
    vibrationOn: true,
    effects: 'flashy', // flashy / normal / calm
    playerName: '',
    noticesReadId: 0
  };
  try {
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (savedSettings) {
      Object.keys(settings).forEach(function (key) {
        if (savedSettings[key] !== undefined) settings[key] = savedSettings[key];
      });
    }
  } catch (e) { /* 読めなければ初期設定 */ }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
    catch (e) { /* 保存できなくても続行 */ }
  }

  function effectScale() {
    if (settings.effects === 'calm') return 0.22;
    if (settings.effects === 'normal') return 0.55;
    return 1;
  }

  function newGame(best) {
    var board = createEmptyBoard();
    return {
      board: board,
      tray: generateTray(board),
      score: 0,
      best: best || 0,
      bestAtStart: best || 0,
      streak: 0,
      gameOver: false
    };
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) { /* 保存できなくてもゲームは続行 */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.board) || data.board.length !== SIZE) return null;
      if (!Array.isArray(data.tray) || data.tray.length !== 3) return null;
      if (typeof data.score !== 'number') return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  /* ---------- 描画 ---------- */

  function buildBoard() {
    boardEl.innerHTML = '';
    cellEls = [];
    for (var r = 0; r < SIZE; r++) {
      var rowEls = [];
      for (var c = 0; c < SIZE; c++) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        boardEl.appendChild(cell);
        rowEls.push(cell);
      }
      cellEls.push(rowEls);
    }
  }

  function renderBoard() {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var el = cellEls[r][c];
        var color = state.board[r][c];
        el.className = 'cell' + (color ? ' filled' : '');
        if (color) el.style.setProperty('--c', color);
        else el.style.removeProperty('--c');
      }
    }
  }

  function pieceElement(piece, cellPx, gapPx) {
    var size = shapeSize(piece.cells);
    var el = document.createElement('div');
    el.className = 'piece';
    el.style.gridTemplateColumns = 'repeat(' + size.cols + ', ' + cellPx + 'px)';
    el.style.gap = gapPx + 'px';
    var on = {};
    piece.cells.forEach(function (cell) { on[cell[0] + ',' + cell[1]] = true; });
    for (var r = 0; r < size.rows; r++) {
      for (var c = 0; c < size.cols; c++) {
        var cellEl = document.createElement('div');
        cellEl.className = 'piece-cell' + (on[r + ',' + c] ? ' on' : '');
        cellEl.style.width = cellPx + 'px';
        cellEl.style.height = cellPx + 'px';
        if (on[r + ',' + c]) cellEl.style.setProperty('--c', piece.color);
        el.appendChild(cellEl);
      }
    }
    return el;
  }

  function renderTray() {
    trayEl.innerHTML = '';
    state.tray.forEach(function (piece, index) {
      var slot = document.createElement('div');
      slot.className = 'tray-slot';
      if (piece) {
        var size = shapeSize(piece.cells);
        var cellPx = Math.min(24, Math.floor(96 / Math.max(size.rows, size.cols)));
        var el = pieceElement(piece, cellPx, 3);
        if (!hasAnyPlacement(state.board, piece.cells)) el.classList.add('unfit');
        el.dataset.index = String(index);
        el.addEventListener('pointerdown', onPiecePointerDown);
        slot.appendChild(el);
      }
      trayEl.appendChild(slot);
    });
  }

  function renderScores() {
    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(state.best);
    comboEl.textContent = state.streak >= 2 ? state.streak + ' コンボ！' : '';
    titleBestEl.textContent = String(state.best);
  }

  function renderAll() {
    renderBoard();
    renderTray();
    renderScores();
  }

  function showPopup(text, big) {
    popupEl.textContent = text;
    popupEl.classList.toggle('big', !!big);
    popupEl.classList.remove('show');
    void popupEl.offsetWidth; // アニメーション再開のため
    popupEl.classList.add('show');
  }

  /* ---------- 音（最小限。仕上げで差し替え想定） ---------- */

  var audioCtx = null;
  function beep(freq, duration, delay) {
    if (!settings.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var start = audioCtx.currentTime + (delay || 0);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch (e) { /* 音が出なくても続行 */ }
  }

  function soundPlace() { beep(330, 0.09); }
  // ガッシャーン！という爆発音（ノイズ＋低いドンッ）
  function soundExplosion(power) {
    if (!settings.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      var duration = 0.44 + power * 0.09;

      var bufferSize = Math.floor(audioCtx.sampleRate * duration);
      var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.6);
      }
      var noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      var filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + duration);
      var noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.78, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter).connect(noiseGain).connect(audioCtx.destination);
      noise.start(now);

      var thump = audioCtx.createOscillator();
      var thumpGain = audioCtx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(130, now);
      thump.frequency.exponentialRampToValueAtTime(38, now + duration);
      thumpGain.gain.setValueAtTime(0.85, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      thump.connect(thumpGain).connect(audioCtx.destination);
      thump.start(now);
      thump.stop(now + duration);
    } catch (e) { /* 音が出なくても続行 */ }
  }

  function soundClear(lines, streak) {
    soundExplosion(Math.min(lines + Math.max((streak || 1) - 1, 0), 5));
    var base = 523 + Math.min((streak || 1) - 1, 4) * 65;
    for (var i = 0; i < Math.min(lines + 1, 5); i++) {
      beep(base + i * 131, 0.16, 0.05 + i * 0.06);
    }
  }

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function vibrate(pattern) {
    if (reducedMotion || !settings.vibrationOn || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) { /* 振動なしでも続行 */ }
  }

  function vibrateClear(lines, streak) {
    if (lines >= 3 || streak >= 3) vibrate([130, 40, 190, 40, 300]);
    else if (lines === 2 || streak === 2) vibrate([100, 40, 160, 40, 220]);
    else vibrate([80, 30, 140]);
  }

  // ガッシャーン！！！ 消えた列が爆発する演出
  // フラッシュ＋衝撃波＋破片の大噴出＋画面シェイク
  function explode(clearedCells, placedBoard, lines, streak) {
    if (reducedMotion) return;
    var wrap = boardEl.parentElement;
    var wrapRect = wrap.getBoundingClientRect();
    var power = Math.min(lines + Math.max((streak || 1) - 1, 0), 5);
    var fx = effectScale();

    // 爆発の中心（消えたマスの重心）
    var cx = 0, cy = 0;
    clearedCells.forEach(function (cell) {
      var rect = cellEls[cell[0]][cell[1]].getBoundingClientRect();
      cx += rect.left - wrapRect.left + rect.width / 2;
      cy += rect.top - wrapRect.top + rect.height / 2;
    });
    cx /= clearedCells.length;
    cy /= clearedCells.length;

    // フラッシュ
    var flash = document.createElement('div');
    flash.className = 'blast-flash';
    flash.style.setProperty('--fx', (cx / wrapRect.width * 100) + '%');
    flash.style.setProperty('--fy', (cy / wrapRect.height * 100) + '%');
    wrap.appendChild(flash);
    flash.animate([
      { opacity: 1 },
      { opacity: 0 }
    ], { duration: (460 + power * 80) * (0.5 + fx * 0.5), easing: 'ease-out' }).onfinish = function () {
      flash.remove();
    };

    // 衝撃波リング（2重）
    var ringCount = fx < 0.4 ? 1 : fx < 0.8 ? 2 : 3;
    for (var ring = 0; ring < ringCount; ring++) {
      (function (delay) {
        var wave = document.createElement('div');
        wave.className = 'shockwave';
        var startSize = 30;
        wave.style.width = startSize + 'px';
        wave.style.height = startSize + 'px';
        wave.style.left = cx + 'px';
        wave.style.top = cy + 'px';
        wrap.appendChild(wave);
        wave.animate([
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.95, borderWidth: '7px' },
          { transform: 'translate(-50%, -50%) scale(' + (12 + power * 3) + ')',
            opacity: 0, borderWidth: '1px' }
        ], { duration: 520 + power * 70, delay: delay, easing: 'cubic-bezier(0.17, 0.67, 0.35, 1)' }
        ).onfinish = function () { wave.remove(); };
      })(ring * 110);
    }

    // 画面シェイク
    wrap.classList.remove('shake', 'shake-big');
    void wrap.offsetWidth;
    if (fx >= 0.5) wrap.classList.add(power >= 2 && fx >= 0.8 ? 'shake-big' : 'shake');

    // 破片の大噴出
    var perCell = Math.max(3, Math.round(
      (clearedCells.length > 20 ? 10 : clearedCells.length > 12 ? 14 : 23) * fx));
    clearedCells.forEach(function (cell) {
      var color = placedBoard[cell[0]][cell[1]] || '#ffd93d';
      var rect = cellEls[cell[0]][cell[1]].getBoundingClientRect();
      var px = rect.left - wrapRect.left + rect.width / 2;
      var py = rect.top - wrapRect.top + rect.height / 2;
      for (var i = 0; i < perCell; i++) {
        var bigChunk = Math.random() < 0.26;
        var size = bigChunk ? 20 + Math.random() * 22 : 6 + Math.random() * 13;
        var particle = document.createElement('div');
        var shapeRoll = Math.random();
        particle.className = 'particle' +
          (shapeRoll < 0.4 ? ' shard' : shapeRoll < 0.65 ? ' ball' : '');
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = (px - size / 2) + 'px';
        particle.style.top = (py - size / 2) + 'px';
        particle.style.setProperty('--c',
          Math.random() < 0.16 ? '#ffffff' : color);
        wrap.appendChild(particle);

        var angle = Math.random() * Math.PI * 2;
        var distance = (115 + Math.random() * 275) * (0.85 + power * 0.16);
        var dx = Math.cos(angle) * distance;
        var dy = Math.sin(angle) * distance - 60;
        var spin = Math.round(Math.random() * 1080 - 540);
        var duration = 780 + Math.random() * 620;
        particle.animate([
          { transform: 'translate(0, 0) rotate(0deg) scale(1.25)', opacity: 1 },
          { transform: 'translate(' + (dx * 0.72).toFixed(1) + 'px, ' + (dy - 46).toFixed(1) +
              'px) rotate(' + Math.round(spin * 0.72) + 'deg) scale(1)', opacity: 1, offset: 0.5 },
          { transform: 'translate(' + dx.toFixed(1) + 'px, ' + (dy + 230).toFixed(1) +
              'px) rotate(' + spin + 'deg) scale(0.3)', opacity: 0 }
        ], { duration: duration, easing: 'cubic-bezier(0.12, 0.8, 0.3, 1)' }
        ).onfinish = (function (el) {
          return function () { el.remove(); };
        })(particle);
      }
    });
  }


  // コンボが続くと流れ星が流れる（連続回数が多いほどたくさん）
  function shootingStars(streak) {
    if (reducedMotion || streak < 2) return;
    var count = Math.min(4 + streak * 3, 24);
    if (settings.effects === 'calm') count = 3;
    else if (settings.effects === 'normal') count = Math.ceil(count / 2);
    for (var i = 0; i < count; i++) {
      (function () {
        var star = document.createElement('div');
        star.className = 'shooting-star';
        var length = 95 + Math.random() * 130;
        star.style.width = length + 'px';
        star.style.height = (3 + Math.random() * 4) + 'px';
        var startX = -length + Math.random() * window.innerWidth * 0.75;
        var startY = -40 + Math.random() * window.innerHeight * 0.42;
        star.style.left = startX + 'px';
        star.style.top = startY + 'px';
        document.body.appendChild(star);

        var travel = window.innerWidth * (0.55 + Math.random() * 0.5);
        var dx = travel;
        var dy = travel * 0.62;
        star.animate([
          { transform: 'translate(0, 0) rotate(32deg)', opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { opacity: 1, offset: 0.75 },
          { transform: 'translate(' + dx.toFixed(0) + 'px, ' + dy.toFixed(0) +
              'px) rotate(32deg)', opacity: 0 }
        ], {
          duration: 750 + Math.random() * 550,
          delay: Math.random() * 550,
          easing: 'cubic-bezier(0.25, 0.6, 0.45, 1)',
          fill: 'backwards'
        }).onfinish = function () { star.remove(); };
      })();
    }
    // きらきら音
    beep(1568, 0.16, 0.08);
    beep(2093, 0.16, 0.18);
    beep(2637, 0.22, 0.28);
    if (streak >= 3) beep(3136, 0.26, 0.4);
  }

  function soundGameOver() {
    beep(392, 0.2, 0);
    beep(330, 0.2, 0.18);
    beep(262, 0.34, 0.36);
  }

  /* ---------- ドラッグ操作 ---------- */

  var drag = null;

  function boardMetrics() {
    var rect = boardEl.getBoundingClientRect();
    var padding = 8;
    var gap = 4;
    var inner = rect.width - padding * 2;
    var cell = (inner - gap * (SIZE - 1)) / SIZE;
    return {
      left: rect.left + padding,
      top: rect.top + padding,
      cell: cell,
      pitch: cell + gap
    };
  }

  function clearPreview() {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        cellEls[r][c].classList.remove('preview-ok', 'preview-ng', 'will-clear');
      }
    }
  }

  function showPreview(piece, anchorRow, anchorCol) {
    clearPreview();
    var ok = canPlace(state.board, piece.cells, anchorRow, anchorCol);
    piece.cells.forEach(function (cell) {
      var r = anchorRow + cell[0];
      var c = anchorCol + cell[1];
      if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) return;
      var el = cellEls[r][c];
      if (ok) {
        el.classList.add('preview-ok'); // 置ける場所は青で統一
      } else if (state.board[r][c] === null) {
        el.classList.add('preview-ng');
      }
    });
    if (ok) {
      // 置いたら消える列を光らせる
      var result = applyPlacement(state.board, piece, anchorRow, anchorCol);
      result.clearedRows.forEach(function (r) {
        for (var c = 0; c < SIZE; c++) cellEls[r][c].classList.add('will-clear');
      });
      result.clearedCols.forEach(function (c) {
        for (var r = 0; r < SIZE; r++) cellEls[r][c].classList.add('will-clear');
      });
    }
    return ok;
  }

  function onPiecePointerDown(event) {
    if (busy || state.gameOver || drag) return;
    var index = Number(event.currentTarget.dataset.index);
    var piece = state.tray[index];
    if (!piece) return;
    event.preventDefault();

    var metrics = boardMetrics();
    var size = shapeSize(piece.cells);
    var clone = pieceElement(piece, metrics.cell, 4);
    clone.classList.add('drag-clone');
    document.body.appendChild(clone);
    event.currentTarget.classList.add('dragging-source');

    drag = {
      index: index,
      piece: piece,
      clone: clone,
      sourceEl: event.currentTarget,
      pointerId: event.pointerId,
      isTouch: event.pointerType === 'touch' || event.pointerType === 'pen',
      width: size.cols * metrics.pitch - 4,
      height: size.rows * metrics.pitch - 4,
      anchorRow: -99,
      anchorCol: -99,
      canDrop: false
    };
    moveDrag(event);
  }

  function moveDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    // 指で隠れないよう、タッチ時はピースを指より上に持ち上げる
    var lift = drag.isTouch ? drag.height + 56 : drag.height / 2;
    var left = event.clientX - drag.width / 2;
    var top = event.clientY - lift;
    drag.clone.style.left = left + 'px';
    drag.clone.style.top = top + 'px';

    var metrics = boardMetrics();
    drag.anchorCol = Math.round((left - metrics.left) / metrics.pitch);
    drag.anchorRow = Math.round((top - metrics.top) / metrics.pitch);
    drag.canDrop = showPreview(drag.piece, drag.anchorRow, drag.anchorCol);
  }

  function endDrag(event, cancelled) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    var finished = drag;
    drag = null;
    finished.clone.remove();
    finished.sourceEl.classList.remove('dragging-source');
    clearPreview();
    renderBoard(); // プレビューで上書きした --c を戻す

    if (!cancelled && finished.canDrop) {
      placePiece(finished.index, finished.anchorRow, finished.anchorCol);
    }
  }

  window.addEventListener('pointermove', moveDrag);
  window.addEventListener('pointerup', function (e) { endDrag(e, false); });
  window.addEventListener('pointercancel', function (e) { endDrag(e, true); });

  /* ---------- 配置と進行 ---------- */

  function placePiece(index, anchorRow, anchorCol) {
    var piece = state.tray[index];
    var result = applyPlacement(state.board, piece, anchorRow, anchorCol);
    var lineCount = result.clearedRows.length + result.clearedCols.length;

    state.tray[index] = null;
    if (lineCount > 0) state.streak += 1;
    else state.streak = 0;

    var gained = scoreForPlacement(
      piece.cells.length, lineCount, state.streak, isBoardEmpty(result.board)
    );
    state.score += gained;
    if (state.score > state.best) state.best = state.score;

    if (lineCount === 0) {
      state.board = result.board;
      soundPlace();
      afterMove();
      return;
    }

    // 消えるマスを見せてから消す
    busy = true;
    state.board = result.placedBoard;
    renderAll();
    result.clearedCells.forEach(function (cell) {
      cellEls[cell[0]][cell[1]].classList.add('clearing');
    });
    showPopup(state.streak >= 2
      ? '+' + gained + '　' + state.streak + 'コンボ！'
      : '+' + gained,
      lineCount >= 2 || state.streak >= 3);
    if (state.streak >= 2) {
      comboEl.classList.remove('pop');
      void comboEl.offsetWidth;
      comboEl.classList.add('pop');
    }
    soundClear(lineCount, state.streak);
    explode(result.clearedCells, result.placedBoard, lineCount, state.streak);
    shootingStars(state.streak);
    vibrateClear(lineCount, state.streak);

    setTimeout(function () {
      state.board = result.board;
      busy = false;
      afterMove();
    }, 300);
  }

  function afterMove() {
    if (state.tray.every(function (p) { return p === null; })) {
      state.tray = generateTray(state.board);
    }
    renderAll();
    save();

    if (!anyPieceFits(state.board, state.tray)) {
      state.gameOver = true;
      save();
      setTimeout(showGameOver, 450);
    }
  }

  function showGameOver() {
    finalScoreEl.textContent = String(state.score);
    newRecordEl.hidden = !(state.score > (state.bestAtStart || 0) && state.score > 0);
    document.getElementById('rankResult').hidden = true;
    var entry = document.getElementById('rankEntry');
    entry.hidden = !rankingQualifies(state.score);
    if (!entry.hidden) {
      document.getElementById('rankName').value = settings.playerName || '';
    }
    gameOverEl.hidden = false;
    soundGameOver();
    vibrate([90, 50, 140]);
  }

  function restart(confirmIfProgress) {
    if (confirmIfProgress && hasProgress() && !state.gameOver &&
        !window.confirm('いまの ゲームを やめて、あたらしく はじめる？\nスコアは きえるよ。')) {
      return;
    }
    if (drag) {
      drag.clone.remove();
      drag = null;
    }
    busy = false;
    state = newGame(state.best);
    gameOverEl.hidden = true;
    titleScreenEl.hidden = true;
    closeModal();
    clearPreview();
    renderAll();
    save();
  }

  document.getElementById('againBtn').addEventListener('click', function () { restart(false); });
  document.getElementById('toTitleBtn').addEventListener('click', function () {
    gameOverEl.hidden = true;
    showTitle();
  });

  /* ---------- 画面（タイトル・設定・ランキング・お知らせ・フォーム） ---------- */

  function $(id) { return document.getElementById(id); }

  function hasProgress() {
    return state.score > 0 || state.board.some(function (row) {
      return row.some(function (cell) { return cell !== null; });
    });
  }

  function showTitle() {
    titleBestEl.textContent = String(state.best);
    var progress = hasProgress() && !state.gameOver;
    startBtn.textContent = progress ? 'つづきから あそぶ' : 'スタート';
    newGameBtn.hidden = !progress;
    updateNoticeBadges();
    titleScreenEl.hidden = false;
  }

  function unreadNotices() {
    return NOTICES.some(function (n) { return n.id > settings.noticesReadId; });
  }

  function updateNoticeBadges() {
    var unread = unreadNotices();
    $('noticeBadge2').hidden = !unread;
  }

  var PANELS = {
    settings: ['panelSettings', '⚙️ せってい'],
    ranking: ['panelRanking', '🏆 ランキング'],
    notices: ['panelNotices', '📢 おしらせ'],
    howto: ['panelHowto', '📖 ルール']
  };

  function openPanel(name) {
    Object.keys(PANELS).forEach(function (key) {
      $(PANELS[key][0]).hidden = key !== name;
    });
    $('modalTitle').textContent = PANELS[name][1];
    if (name === 'settings') syncSettingsUI();
    if (name === 'ranking') renderRanking();
    if (name === 'notices') renderNotices();
    $('modalOverlay').hidden = false;
  }

  function closeModal() {
    $('modalOverlay').hidden = true;
  }

  function syncSettingsUI() {
    var sound = $('soundToggle');
    sound.textContent = settings.soundOn ? 'ON' : 'OFF';
    sound.classList.toggle('off', !settings.soundOn);
    var vib = $('vibrationToggle');
    vib.textContent = settings.vibrationOn ? 'ON' : 'OFF';
    vib.classList.toggle('off', !settings.vibrationOn);
    Array.prototype.forEach.call(
      $('effectsSegmented').querySelectorAll('button'), function (btn) {
        btn.classList.toggle('active', btn.dataset.effects === settings.effects);
      });
    $('versionLabel').textContent = VERSION;
    updateNoticeBadges();
  }

  /* ランキング（端末内・上位表示） */

  function loadRanking() {
    try {
      var list = JSON.parse(localStorage.getItem(RANKING_KEY) || '[]');
      if (!Array.isArray(list)) return [];
      // ランキングは日曜日の0時に全部削除される
      var cutoff = startOfWeek();
      var kept = list.filter(function (e) {
        return e && typeof e.score === 'number' && typeof e.date === 'number' &&
          e.date >= cutoff;
      }).sort(function (a, b) { return b.score - a.score; });
      if (kept.length !== list.length) {
        try { localStorage.setItem(RANKING_KEY, JSON.stringify(kept)); }
        catch (err) { /* 保存できなくても続行 */ }
      }
      return kept;
    } catch (e) {
      return [];
    }
  }

  function startOfWeek() {
    var now = new Date();
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    return start.getTime();
  }

  function rankingFor() {
    return loadRanking().slice(0, 10);
  }

  function rankingQualifies(score) {
    if (score <= 0) return false;
    var top = rankingFor();
    return top.length < 10 || score > top[top.length - 1].score;
  }

  function renderRanking() {
    var list = rankingFor();
    var ol = $('rankingList');
    ol.innerHTML = '';
    var medals = ['🥇', '🥈', '🥉'];
    list.forEach(function (entry, i) {
      var li = document.createElement('li');
      var d = new Date(entry.date);
      li.innerHTML =
        '<span class="rank"></span><span class="rname"></span>' +
        '<span class="rscore"></span><span class="rdate"></span>';
      li.querySelector('.rank').textContent = medals[i] || String(i + 1);
      li.querySelector('.rname').textContent = entry.name || 'ななし';
      li.querySelector('.rscore').textContent = String(entry.score);
      li.querySelector('.rdate').textContent =
        (d.getMonth() + 1) + '/' + d.getDate();
      ol.appendChild(li);
    });
    $('rankingEmpty').hidden = list.length > 0;
  }

  function registerRanking() {
    var name = $('rankName').value.trim().slice(0, 12) || 'ななし';
    var list = loadRanking();
    var entry = { name: name, score: state.score, date: Date.now() };
    list.push(entry);
    list.sort(function (a, b) { return b.score - a.score; });
    list = list.slice(0, 50);
    try { localStorage.setItem(RANKING_KEY, JSON.stringify(list)); }
    catch (e) { /* 保存できなくても続行 */ }
    settings.playerName = name;
    saveSettings();
    var rank = list.indexOf(entry) + 1;
    $('rankEntry').hidden = true;
    var result = $('rankResult');
    result.textContent = rank > 0 && rank <= 10
      ? '🏆 ランキング ' + rank + 'いに とうろくしたよ！'
      : 'ランキングに とうろくしたよ！';
    result.hidden = false;
  }

  /* お知らせ */

  function renderNotices() {
    var wrap = $('noticesList');
    wrap.innerHTML = '';
    NOTICES.forEach(function (notice) {
      var item = document.createElement('div');
      item.className = 'notice-item';
      item.innerHTML =
        '<div class="notice-date"></div>' +
        '<p class="notice-title"></p><p class="notice-body"></p>';
      item.querySelector('.notice-date').textContent = notice.date;
      item.querySelector('.notice-title').textContent = notice.title;
      item.querySelector('.notice-body').textContent = notice.body;
      wrap.appendChild(item);
    });
    var maxId = NOTICES.reduce(function (m, n) { return Math.max(m, n.id); }, 0);
    if (settings.noticesReadId < maxId) {
      settings.noticesReadId = maxId;
      saveSettings();
    }
    updateNoticeBadges();
  }

  /* ご意見・ご要望フォーム（動物タワーと同じ FormSubmit） */

  function submitFeedback() {
    var message = $('feedbackMessage').value.trim();
    var status = $('feedbackStatus');
    if (!message) {
      status.textContent = 'ないようを かいてね';
      status.className = 'feedback-status ng';
      return;
    }
    var btn = $('feedbackSubmitBtn');
    btn.disabled = true;
    status.textContent = 'おくっているよ…';
    status.className = 'feedback-status';
    fetch('https://formsubmit.co/ajax/find_info@plyo.blog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: '【ブロックエクスプロージョン】' + $('feedbackType').value,
        _template: 'table',
        '種類': $('feedbackType').value,
        'なまえ': $('feedbackName').value.trim() || '（かかれていない）',
        '内容': message,
        'ゲーム': 'ブロックエクスプロージョン ' + VERSION,
        'ベストスコア': String(state.best)
      })
    }).then(function (res) {
      if (!res.ok) throw new Error('send failed');
      status.textContent = 'ありがとう！おくれたよ🎉';
      status.className = 'feedback-status ok';
      $('feedbackMessage').value = '';
    }).catch(function () {
      status.textContent = 'おくれなかったよ。つうしんを たしかめて、もういちど ためしてね';
      status.className = 'feedback-status ng';
    }).finally(function () {
      btn.disabled = false;
    });
  }

  function initScreens() {
    startBtn.addEventListener('click', function () {
      if (hasProgress() && !state.gameOver) {
        titleScreenEl.hidden = true;
      } else {
        restart(false);
      }
    });
    newGameBtn.addEventListener('click', function () { restart(true); });

    $('rankingBtn').addEventListener('click', function () { openPanel('ranking'); });
    $('settingsBtn').addEventListener('click', function () { openPanel('settings'); });
    $('titleRankingBtn').addEventListener('click', function () { openPanel('ranking'); });
    $('titleRulesBtn').addEventListener('click', function () { openPanel('howto'); });
    $('titleSettingsBtn').addEventListener('click', function () { openPanel('settings'); });

    $('modalCloseBtn').addEventListener('click', closeModal);
    $('modalOverlay').addEventListener('click', function (event) {
      if (event.target === this) closeModal();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });

    $('soundToggle').addEventListener('click', function () {
      settings.soundOn = !settings.soundOn;
      saveSettings();
      syncSettingsUI();
      if (settings.soundOn) beep(660, 0.1);
    });
    $('vibrationToggle').addEventListener('click', function () {
      settings.vibrationOn = !settings.vibrationOn;
      saveSettings();
      syncSettingsUI();
      if (settings.vibrationOn) vibrate(60);
    });
    $('effectsSegmented').addEventListener('click', function (event) {
      var value = event.target.dataset && event.target.dataset.effects;
      if (!value) return;
      settings.effects = value;
      saveSettings();
      syncSettingsUI();
    });

    $('noticesBtn').addEventListener('click', function () { openPanel('notices'); });
    $('restartBtn').addEventListener('click', function () { restart(true); });
    $('homeBtn').addEventListener('click', function () {
      closeModal();
      gameOverEl.hidden = true;
      showTitle();
    });
    $('resetDataBtn').addEventListener('click', function () {
      if (!window.confirm('スコア・ランキング・せっていを ぜんぶ けすよ。ほんとうに いい？')) return;
      [SAVE_KEY, SETTINGS_KEY, RANKING_KEY].forEach(function (key) {
        try { localStorage.removeItem(key); } catch (e) { /* 無視 */ }
      });
      window.location.reload();
    });

    $('rankSubmitBtn').addEventListener('click', registerRanking);
    $('feedbackSubmitBtn').addEventListener('click', submitFeedback);

    updateNoticeBadges();
  }

  /* ---------- 起動 ---------- */

  buildBoard();
  var saved = load();
  if (saved && !saved.gameOver) {
    state = saved;
  } else if (saved) {
    state = newGame(saved.best);
  } else {
    state = newGame(0);
  }
  if (saved && saved.soundOn === false &&
      !localStorage.getItem(SETTINGS_KEY)) {
    settings.soundOn = false;
    saveSettings();
  }
  renderAll();
  save();
  initScreens();
  showTitle();
})();
