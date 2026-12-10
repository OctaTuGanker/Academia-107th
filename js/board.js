(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'rematch_107th_boards_v1';

  const PITCH = {
    W: 1000,
    H: 620,
    LEFT: 70,
    RIGHT: 930,
    TOP: 50,
    BOTTOM: 570,
    GOAL_TOP: 240,
    GOAL_BOTTOM: 380,
    GOAL_DEPTH: 36
  };

  const ALL_AVATAR_CHOICES = [
    { id: 'octa', name: 'Octa' },
    { id: 'cacatua', name: 'Cacatua' },
    { id: 'franchuta', name: 'Franchuta' },
    { id: 'zoto', name: 'Zoto' },
    { id: 'lux', name: 'Lux' },
    { id: 'neo', name: 'Neo' },
    { id: 'nova', name: 'Nova' },
    { id: 'nxzf', name: 'Nxzf' },
    { id: 'bluelock', name: 'BL_Isagi' },
    { id: 'maquina', name: 'Maquina' },
    { id: 'verdura', name: 'Verdura' },
    { id: 'elnene', name: 'ElNene' },
    { id: 'nanzissmo', name: 'Nanzissmo' },
    { id: 'bad', name: 'BAD_Bot' }
  ];

  const FORMATIONS = {
    '2-1-2': {
      allies: [
        [112, 310],
        [305, 195],
        [305, 425],
        [515, 310],
        [720, 215]
      ],
      enemies: [
        [892, 310],
        [700, 395],
        [660, 175],
        [545, 420],
        [445, 225]
      ],
      ball: [330, 198]
    },
    '1-3-1': {
      allies: [
        [112, 310],
        [295, 310],
        [490, 145],
        [490, 475],
        [715, 310]
      ],
      enemies: [
        [892, 310],
        [745, 250],
        [745, 370],
        [565, 215],
        [565, 405]
      ],
      ball: [316, 310]
    },
    '2-2-1': {
      allies: [
        [112, 310],
        [285, 205],
        [285, 415],
        [515, 190],
        [515, 430]
      ],
      enemies: [
        [892, 310],
        [725, 220],
        [725, 400],
        [585, 310],
        [410, 310]
      ],
      ball: [308, 210]
    },
    kickoff: {
      allies: [
        [112, 310],
        [355, 310],
        [500, 310],
        [555, 120],
        [555, 500]
      ],
      enemies: [
        [892, 310],
        [710, 215],
        [710, 405],
        [565, 275],
        [565, 345]
      ],
      ball: [374, 310]
    }
  };

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultRoster() {
    return [
      { id: 'a1', name: 'Octa', avatar: 'octa', team: 'ally', isGK: true },
      { id: 'a2', name: 'Zoto', avatar: 'zoto', team: 'ally', isGK: false },
      { id: 'a3', name: 'Cacatua', avatar: 'cacatua', team: 'ally', isGK: false },
      { id: 'a4', name: 'Franchuta', avatar: 'franchuta', team: 'ally', isGK: false },
      { id: 'a5', name: 'Neo', avatar: 'neo', team: 'ally', isGK: false },
      { id: 'e1', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', isGK: true },
      { id: 'e2', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', isGK: false },
      { id: 'e3', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', isGK: false },
      { id: 'e4', name: 'Maquina', avatar: 'maquina', team: 'enemy', isGK: false },
      { id: 'e5', name: 'Verdura', avatar: 'verdura', team: 'enemy', isGK: false }
    ];
  }

  function makeSlideFromFormation(formKey, note) {
    const f = FORMATIONS[formKey] || FORMATIONS['1-3-1'];
    const positions = {};
    for (let i = 0; i < 5; i++) {
      positions['a' + (i + 1)] = { x: f.allies[i][0], y: f.allies[i][1] };
      positions['e' + (i + 1)] = { x: f.enemies[i][0], y: f.enemies[i][1] };
    }
    return {
      note: note || 'Escena 1',
      positions,
      ball: { x: f.ball[0], y: f.ball[1] },
      drawings: []
    };
  }

  class TacticalBoard {
    constructor(opts) {
      this.onBackHome = opts.onBackHome;
      this.onSavedCountChange = opts.onSavedCountChange;

      this.dom = {
        playName: document.getElementById('board-play-name'),
        saveStatus: document.getElementById('board-save-status'),
        btnHome: document.getElementById('btn-board-home'),
        btnSave: document.getElementById('btn-board-save'),
        btnSavedList: document.getElementById('btn-board-saved-list'),
        savedCount: document.getElementById('board-saved-count'),
        btnShare: document.getElementById('btn-board-share'),

        toolBtns: document.querySelectorAll('[data-board-tool]'),
        btnUndo: document.getElementById('btn-board-undo'),
        btnClearDraw: document.getElementById('btn-board-clear-draw'),
        formationSelect: document.getElementById('board-formation-select'),

        stage: document.getElementById('board-pitch-stage'),
        banner: document.getElementById('board-banner'),
        svg: document.getElementById('board-svg'),
        defs: document.getElementById('board-defs'),
        layerTurf: document.getElementById('board-layer-turf'),
        layerDraw: document.getElementById('board-layer-draw'),
        layerEntities: document.getElementById('board-layer-entities'),
        layerPreview: document.getElementById('board-layer-preview'),
        caption: document.getElementById('board-slide-caption'),

        btnPrev: document.getElementById('btn-slide-prev'),
        btnPlay: document.getElementById('btn-board-play'),
        btnNext: document.getElementById('btn-slide-next'),
        btnSpeed: document.getElementById('btn-board-speed'),
        slideNote: document.getElementById('board-slide-note'),
        btnSlideAdd: document.getElementById('btn-slide-add'),
        btnSlideBranch: document.getElementById('btn-slide-branch'),
        btnSlideDelete: document.getElementById('btn-slide-delete'),
        slidesStrip: document.getElementById('board-slides-strip'),

        modalSaved: document.getElementById('modal-board-saved'),
        savedListEl: document.getElementById('board-saved-list'),
        btnNewBlank: document.getElementById('btn-board-new-blank'),

        modalPlayer: document.getElementById('modal-board-player'),
        playerNameInput: document.getElementById('board-player-name-input'),
        playerGkCheck: document.getElementById('board-player-gk-check'),
        avatarPicker: document.getElementById('board-avatar-picker'),
        btnPlayerApply: document.getElementById('btn-board-player-apply'),

        modalShare: document.getElementById('modal-board-share'),
        shareCodeArea: document.getElementById('board-share-code'),
        btnCopyCode: document.getElementById('btn-board-copy-code'),
        btnImportCode: document.getElementById('btn-board-import-code'),
        shareMsg: document.getElementById('board-share-msg')
      };

      this.tool = 'move';
      this.speeds = [1, 1.5, 0.7];
      this.speedIdx = 0;

      // Active playbook state (never auto-saved unless user clicks Guardar)
      this.playId = null;
      this.playName = 'Jugada 107th';
      this.roster = defaultRoster();
      this.slides = [makeSlideFromFormation('1-3-1', 'Escena 1 · Inicio')];
      this.activeSlideIdx = 0;
      this.dirty = true;

      // Render/Interaction state
      this.entityNodes = {};
      this.ballNode = null;
      this.ballShadow = null;
      this.dragTarget = null; // { kind: 'player'|'ball', id }
      this.drawStart = null;
      this.activePointerId = null;
      this.lastTapInfo = { id: null, time: 0 };

      // Playback / transition animation state
      this.isPlaying = false;
      this.rafId = null;
      this.editingPlayerId = null;
      this.editingAvatarDraft = null;

      this.buildDefs();
      this.renderTurf();
      this.bindUI();
      this.bindPitchEvents();
      this.refreshSavedBadge();
      this.renderAll();
    }

    /* ==================== PITCH GRAPHICS ==================== */
    buildDefs() {
      this.dom.defs.innerHTML = `
        <radialGradient id="b-turf-vig" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#4ade80" stop-opacity="0.18"/>
          <stop offset="70%" stop-color="#052e16" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#020617" stop-opacity="0.55"/>
        </radialGradient>
        <filter id="b-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <marker id="b-arrow-pass" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#fbbf24"/>
        </marker>
        <marker id="b-arrow-run" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#38bdf8"/>
        </marker>
        <marker id="b-arrow-threat" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#f43f5e"/>
        </marker>
        <pattern id="b-goal-net" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(226,232,240,0.22)" stroke-width="1"/>
        </pattern>
        <clipPath id="b-pitch-clip">
          <rect x="${PITCH.LEFT}" y="${PITCH.TOP}" width="${PITCH.RIGHT - PITCH.LEFT}" height="${PITCH.BOTTOM - PITCH.TOP}" rx="20"/>
        </clipPath>
        <clipPath id="b-avatar-clip">
          <circle cx="0" cy="0" r="20"/>
        </clipPath>
      `;
    }

    renderTurf() {
      const L = PITCH.LEFT;
      const R = PITCH.RIGHT;
      const T = PITCH.TOP;
      const B = PITCH.BOTTOM;
      const W = R - L;
      const H = B - T;
      const midX = (L + R) / 2;
      const midY = (T + B) / 2;

      let stripes = '';
      const sw = W / 12;
      for (let i = 0; i < 12; i++) {
        stripes += `<rect x="${L + i * sw}" y="${T}" width="${sw + 0.5}" height="${H}" fill="${i % 2 === 0 ? '#146b3a' : '#187c44'}"/>`;
      }
      const topWall = `M ${L} ${PITCH.GOAL_TOP} L ${L} ${T + 20} Q ${L} ${T} ${L + 20} ${T} L ${R - 20} ${T} Q ${R} ${T} ${R} ${T + 20} L ${R} ${PITCH.GOAL_TOP}`;
      const botWall = `M ${L} ${PITCH.GOAL_BOTTOM} L ${L} ${B - 20} Q ${L} ${B} ${L + 20} ${B} L ${R - 20} ${B} Q ${R} ${B} ${R} ${B - 20} L ${R} ${PITCH.GOAL_BOTTOM}`;

      this.dom.layerTurf.innerHTML = `
        <rect x="0" y="0" width="${PITCH.W}" height="${PITCH.H}" fill="#08111f"/>
        <rect x="${L - 10}" y="${T - 10}" width="${W + 20}" height="${H + 20}" rx="26" fill="#0d1d34" stroke="rgba(56,189,248,0.18)" stroke-width="2"/>
        <g clip-path="url(#b-pitch-clip)">
          ${stripes}
          <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#b-turf-vig)" opacity="0.25"/>
        </g>
        <text x="${midX}" y="${midY + 9}" text-anchor="middle" fill="rgba(255,255,255,0.08)" font-family="Chakra Petch, sans-serif" font-size="38" font-weight="700" letter-spacing="4">107th</text>
        <g stroke="rgba(255,255,255,0.58)" stroke-width="2.2" fill="none">
          <line x1="${midX}" y1="${T}" x2="${midX}" y2="${B}"/>
          <circle cx="${midX}" cy="${midY}" r="72"/>
          <circle cx="${midX}" cy="${midY}" r="4" fill="rgba(255,255,255,0.75)"/>
          <rect x="${L}" y="145" width="155" height="330"/>
          <rect x="${L}" y="220" width="58" height="180"/>
          <path d="M 225 245 A 68 68 0 0 1 225 375"/>
          <circle cx="176" cy="${midY}" r="3.2" fill="rgba(255,255,255,0.7)"/>
          <rect x="${R - 155}" y="145" width="155" height="330"/>
          <rect x="${R - 58}" y="220" width="58" height="180"/>
          <path d="M 775 245 A 68 68 0 0 0 775 375"/>
          <circle cx="824" cy="${midY}" r="3.2" fill="rgba(255,255,255,0.7)"/>
        </g>
        <g>
          <rect x="${L - PITCH.GOAL_DEPTH}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="rgba(14,165,233,0.16)" stroke="#38bdf8" stroke-width="2.5" rx="4"/>
          <rect x="${L - PITCH.GOAL_DEPTH}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="url(#b-goal-net)"/>
        </g>
        <g>
          <rect x="${R}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="rgba(244,63,94,0.16)" stroke="#fb7185" stroke-width="2.5" rx="4"/>
          <rect x="${R}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="url(#b-goal-net)"/>
        </g>
        <path d="${topWall}" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" filter="url(#b-glow)" opacity="0.9"/>
        <path d="${botWall}" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" filter="url(#b-glow)" opacity="0.9"/>
        <path d="${topWall}" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/>
        <path d="${botWall}" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="${L}" cy="${PITCH.GOAL_TOP}" r="4.5" fill="#fff"/>
        <circle cx="${L}" cy="${PITCH.GOAL_BOTTOM}" r="4.5" fill="#fff"/>
        <circle cx="${R}" cy="${PITCH.GOAL_TOP}" r="4.5" fill="#fff"/>
        <circle cx="${R}" cy="${PITCH.GOAL_BOTTOM}" r="4.5" fill="#fff"/>
        <text x="${midX}" y="34" text-anchor="middle" fill="rgba(125,211,252,0.55)" font-family="Chakra Petch, sans-serif" font-size="11" letter-spacing="3">PIZARRA TÁCTICA 107th · PAREDES ACTIVAS</text>
      `;
    }

    currentSlide() {
      return this.slides[this.activeSlideIdx] || this.slides[0];
    }

    markDirty() {
      this.dirty = true;
      this.updateSaveStatusUI();
    }

    updateSaveStatusUI() {
      if (this.dirty) {
        this.dom.saveStatus.textContent = 'Sin guardar en caché';
        this.dom.saveStatus.className = 'save-status save-status--unsaved';
      } else {
        this.dom.saveStatus.textContent = '✓ Guardada en caché';
        this.dom.saveStatus.className = 'save-status save-status--saved';
      }
    }

    renderAll() {
      this.dom.playName.value = this.playName;
      this.updateSaveStatusUI();
      this.renderEntities(this.currentSlide());
      this.renderDrawings(this.currentSlide().drawings || []);
      this.renderSlidesStrip();
      this.dom.slideNote.value = this.currentSlide().note || '';
      this.dom.btnSlideDelete.disabled = this.slides.length <= 1;
    }

    renderEntities(slide) {
      this.dom.layerEntities.innerHTML = '';
      this.entityNodes = {};

      this.roster.forEach((p) => {
        const pos = slide.positions[p.id] || { x: 500, y: 310 };
        const g = el('g', {
          class: 'board-token',
          'data-entity-kind': 'player',
          'data-entity-id': p.id,
          transform: `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
          style: 'cursor: grab;'
        }, this.dom.layerEntities);

        const ringColor = p.team === 'ally' ? '#38bdf8' : '#f43f5e';
        const pillBg = p.team === 'ally' ? 'rgba(7, 25, 48, 0.88)' : 'rgba(68, 10, 26, 0.88)';
        const pillBorder = p.team === 'ally' ? 'rgba(56,189,248,0.6)' : 'rgba(244,63,94,0.6)';
        const gkBadge = p.isGK
          ? `<g transform="translate(17, -15)">
               <circle cx="0" cy="0" r="8.5" fill="#0f172a" stroke="${ringColor}" stroke-width="1.4"/>
               <text x="0" y="3.5" text-anchor="middle" font-size="9.5">🧤</text>
             </g>`
          : '';
        const nameW = Math.max(46, p.name.length * 6.3 + 12);

        g.innerHTML = `
          <ellipse cx="0" cy="19" rx="18" ry="6.5" fill="rgba(0,0,0,0.42)"/>
          <g clip-path="url(#b-avatar-clip)">
            ${window.RematchAvatars.getAvatarArt(p.avatar)}
          </g>
          <circle cx="0" cy="0" r="20.5" fill="none" stroke="${ringColor}" stroke-width="2.8"/>
          ${gkBadge}
          <g transform="translate(0, 31)">
            <rect x="${-nameW / 2}" y="-9" width="${nameW}" height="16" rx="6" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1"/>
            <text x="0" y="2.5" text-anchor="middle" fill="#f8fafc" font-family="Inter, sans-serif" font-size="10.2" font-weight="700">${p.name}</text>
          </g>
        `;
        this.entityNodes[p.id] = g;
      });

      const b = slide.ball || { x: 500, y: 310 };
      const ballRoot = el('g', {}, this.dom.layerEntities);
      this.ballShadow = el('ellipse', {
        cx: b.x, cy: b.y + 8, rx: 10, ry: 4.5, fill: 'rgba(0,0,0,0.48)'
      }, ballRoot);
      this.ballNode = el('g', {
        'data-entity-kind': 'ball',
        transform: `translate(${b.x.toFixed(1)}, ${b.y.toFixed(1)})`,
        style: 'cursor: grab;'
      }, ballRoot);
      this.ballNode.innerHTML = `
        <circle cx="0" cy="0" r="14" fill="transparent"/>
        <circle cx="0" cy="0" r="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
        <polygon points="0,-5.5 5,-1.5 3,4.5 -3,4.5 -5,-1.5" fill="#0f172a"/>
        <path d="M 0,-10.5 L 0,-5.5 M 9.5,-3 L 5,-1.5 M -9.5,-3 L -5,-1.5 M 6,8.5 L 3,4.5 M -6,8.5 L -3,4.5" stroke="#0f172a" stroke-width="1.2"/>
      `;
    }

    syncPositionsDOM(positions, ball) {
      Object.keys(this.entityNodes).forEach((id) => {
        const pos = positions[id];
        if (pos && this.entityNodes[id]) {
          this.entityNodes[id].setAttribute('transform', `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`);
        }
      });
      if (ball && this.ballNode && this.ballShadow) {
        this.ballNode.setAttribute('transform', `translate(${ball.x.toFixed(1)}, ${ball.y.toFixed(1)})`);
        this.ballShadow.setAttribute('cx', ball.x.toFixed(1));
        this.ballShadow.setAttribute('cy', (ball.y + 8).toFixed(1));
      }
    }

    renderDrawShape(d, targetLayer) {
      if (d.type === 'zone') {
        el('circle', {
          cx: d.x1.toFixed(1),
          cy: d.y1.toFixed(1),
          r: Math.max(16, d.r || 42).toFixed(1),
          fill: 'rgba(251, 191, 36, 0.16)',
          stroke: '#fbbf24',
          'stroke-width': 2.5,
          'stroke-dasharray': '7 5'
        }, targetLayer);
        return;
      }

      const cfg =
        d.type === 'pass'
          ? { stroke: '#fbbf24', dash: '', marker: 'url(#b-arrow-pass)', width: 4 }
          : d.type === 'run'
            ? { stroke: '#38bdf8', dash: '9 6', marker: 'url(#b-arrow-run)', width: 3.6 }
            : { stroke: '#f43f5e', dash: '6 4', marker: 'url(#b-arrow-threat)', width: 3.8 };

      const attrs = {
        x1: d.x1.toFixed(1),
        y1: d.y1.toFixed(1),
        x2: d.x2.toFixed(1),
        y2: d.y2.toFixed(1),
        stroke: cfg.stroke,
        'stroke-width': cfg.width,
        'stroke-linecap': 'round',
        'marker-end': cfg.marker,
        filter: 'url(#b-glow)'
      };
      if (cfg.dash) attrs['stroke-dasharray'] = cfg.dash;
      el('line', attrs, targetLayer);
    }

    renderDrawings(drawings) {
      this.dom.layerDraw.innerHTML = '';
      (drawings || []).forEach((d) => this.renderDrawShape(d, this.dom.layerDraw));
    }

    renderSlidesStrip() {
      this.dom.slidesStrip.innerHTML = '';
      this.slides.forEach((sl, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'slide-thumb' + (idx === this.activeSlideIdx ? ' slide-thumb--active' : '');
        const drawCount = (sl.drawings || []).length;
        btn.innerHTML = `
          <div class="slide-thumb__top">
            <span>ESCENA ${idx + 1}</span>
            <span>${drawCount > 0 ? drawCount + ' ✏️' : ''}</span>
          </div>
          <span class="slide-thumb__note">${sl.note || 'Sin nota'}</span>
        `;
        btn.addEventListener('click', () => {
          if (this.isPlaying) this.stopPlayback();
          this.goToSlide(idx, true);
        });
        this.dom.slidesStrip.appendChild(btn);
      });
    }

    /* ==================== SLIDES & PLAYBACK ==================== */
    goToSlide(targetIdx, animateTransition) {
      if (targetIdx < 0 || targetIdx >= this.slides.length) return;
      if (targetIdx === this.activeSlideIdx) return;

      const fromSlide = clone(this.currentSlide());
      const toSlide = this.slides[targetIdx];
      this.activeSlideIdx = targetIdx;
      this.dom.slideNote.value = toSlide.note || '';
      this.renderSlidesStrip();

      if (!animateTransition) {
        this.syncPositionsDOM(toSlide.positions, toSlide.ball);
        this.renderDrawings(toSlide.drawings);
        return;
      }

      this.animateBetween(fromSlide, toSlide, 0.45, () => {
        this.renderDrawings(toSlide.drawings);
      });
    }

    animateBetween(fromSlide, toSlide, durationSec, onDone) {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const start = performance.now();

      const step = (now) => {
        const u = clamp((now - start) / (durationSec * 1000), 0, 1);
        const e = easeInOut(u);
        const interpPos = {};
        this.roster.forEach((p) => {
          const a = fromSlide.positions[p.id] || { x: 500, y: 310 };
          const b = toSlide.positions[p.id] || a;
          interpPos[p.id] = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) };
        });
        const interpBall = {
          x: lerp(fromSlide.ball.x, toSlide.ball.x, u),
          y: lerp(fromSlide.ball.y, toSlide.ball.y, u)
        };
        this.syncPositionsDOM(interpPos, interpBall);

        if (u < 1) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.rafId = null;
          if (onDone) onDone();
        }
      };
      this.rafId = requestAnimationFrame(step);
    }

    startPlayback() {
      if (this.slides.length < 2) {
        this.dom.banner.textContent = '💡 Agregá al menos 2 escenas (+ Siguiente escena) para reproducir la animación';
        return;
      }
      this.isPlaying = true;
      this.dom.btnPlay.textContent = '⏹ Detener';
      const speed = this.speeds[this.speedIdx] || 1;
      const stepDur = 1.25 / speed;

      const playStep = (fromIdx) => {
        if (!this.isPlaying) return;
        const nextIdx = fromIdx + 1;
        if (nextIdx >= this.slides.length) {
          // Hold last slide briefly then finish
          this.dom.caption.textContent = `Escena ${this.slides.length}/${this.slides.length}: ${this.slides[this.slides.length - 1].note || 'Fin de la jugada'}`;
          setTimeout(() => {
            if (this.isPlaying) this.stopPlayback();
          }, 900);
          return;
        }

        const fromSlide = this.slides[fromIdx];
        const toSlide = this.slides[nextIdx];
        this.activeSlideIdx = fromIdx;
        this.renderSlidesStrip();
        this.renderDrawings(fromSlide.drawings);

        this.dom.banner.textContent = `▶ Reproduciendo Escena ${fromIdx + 1} → ${nextIdx + 1} de ${this.slides.length}`;
        this.dom.caption.classList.remove('hidden');
        this.dom.caption.textContent = `Escena ${fromIdx + 1}/${this.slides.length}: ${fromSlide.note || 'Movimiento'}`;

        // Kick sound if ball moves meaningfully between slides
        if (Math.hypot(toSlide.ball.x - fromSlide.ball.x, toSlide.ball.y - fromSlide.ball.y) > 35) {
          window.RematchSound.playKick();
        }

        this.animateBetween(fromSlide, toSlide, stepDur, () => {
          if (!this.isPlaying) return;
          this.activeSlideIdx = nextIdx;
          this.dom.slideNote.value = toSlide.note || '';
          this.renderSlidesStrip();
          this.renderDrawings(toSlide.drawings);
          this.dom.caption.textContent = `Escena ${nextIdx + 1}/${this.slides.length}: ${toSlide.note || ''}`;

          setTimeout(() => {
            if (this.isPlaying) playStep(nextIdx);
          }, Math.round(520 / speed));
        });
      };

      // Jump cleanly to slide 0 and start playing
      this.activeSlideIdx = 0;
      this.syncPositionsDOM(this.slides[0].positions, this.slides[0].ball);
      this.renderDrawings(this.slides[0].drawings);
      this.renderSlidesStrip();
      playStep(0);
    }

    stopPlayback() {
      this.isPlaying = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.dom.btnPlay.textContent = '▶ Reproducir';
      this.dom.caption.classList.add('hidden');
      this.updateToolBanner();
      const sl = this.currentSlide();
      this.syncPositionsDOM(sl.positions, sl.ball);
      this.renderDrawings(sl.drawings);
      this.dom.slideNote.value = sl.note || '';
      this.renderSlidesStrip();
    }

    addNextSlide(keepDrawings) {
      if (this.isPlaying) this.stopPlayback();
      const cur = this.currentSlide();
      const nextNum = this.slides.length + 1;
      const newSlide = {
        note: keepDrawings ? `Variante · ${cur.note || 'Escena ' + nextNum}` : `Escena ${nextNum}`,
        positions: clone(cur.positions),
        ball: clone(cur.ball),
        drawings: keepDrawings ? clone(cur.drawings) : []
      };
      this.slides.splice(this.activeSlideIdx + 1, 0, newSlide);
      this.activeSlideIdx += 1;
      this.markDirty();
      this.renderAll();
      window.RematchSound.playClick();
    }

    deleteCurrentSlide() {
      if (this.slides.length <= 1) return;
      if (this.isPlaying) this.stopPlayback();
      this.slides.splice(this.activeSlideIdx, 1);
      this.activeSlideIdx = Math.max(0, this.activeSlideIdx - 1);
      this.markDirty();
      this.renderAll();
      window.RematchSound.playClick();
    }

    /* ==================== POINTER EVENTS (DRAG & DRAW) ==================== */
    clientToSvg(clientX, clientY) {
      const pt = this.dom.svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = this.dom.svg.getScreenCTM();
      if (!ctm) return { x: 500, y: 310 };
      const res = pt.matrixTransform(ctm.inverse());
      return {
        x: clamp(res.x, PITCH.LEFT + 14, PITCH.RIGHT - 14),
        y: clamp(res.y, PITCH.TOP + 14, PITCH.BOTTOM - 14)
      };
    }

    findEntityAt(x, y) {
      const sl = this.currentSlide();
      if (Math.hypot(sl.ball.x - x, sl.ball.y - y) <= 22) {
        return { kind: 'ball', id: 'ball' };
      }
      // Check players top-most last
      for (let i = this.roster.length - 1; i >= 0; i--) {
        const p = this.roster[i];
        const pos = sl.positions[p.id];
        if (pos && Math.hypot(pos.x - x, pos.y - y) <= 26) {
          return { kind: 'player', id: p.id };
        }
      }
      return null;
    }

    bindPitchEvents() {
      const onDown = (e) => {
        if (this.isPlaying) return;
        // Right click on player opens quick swap/edit modal
        if (e.button === 2) return;
        e.preventDefault();
        const pt = this.clientToSvg(e.clientX, e.clientY);
        this.activePointerId = e.pointerId;
        if (this.dom.svg.setPointerCapture) {
          try { this.dom.svg.setPointerCapture(e.pointerId); } catch (_) {}
        }

        if (this.tool === 'move') {
          const hit = this.findEntityAt(pt.x, pt.y);
          if (hit) {
            // Double-click / double-tap detection for player edit
            const now = Date.now();
            if (hit.kind === 'player' && this.lastTapInfo.id === hit.id && now - this.lastTapInfo.time < 340) {
              this.lastTapInfo = { id: null, time: 0 };
              this.activePointerId = null;
              this.openPlayerEditModal(hit.id);
              return;
            }
            this.lastTapInfo = { id: hit.id, time: now };
            this.dragTarget = hit;
          }
        } else {
          this.drawStart = pt;
        }
      };

      const onMove = (e) => {
        if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        const pt = this.clientToSvg(e.clientX, e.clientY);

        if (this.tool === 'move' && this.dragTarget) {
          const sl = this.currentSlide();
          if (this.dragTarget.kind === 'ball') {
            sl.ball.x = pt.x;
            sl.ball.y = pt.y;
          } else {
            sl.positions[this.dragTarget.id] = { x: pt.x, y: pt.y };
          }
          this.syncPositionsDOM(sl.positions, sl.ball);
          this.markDirty();
        } else if (this.drawStart) {
          this.dom.layerPreview.innerHTML = '';
          const d = this.tool === 'zone'
            ? { type: 'zone', x1: this.drawStart.x, y1: this.drawStart.y, r: Math.hypot(pt.x - this.drawStart.x, pt.y - this.drawStart.y) }
            : { type: this.tool, x1: this.drawStart.x, y1: this.drawStart.y, x2: pt.x, y2: pt.y };
          this.renderDrawShape(d, this.dom.layerPreview);
        }
      };

      const onUp = (e) => {
        if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        const pt = this.clientToSvg(e.clientX, e.clientY);
        if (this.dom.svg.releasePointerCapture) {
          try { this.dom.svg.releasePointerCapture(e.pointerId); } catch (_) {}
        }

        if (this.drawStart) {
          this.dom.layerPreview.innerHTML = '';
          const distMoved = Math.hypot(pt.x - this.drawStart.x, pt.y - this.drawStart.y);
          if (distMoved >= 18 || this.tool === 'zone') {
            const shape = this.tool === 'zone'
              ? { type: 'zone', x1: this.drawStart.x, y1: this.drawStart.y, r: Math.max(28, distMoved) }
              : { type: this.tool, x1: this.drawStart.x, y1: this.drawStart.y, x2: pt.x, y2: pt.y };
            this.currentSlide().drawings.push(shape);
            this.renderDrawings(this.currentSlide().drawings);
            this.renderSlidesStrip();
            this.markDirty();
            window.RematchSound.playClick();
          }
        }

        this.activePointerId = null;
        this.dragTarget = null;
        this.drawStart = null;
      };

      this.dom.svg.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp, { passive: false });
      window.addEventListener('pointercancel', onUp, { passive: false });
      this.dom.svg.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (this.isPlaying) return;
        const pt = this.clientToSvg(e.clientX, e.clientY);
        const hit = this.findEntityAt(pt.x, pt.y);
        if (hit && hit.kind === 'player') {
          this.openPlayerEditModal(hit.id);
        }
      });
    }

    setTool(toolName) {
      this.tool = toolName;
      this.dom.toolBtns.forEach((b) => {
        b.classList.toggle('tool-btn--active', b.dataset.boardTool === toolName);
      });
      this.dom.stage.classList.toggle('pitch-stage--board-draw', toolName !== 'move');
      this.updateToolBanner();
    }

    updateToolBanner() {
      const map = {
        move: '✋ Arrastrá jugadores o la pelota · Doble clic (o clic derecho) en un jugador para editarlo',
        pass: '↗ Arrastrá en la cancha para dibujar una flecha de pase (dorada)',
        run: '〰 Arrastrá para dibujar una corrida o desmarque (celeste)',
        threat: '⚡ Arrastrá para marcar una presión o contra rival (roja)',
        zone: '⭕ Arrastrá desde el centro para marcar una zona táctica'
      };
      this.dom.banner.textContent = map[this.tool] || map.move;
    }

    /* ==================== PLAYER EDITOR MODAL ==================== */
    openPlayerEditModal(playerId) {
      const p = this.roster.find((x) => x.id === playerId);
      if (!p) return;
      this.editingPlayerId = playerId;
      this.editingAvatarDraft = p.avatar;
      this.dom.playerNameInput.value = p.name;
      this.dom.playerGkCheck.checked = !!p.isGK;
      this.renderAvatarPicker(p.team);
      this.dom.modalPlayer.classList.remove('hidden');
    }

    renderAvatarPicker(team) {
      const ring = team === 'ally' ? '#38bdf8' : '#f43f5e';
      this.dom.avatarPicker.innerHTML = '';
      ALL_AVATAR_CHOICES.forEach((av) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'board-avatar-opt' + (this.editingAvatarDraft === av.id ? ' board-avatar-opt--selected' : '');
        btn.innerHTML = `
          <div class="board-avatar-opt__svg">${window.RematchAvatars.renderStandaloneSVG(av.id, ring)}</div>
          <span>${av.name}</span>
        `;
        btn.addEventListener('click', () => {
          window.RematchSound.playClick();
          this.editingAvatarDraft = av.id;
          this.dom.playerNameInput.value = av.name;
          this.renderAvatarPicker(team);
        });
        this.dom.avatarPicker.appendChild(btn);
      });
    }

    /* ==================== OPTIONAL CACHE STORAGE (localStorage) ==================== */
    readSavedPlays() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    writeSavedPlays(list) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        return true;
      } catch (_) {
        return false;
      }
    }

    refreshSavedBadge() {
      const count = this.readSavedPlays().length;
      if (this.dom.savedCount) this.dom.savedCount.textContent = String(count);
      if (this.onSavedCountChange) this.onSavedCountChange(count);
    }

    saveCurrentPlayToCache() {
      const name = (this.dom.playName.value || '').trim() || 'Jugada 107th';
      this.playName = name;
      const list = this.readSavedPlays();
      const id = this.playId || ('bp_' + Date.now());
      this.playId = id;

      const record = {
        id,
        name,
        updatedAt: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
        roster: clone(this.roster),
        slides: clone(this.slides)
      };

      const existingIdx = list.findIndex((item) => item.id === id);
      if (existingIdx >= 0) list[existingIdx] = record;
      else list.unshift(record);

      if (this.writeSavedPlays(list)) {
        this.dirty = false;
        this.updateSaveStatusUI();
        this.refreshSavedBadge();
        window.RematchSound.playSuccess();
        this.dom.banner.textContent = `💾 "${name}" guardada en la caché del navegador (${this.slides.length} escenas)`;
      }
    }

    loadPlayRecord(record) {
      if (this.isPlaying) this.stopPlayback();
      this.playId = record.id || null;
      this.playName = record.name || 'Jugada 107th';
      this.roster = clone(record.roster || defaultRoster());
      this.slides = clone(record.slides && record.slides.length ? record.slides : [makeSlideFromFormation('1-3-1', 'Escena 1')]);
      this.activeSlideIdx = 0;
      this.dirty = !record.id;
      this.renderAll();
      this.updateToolBanner();
    }

    resetNewBlankPlay() {
      if (this.isPlaying) this.stopPlayback();
      this.playId = null;
      this.playName = 'Nueva Jugada 107th';
      this.roster = defaultRoster();
      this.slides = [makeSlideFromFormation('1-3-1', 'Escena 1 · Inicio')];
      this.activeSlideIdx = 0;
      this.dirty = true;
      this.renderAll();
      this.updateToolBanner();
    }

    openSavedModal() {
      const list = this.readSavedPlays();
      this.dom.savedListEl.innerHTML = '';
      if (list.length === 0) {
        this.dom.savedListEl.innerHTML = '<p class="modal__sub">Todavía no guardaste ninguna jugada en la caché. Armá tus escenas y tocá <strong>💾 Guardar</strong> cuando quieras conservarla.</p>';
      } else {
        list.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'saved-play-item';
          row.innerHTML = `
            <div class="saved-play-item__info">
              <span class="saved-play-item__name">${item.name}</span>
              <span class="saved-play-item__meta">${item.slides.length} escenas · Guardada ${item.updatedAt || ''}</span>
            </div>
            <div class="saved-play-item__btns">
              <button class="btn btn--primary btn--sm" type="button" data-load-id="${item.id}">Cargar</button>
              <button class="icon-btn icon-btn--danger" type="button" data-del-id="${item.id}" title="Eliminar de caché">🗑</button>
            </div>
          `;
          row.querySelector('[data-load-id]').addEventListener('click', () => {
            window.RematchSound.playClick();
            this.loadPlayRecord(item);
            this.dom.modalSaved.classList.add('hidden');
          });
          row.querySelector('[data-del-id]').addEventListener('click', () => {
            window.RematchSound.playClick();
            const next = this.readSavedPlays().filter((x) => x.id !== item.id);
            this.writeSavedPlays(next);
            if (this.playId === item.id) {
              this.playId = null;
              this.markDirty();
            }
            this.refreshSavedBadge();
            this.openSavedModal();
          });
          this.dom.savedListEl.appendChild(row);
        });
      }
      this.dom.modalSaved.classList.remove('hidden');
    }

    /* ==================== SHARE / IMPORT CODE ==================== */
    exportPlayCode() {
      const payload = {
        v: 1,
        name: this.playName,
        roster: this.roster,
        slides: this.slides
      };
      const json = JSON.stringify(payload);
      return '107TH:' + btoa(unescape(encodeURIComponent(json)));
    }

    importPlayCode(rawCode) {
      const cleaned = (rawCode || '').trim().replace(/^107TH:/, '');
      const json = decodeURIComponent(escape(atob(cleaned)));
      const data = JSON.parse(json);
      if (!data || !Array.isArray(data.slides) || data.slides.length === 0) {
        throw new Error('Formato inválido');
      }
      this.loadPlayRecord({
        id: null,
        name: data.name || 'Jugada importada',
        roster: data.roster || defaultRoster(),
        slides: data.slides
      });
      this.markDirty();
    }

    /* ==================== UI BINDINGS ==================== */
    bindUI() {
      this.dom.btnHome.addEventListener('click', () => {
        window.RematchSound.playClick();
        this.stopPlayback();
        if (this.onBackHome) this.onBackHome();
      });

      this.dom.playName.addEventListener('input', (e) => {
        this.playName = e.target.value;
        this.markDirty();
      });

      this.dom.btnSave.addEventListener('click', () => this.saveCurrentPlayToCache());
      this.dom.btnSavedList.addEventListener('click', () => {
        window.RematchSound.playClick();
        this.openSavedModal();
      });

      this.dom.btnNewBlank.addEventListener('click', () => {
        window.RematchSound.playClick();
        this.resetNewBlankPlay();
        this.dom.modalSaved.classList.add('hidden');
      });

      this.dom.btnShare.addEventListener('click', () => {
        window.RematchSound.playClick();
        this.dom.shareMsg.classList.add('hidden');
        this.dom.shareCodeArea.value = this.exportPlayCode();
        this.dom.modalShare.classList.remove('hidden');
      });

      this.dom.btnCopyCode.addEventListener('click', () => {
        const code = this.exportPlayCode();
        this.dom.shareCodeArea.value = code;
        const done = () => {
          window.RematchSound.playSuccess();
          this.dom.shareMsg.textContent = '¡Código copiado! Pegalo en Discord para que tus amigos importen la jugada.';
          this.dom.shareMsg.classList.remove('hidden');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(done).catch(() => {
            this.dom.shareCodeArea.select();
            try { document.execCommand('copy'); done(); } catch (_) {}
          });
        } else {
          this.dom.shareCodeArea.select();
          try { document.execCommand('copy'); done(); } catch (_) {}
        }
      });

      this.dom.btnImportCode.addEventListener('click', () => {
        try {
          this.importPlayCode(this.dom.shareCodeArea.value);
          window.RematchSound.playSuccess();
          this.dom.modalShare.classList.add('hidden');
          this.dom.banner.textContent = `📥 Jugada "${this.playName}" importada (${this.slides.length} escenas). Tocá 💾 Guardar si querés dejarla en caché.`;
        } catch (_) {
          window.RematchSound.playFail();
          this.dom.shareMsg.textContent = 'Código inválido. Asegurate de pegar el código completo empezando por 107TH:';
          this.dom.shareMsg.classList.remove('hidden');
        }
      });

      this.dom.toolBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.RematchSound.playClick();
          this.setTool(btn.dataset.boardTool);
        });
      });

      this.dom.btnUndo.addEventListener('click', () => {
        const dr = this.currentSlide().drawings;
        if (dr && dr.length > 0) {
          dr.pop();
          this.renderDrawings(dr);
          this.renderSlidesStrip();
          this.markDirty();
          window.RematchSound.playClick();
        }
      });

      this.dom.btnClearDraw.addEventListener('click', () => {
        this.currentSlide().drawings = [];
        this.renderDrawings([]);
        this.renderSlidesStrip();
        this.markDirty();
        window.RematchSound.playClick();
      });

      this.dom.formationSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!val || !FORMATIONS[val]) return;
        const fresh = makeSlideFromFormation(val, this.currentSlide().note);
        this.currentSlide().positions = fresh.positions;
        this.currentSlide().ball = fresh.ball;
        this.syncPositionsDOM(fresh.positions, fresh.ball);
        this.markDirty();
        e.target.value = '';
        window.RematchSound.playClick();
      });

      this.dom.slideNote.addEventListener('input', (e) => {
        this.currentSlide().note = e.target.value;
        this.renderSlidesStrip();
        this.markDirty();
      });

      this.dom.btnPrev.addEventListener('click', () => {
        if (this.isPlaying) this.stopPlayback();
        this.goToSlide(this.activeSlideIdx - 1, true);
      });

      this.dom.btnNext.addEventListener('click', () => {
        if (this.isPlaying) this.stopPlayback();
        this.goToSlide(this.activeSlideIdx + 1, true);
      });

      this.dom.btnPlay.addEventListener('click', () => {
        if (this.isPlaying) this.stopPlayback();
        else this.startPlayback();
      });

      this.dom.btnSpeed.addEventListener('click', () => {
        this.speedIdx = (this.speedIdx + 1) % this.speeds.length;
        this.dom.btnSpeed.textContent = this.speeds[this.speedIdx] + 'x';
        window.RematchSound.playClick();
      });

      this.dom.btnSlideAdd.addEventListener('click', () => this.addNextSlide(false));
      this.dom.btnSlideBranch.addEventListener('click', () => this.addNextSlide(true));
      this.dom.btnSlideDelete.addEventListener('click', () => this.deleteCurrentSlide());

      this.dom.btnPlayerApply.addEventListener('click', () => {
        const p = this.roster.find((x) => x.id === this.editingPlayerId);
        if (p) {
          const cleanName = (this.dom.playerNameInput.value || '').trim();
          if (cleanName) p.name = cleanName;
          p.avatar = this.editingAvatarDraft || p.avatar;
          p.isGK = !!this.dom.playerGkCheck.checked;
          this.renderEntities(this.currentSlide());
          this.markDirty();
          window.RematchSound.playClick();
        }
        this.dom.modalPlayer.classList.add('hidden');
      });

      // Modal close handlers
      [this.dom.modalSaved, this.dom.modalPlayer, this.dom.modalShare].forEach((modal) => {
        if (!modal) return;
        modal.querySelectorAll('[data-close-modal]').forEach((node) => {
          node.addEventListener('click', () => modal.classList.add('hidden'));
        });
      });
    }
  }

  window.RematchTacticalBoard = TacticalBoard;
})();
