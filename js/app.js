(function () {
  'use strict';

  const avatars = window.RematchAvatars;
  const sound = window.RematchSound;
  const licenseCard = window.RematchLicenseCard;

  const TEST_CATALOG = [
    {
      id: 'mixto',
      tag: 'TEST #1',
      name: 'Primer Test (Mixto)',
      shortName: 'PRIMER TEST REMATCH',
      desc: 'Las trolleadas clásicas de 107th en todas las posiciones: medialuna, esquinas, arquero-volero y lag.',
      scenarios: window.RematchScenarios || []
    },
    {
      id: 'ataque',
      tag: 'ATAQUE',
      name: 'Test de Ataque',
      shortName: 'TEST DE ATAQUE',
      desc: 'Triángulos de pase, contra-meta de pared, saque inicial, desmarque en el área, stamina y 2 vs 1.',
      scenarios: window.RematchAttackScenarios || []
    },
    {
      id: 'defensa',
      tag: 'DEFENSA',
      name: 'Test de Defensa y Arquero',
      shortName: 'TEST DE DEFENSA Y ARQUERO',
      desc: 'Efecto Imán, rotaciones, bisectriz de arquero 2 vs 1, reset en primer tercio, caídas aéreas y stamina.',
      scenarios: window.RematchDefenseScenarios || []
    }
  ];

  const STORAGE_KEY = 'rematch_107th_best_v1';

  const state = {
    activeTestId: 'mixto',
    selectedAvatar: 'octa',
    selectedName: 'Octa',
    customName: '',
    currentIndex: 0,
    // First-attempt official record per scenario.id (for current test run)
    results: {},
    lastOutcome: null,
    isAnimating: false,
    lastLicensePayload: null,
    currentMemeIndex: -1,
    currentMemeCount: 1
  };

  function getActiveTest() {
    return TEST_CATALOG.find((t) => t.id === state.activeTestId) || TEST_CATALOG[0];
  }

  function getScenarios() {
    return getActiveTest().scenarios;
  }

  function loadBestScores() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveBestScore(testId, hits, total) {
    try {
      const data = loadBestScores();
      const prev = data[testId];
      if (!prev || hits > prev.hits) {
        data[testId] = { hits, total };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    } catch (_) {}
  }

  // DOM refs
  const dom = {
    screenStart: document.getElementById('screen-start'),
    screenGame: document.getElementById('screen-game'),
    screenResult: document.getElementById('screen-result'),
    screenBoard: document.getElementById('screen-board'),
    menuBgStage: document.getElementById('menu-bg-stage'),

    testHubGrid: document.getElementById('test-hub-grid'),
    rosterGrid: document.getElementById('roster-grid'),
    customNameInput: document.getElementById('custom-name-input'),
    btnStartGame: document.getElementById('btn-start-game'),
    btnStartLabel: document.getElementById('btn-start-label'),
    btnOpenBoard: document.getElementById('btn-open-board'),
    startBoardCount: document.getElementById('start-board-count'),
    btnOpenPicker: document.getElementById('btn-open-picker'),

    btnBackHome: document.getElementById('btn-back-home'),
    hudSceneCounter: document.getElementById('hud-scene-counter'),
    hudProgressFill: document.getElementById('hud-progress-fill'),
    hudRoleBadge: document.getElementById('hud-role-badge'),
    hudModeBadge: document.getElementById('hud-mode-badge'),
    hudValidBadge: document.getElementById('hud-valid-badge'),
    hudIqValue: document.getElementById('hud-iq-value'),
    btnToggleSound: document.getElementById('btn-toggle-sound'),
    btnSceneDrawer: document.getElementById('btn-scene-drawer'),

    sceneTitle: document.getElementById('scene-title'),
    scenePrompt: document.getElementById('scene-prompt'),
    sceneActorChip: document.getElementById('scene-actor-chip'),
    btnRewatchIntro: document.getElementById('btn-rewatch-intro'),
    btnSkipIntro: document.getElementById('btn-skip-intro'),

    pitchStage: document.getElementById('pitch-stage'),
    pitchBanner: document.getElementById('pitch-banner'),
    goalOverlay: document.getElementById('goal-overlay'),
    pitchSvg: document.getElementById('pitch-svg'),
    pitchDefs: document.getElementById('pitch-defs'),
    layerTurf: document.getElementById('layer-turf'),
    layerZones: document.getElementById('layer-zones'),
    layerGuides: document.getElementById('layer-guides'),
    layerEntities: document.getElementById('layer-entities'),
    layerFx: document.getElementById('layer-fx'),
    layerBubbles: document.getElementById('layer-bubbles'),

    panelChoices: document.getElementById('panel-choices'),
    panelDrag: document.getElementById('panel-drag'),
    dragModeIcon: document.getElementById('drag-mode-icon'),
    dragInstructionTitle: document.getElementById('drag-instruction-title'),
    dragInstructionSub: document.getElementById('drag-instruction-sub'),
    passTypeToggle: document.getElementById('pass-type-toggle'),
    dragLiveReadout: document.getElementById('drag-live-readout'),
    btnPassGround: document.getElementById('btn-pass-ground'),
    btnPassLob: document.getElementById('btn-pass-lob'),

    panelFeedback: document.getElementById('panel-feedback'),
    feedbackVerdictBadge: document.getElementById('feedback-verdict-badge'),
    feedbackExploreTag: document.getElementById('feedback-explore-tag'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackBanter: document.getElementById('feedback-banter'),
    feedbackLesson: document.getElementById('feedback-lesson'),
    btnReplayAnim: document.getElementById('btn-replay-anim'),
    btnTryOther: document.getElementById('btn-try-other'),
    btnNextScene: document.getElementById('btn-next-scene'),
    btnNextLabel: document.getElementById('btn-next-label'),

    licenseCanvas: document.getElementById('license-canvas'),
    licenseRoleBars: document.getElementById('license-role-bars'),
    licenseBadges: document.getElementById('license-badges'),
    licenseHistoryList: document.getElementById('license-history-list'),
    btnCopyResult: document.getElementById('btn-copy-result'),
    btnDownloadCard: document.getElementById('btn-download-card'),
    btnRerollMeme: document.getElementById('btn-reroll-meme'),
    btnRestartQuiz: document.getElementById('btn-restart-quiz'),
    btnResultHub: document.getElementById('btn-result-hub'),
    btnResultPicker: document.getElementById('btn-result-picker'),
    copyToast: document.getElementById('copy-toast'),

    modalPicker: document.getElementById('modal-picker'),
    modalPickerTitle: document.getElementById('modal-picker-title'),
    pickerList: document.getElementById('picker-list')
  };

  let engine = null;
  let tacticalBoard = null;

  /* ==================== ANIMATED 107th MENU BACKDROP ==================== */
  // Soporta .jpg, .png, .webp y .gif animados directamente
  const BG_PHOTOS = [
    'assets/bg/photo_01.jpg',
    'assets/bg/photo_02.jpg',
    'assets/bg/photo_03.jpg',
    'assets/bg/gif_02.gif',
    'assets/bg/photo_05.jpg',
    'assets/bg/photo_06.jpg',
    'assets/bg/photo_07.jpg',
    'assets/bg/photo_08.jpg',
    'assets/bg/photo_09.jpg',
    'assets/bg/photo_10.jpg',
    'assets/bg/photo_11.jpg',
    'assets/bg/photo_12.jpg',
    'assets/bg/photo_13.jpg',
    'assets/bg/photo_14.jpg',
    'assets/bg/photo_15.jpg',
    'assets/bg/photo_16.jpg',
    'assets/bg/photo_17.jpg',
    'assets/bg/photo_18.jpg',
    'assets/bg/photo_19.jpg',
    'assets/bg/photo_20.jpg',
    'assets/bg/photo_21.jpg',
    'assets/bg/photo_22.png',
    'assets/bg/photo_23.jpg',
    'assets/bg/photo_24.jpg',
    'assets/bg/gif_03.gif',
    'assets/bg/gif_01.gif',
    'assets/bg/photo_27.jpg',
    'assets/bg/photo_28.png',
    'assets/bg/photo_29.jpg',
    'assets/bg/photo_30.jpg',
    'assets/bg/photo_31.jpg',
    'assets/bg/photo_32.jpg',
    'assets/bg/photo_33.jpg',
    'assets/bg/photo_34.jpg',
    'assets/bg/photo_35.jpg',
    'assets/bg/photo_36.png',
    'assets/bg/photo_37.jpg',
    'assets/bg/photo_38.jpg',
    'assets/bg/photo_39.jpg',
    'assets/bg/photo_40.webp',
    'assets/bg/photo_41.jpg',
    'assets/bg/photo_42.jpg',
    'assets/bg/photo_43.png'
  ];
  const TRANSPARENT_PHOTOS = new Set(['assets/bg/photo_22.png']);
  const readyBgPhotos = [];
  const bgImageCache = new Map();
  let bgPreloadStarted = false;
  let bgSpawnTimer = null;
  let lastBgSrcs = [];

  function preloadSingleBgPhoto(src) {
    if (bgImageCache.has(src)) return;
    const pre = new Image();
    pre.decoding = 'async';
    bgImageCache.set(src, pre);

    const markReady = () => {
      if (pre.naturalWidth > 0 && !readyBgPhotos.includes(src)) {
        readyBgPhotos.push(src);
        // If we are on the start screen and barely anything is floating yet, spawn right away
        if (dom.screenStart && dom.screenStart.classList.contains('screen--active') && dom.menuBgStage && dom.menuBgStage.children.length < 4) {
          spawnBgPhoto(src);
        }
      }
    };

    pre.onload = () => {
      if (typeof pre.decode === 'function') {
        pre.decode().then(markReady).catch(markReady);
      } else {
        markReady();
      }
    };
    pre.onerror = () => {
      // Never add broken/unreachable images to the pool
      bgImageCache.delete(src);
    };
    pre.src = src;
  }

  function startBgPreload() {
    if (bgPreloadStarted) return;
    bgPreloadStarted = true;
    // Shuffle non-GIFs first so lightweight images appear in <200ms, then load GIFs in background
    const light = BG_PHOTOS.filter((s) => !s.endsWith('.gif'));
    const heavy = BG_PHOTOS.filter((s) => s.endsWith('.gif'));
    for (let i = light.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = light[i];
      light[i] = light[j];
      light[j] = tmp;
    }
    const queue = light.concat(heavy);
    // Load in staggered batches so we don't saturate bandwidth on mobile
    let cursor = 0;
    const pump = () => {
      const batchEnd = Math.min(queue.length, cursor + 4);
      for (; cursor < batchEnd; cursor++) {
        preloadSingleBgPhoto(queue[cursor]);
      }
      if (cursor < queue.length) {
        setTimeout(pump, 350);
      }
    };
    pump();
  }

  function pickRandomReadyPhoto() {
    if (readyBgPhotos.length === 0) return null;
    const maxHistory = Math.min(20, Math.max(1, readyBgPhotos.length - 1));
    const recent = lastBgSrcs.slice(-maxHistory);
    const candidates = readyBgPhotos.filter((s) => !recent.includes(s));
    const pool = candidates.length > 0 ? candidates : readyBgPhotos;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastBgSrcs.push(chosen);
    if (lastBgSrcs.length > 24) lastBgSrcs.shift();
    return chosen;
  }

  function mountBgPhoto(src) {
    if (!dom.menuBgStage || !dom.screenStart.classList.contains('screen--active')) return;
    if (dom.menuBgStage.children.length >= 10) return;

    const cached = bgImageCache.get(src);
    if (!cached || !cached.complete || cached.naturalWidth === 0) return;

    const wrap = document.createElement('div');
    const modes = ['drift-right', 'drift-left', 'dissolve', 'dissolve'];
    const mode = modes[Math.floor(Math.random() * modes.length)];
    wrap.className = `bg-float-photo bg-float-photo--${mode}` + (TRANSPARENT_PHOTOS.has(src) ? ' bg-float-photo--transparent' : '');

    const width = Math.round(125 + Math.random() * 115);
    const dur = (mode === 'dissolve' ? 8.5 + Math.random() * 5.5 : 11 + Math.random() * 7).toFixed(1) + 's';
    const rotStart = (Math.random() * 14 - 7).toFixed(1) + 'deg';
    const rotEnd = (Math.random() * 14 - 7).toFixed(1) + 'deg';
    const peakOpacity = (0.28 + Math.random() * 0.2).toFixed(2);

    wrap.style.width = width + 'px';
    wrap.style.setProperty('--dur', dur);
    wrap.style.setProperty('--rot-start', rotStart);
    wrap.style.setProperty('--rot-end', rotEnd);
    wrap.style.setProperty('--peak-opacity', peakOpacity);
    wrap.style.setProperty('--scale-start', (0.85 + Math.random() * 0.14).toFixed(2));
    wrap.style.setProperty('--scale-end', (1.05 + Math.random() * 0.14).toFixed(2));

    if (mode === 'dissolve') {
      const onLeft = Math.random() < 0.5;
      const leftPct = onLeft ? 2 + Math.random() * 18 : 74 + Math.random() * 18;
      const topPct = 6 + Math.random() * 72;
      wrap.style.left = leftPct.toFixed(1) + '%';
      wrap.style.top = topPct.toFixed(1) + '%';
      wrap.style.setProperty('--drift-x', ((Math.random() - 0.5) * 34).toFixed(0) + 'px');
    } else {
      const topPct = 4 + Math.random() * 76;
      wrap.style.left = '0';
      wrap.style.top = topPct.toFixed(1) + '%';
      wrap.style.setProperty('--drift-y', ((Math.random() - 0.5) * 90).toFixed(0) + 'px');
    }

    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.onerror = () => wrap.remove();
    wrap.appendChild(img);

    wrap.addEventListener('animationend', () => wrap.remove());
    dom.menuBgStage.appendChild(wrap);
  }

  function spawnBgPhoto(forcedSrc) {
    if (!dom.menuBgStage) return;
    if (dom.menuBgStage.children.length >= 10) return;

    const src = forcedSrc || pickRandomReadyPhoto();
    if (!src) return;
    mountBgPhoto(src);
  }

  function startMenuBackdrop() {
    if (!dom.menuBgStage) return;
    startBgPreload();
    if (bgSpawnTimer) return;
    // If some photos are already preloaded (returning from a test), seed them immediately
    if (readyBgPhotos.length > 0) {
      [80, 550, 1100, 1700].forEach((ms) => {
        setTimeout(() => {
          if (dom.screenStart.classList.contains('screen--active')) spawnBgPhoto();
        }, ms);
      });
    }
    bgSpawnTimer = setInterval(() => {
      if (dom.screenStart.classList.contains('screen--active')) {
        spawnBgPhoto();
      }
    }, 1850);
  }

  function stopMenuBackdrop() {
    if (bgSpawnTimer) {
      clearInterval(bgSpawnTimer);
      bgSpawnTimer = null;
    }
    if (dom.menuBgStage) dom.menuBgStage.innerHTML = '';
  }

  function getActivePlayerName() {
    const trimmed = state.customName.trim();
    return trimmed ? trimmed : state.selectedName;
  }

  function showScreen(name) {
    const map = {
      start: dom.screenStart,
      game: dom.screenGame,
      result: dom.screenResult,
      board: dom.screenBoard
    };
    Object.keys(map).forEach((k) => {
      const active = k === name;
      map[k].classList.toggle('screen--active', active);
      map[k].setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    if (name === 'start') {
      buildTestHub();
      startMenuBackdrop();
      if (tacticalBoard) tacticalBoard.refreshSavedBadge();
    } else {
      stopMenuBackdrop();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function setBanner(text, modeClass) {
    if (!text) {
      dom.pitchBanner.className = 'pitch-banner pitch-banner--hidden';
      dom.pitchBanner.textContent = '';
      return;
    }
    dom.pitchBanner.textContent = text;
    dom.pitchBanner.className = 'pitch-banner' + (modeClass ? ' ' + modeClass : '');
  }

  function computeIQ() {
    const entries = Object.values(state.results);
    const hits = entries.filter((r) => r.verdict === 'good').length;
    if (entries.length === 0) return 0;
    return hits === 0 ? 5 : hits * 20;
  }

  function updateHudIQ() {
    dom.hudIqValue.textContent = computeIQ();
  }

  /* ==================== TEST HUB & ROSTER ==================== */
  function buildTestHub() {
    const best = loadBestScores();
    dom.testHubGrid.innerHTML = '';

    TEST_CATALOG.forEach((test) => {
      const isSelected = state.activeTestId === test.id;
      const b = best[test.id];
      const bestText = b ? `Mejor: ${b.hits}/${b.total}` : 'Sin rendir';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `test-card test-card--${test.id}` + (isSelected ? ' test-card--selected' : '');
      btn.dataset.testId = test.id;
      btn.innerHTML = `
        <div class="test-card__top">
          <span class="test-card__tag">${test.tag}</span>
          <span class="test-card__best">${bestText}</span>
        </div>
        <div class="test-card__title">${test.name}</div>
        <p class="test-card__desc">${test.desc}</p>
        <div class="test-card__count">${test.scenarios.length} jugadas</div>
      `;
      btn.addEventListener('click', () => {
        sound.playClick();
        state.activeTestId = test.id;
        buildTestHub();
      });
      dom.testHubGrid.appendChild(btn);
    });

    const active = getActiveTest();
    dom.btnStartLabel.textContent = `Empezar ${active.name} (${active.scenarios.length} jugadas)`;
  }

  function buildRosterSelector() {
    dom.rosterGrid.innerHTML = '';
    avatars.ROSTER_107.forEach((member) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster-item' + (state.selectedAvatar === member.id ? ' roster-item--selected' : '');
      btn.dataset.memberId = member.id;
      btn.innerHTML = `
        <div class="roster-item__avatar">
          ${avatars.renderStandaloneSVG(member.id, state.selectedAvatar === member.id ? '#fbbf24' : '#38bdf8')}
        </div>
        <span class="roster-item__name">${member.name}</span>
      `;
      btn.addEventListener('click', () => {
        sound.playClick();
        state.selectedAvatar = member.id;
        state.selectedName = member.name;
        buildRosterSelector();
      });
      dom.rosterGrid.appendChild(btn);
    });
  }

  /* ==================== SCENARIO LOADING ==================== */
  function loadScene(index) {
    const scenarios = getScenarios();
    if (index < 0 || index >= scenarios.length) return;
    state.currentIndex = index;
    state.lastOutcome = null;
    state.isAnimating = false;

    const sc = scenarios[index];
    showScreen('game');

    // Update HUD
    dom.hudSceneCounter.textContent = `Jugada ${index + 1} / ${scenarios.length}`;
    dom.hudProgressFill.style.width = `${((index + 1) / scenarios.length) * 100}%`;
    dom.hudRoleBadge.textContent = sc.role;
    if (sc.mode === 'drag') {
      dom.hudModeBadge.textContent = '⚽ ARRASTRÁ LA BOCHA';
      dom.hudValidBadge.textContent = 'Varias jugadas pro';
    } else if (sc.mode === 'position') {
      dom.hudModeBadge.textContent = '🏃 MOVÉ TU JUGADOR';
      dom.hudValidBadge.textContent = sc.validCount > 1 ? 'Varias zonas pro' : 'Posicionamiento';
    } else {
      dom.hudModeBadge.textContent = '🎯 DECISIÓN';
      dom.hudValidBadge.textContent = sc.validCount > 1 ? `${sc.validCount} jugadas pro` : '1 jugada pro';
    }
    updateHudIQ();

    // Update Brief
    dom.sceneTitle.textContent = `${sc.number}. ${sc.title}`;
    dom.scenePrompt.innerHTML = sc.prompt;

    const actor = sc.players.find((p) => p.id === sc.actorId) || sc.players[0];
    dom.sceneActorChip.innerHTML = `
      <div class="actor-chip__avatar">${avatars.renderStandaloneSVG(actor.avatar, '#fbbf24')}</div>
      <div class="actor-chip__meta">
        <span class="actor-chip__label">Controlás a</span>
        <span class="actor-chip__name">${actor.name}</span>
      </div>
    `;

    // Load into pitch engine and run living pre-freeze intro cinematic!
    engine.loadScenario(sc);
    dom.panelFeedback.classList.add('hidden');
    playSceneIntro(sc);
  }

  function unlockControlsForScene(sc) {
    state.isAnimating = false;
    dom.btnSkipIntro.classList.add('hidden');
    dom.btnRewatchIntro.disabled = false;

    if (sc.mode === 'choice') {
      dom.panelDrag.classList.add('hidden');
      dom.panelChoices.classList.remove('hidden');
      renderChoiceButtons(sc);
      setBanner('⏸ ¡Tu turno! Pasá el cursor sobre una opción y hacé clic para ejecutarla');
    } else if (sc.mode === 'drag') {
      dom.panelChoices.classList.add('hidden');
      dom.panelDrag.classList.remove('hidden');
      dom.passTypeToggle.classList.remove('hidden');
      setPassTypeUI('ground');
      dom.dragInstructionTitle.textContent = 'Arrastrá la pelota en la cancha para pasarla';
      dom.dragInstructionSub.textContent = sc.dragHint || 'Elegí Raso/Pared o Elevado/Volea y arrastrá hacia el destino.';
      dom.dragLiveReadout.textContent = 'Listo para pasar';
      setBanner('⏸ ¡Tu turno! Agarrá y arrastrá la pelota (Raso/Pared o Elevado/Volea)', 'pitch-banner--drag');
    } else if (sc.mode === 'position') {
      dom.panelChoices.classList.add('hidden');
      dom.panelDrag.classList.remove('hidden');
      dom.passTypeToggle.classList.add('hidden');
      dom.dragModeIcon.textContent = '🏃';
      dom.dragInstructionTitle.textContent = 'Mové a tu jugador en la cancha';
      dom.dragInstructionSub.textContent = sc.positionHint || 'Arrastrá o tocá en la cancha el lugar donde te querés parar.';
      dom.dragLiveReadout.textContent = 'Listo para posicionarte';
      setBanner('⏸ ¡Tu turno! Arrastrá o tocá en la cancha donde querés ubicar a tu jugador', 'pitch-banner--drag');
    }
  }

  function playSceneIntro(sc) {
    state.isAnimating = true;
    dom.panelFeedback.classList.add('hidden');
    dom.btnRewatchIntro.disabled = true;
    dom.btnSkipIntro.classList.remove('hidden');

    if (sc.mode === 'choice') {
      dom.panelDrag.classList.add('hidden');
      dom.panelChoices.classList.remove('hidden');
      renderChoiceButtons(sc);
      dom.panelChoices.querySelectorAll('.choice-btn').forEach((b) => {
        b.disabled = true;
      });
    } else {
      dom.panelChoices.classList.add('hidden');
      dom.panelDrag.classList.add('hidden');
    }

    setBanner('🎬 Reproduciendo jugada previa...');
    engine.playIntroCinematic(() => {
      unlockControlsForScene(sc);
    });
  }

  function setPassTypeUI(type) {
    const isLob = type === 'lob';
    if (engine) engine.setPassType(isLob ? 'lob' : 'ground');
    dom.btnPassGround.classList.toggle('pass-type-btn--active', !isLob);
    dom.btnPassLob.classList.toggle('pass-type-btn--active', isLob);
    if (dom.dragModeIcon) dom.dragModeIcon.textContent = isLob ? '🏐' : '⚽';
    dom.dragLiveReadout.textContent = isLob
      ? '🏐 Modo Volea / Elevado activo'
      : '⚽ Modo Raso / Pared activo';
  }

  function renderChoiceButtons(sc) {
    dom.panelChoices.innerHTML = '';
    sc.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.key = opt.key;
      btn.innerHTML = `
        <span class="choice-key">${opt.key}</span>
        <div class="choice-content">
          <span class="choice-title">${opt.title}</span>
          <span class="choice-sub">${opt.sub}</span>
        </div>
      `;
      btn.addEventListener('mouseenter', () => {
        if (!state.isAnimating) engine.showOptionPreview(opt.preview);
      });
      btn.addEventListener('focus', () => {
        if (!state.isAnimating) engine.showOptionPreview(opt.preview);
      });
      btn.addEventListener('mouseleave', () => {
        if (!state.isAnimating) engine.clearOptionPreview();
      });
      btn.addEventListener('blur', () => {
        if (!state.isAnimating) engine.clearOptionPreview();
      });
      btn.addEventListener('click', () => {
        if (state.isAnimating) return;
        sound.playClick();
        executeChoiceOption(sc, opt, btn);
      });
      dom.panelChoices.appendChild(btn);
    });
  }

  function recordIfFirstAttempt(sc, outcome) {
    const alreadyScored = Boolean(state.results[sc.id]);
    if (!alreadyScored) {
      state.results[sc.id] = {
        scenarioId: sc.id,
        number: sc.number,
        title: sc.title,
        roleCategory: sc.roleCategory,
        verdict: outcome.verdict,
        badgeTag: outcome.badgeTag
      };
      updateHudIQ();
    }
    return alreadyScored;
  }

  function executeChoiceOption(sc, opt, clickedBtn) {
    const alreadyScored = recordIfFirstAttempt(sc, opt);

    const allBtns = dom.panelChoices.querySelectorAll('.choice-btn');
    allBtns.forEach((b) => {
      b.disabled = true;
    });
    if (clickedBtn) {
      clickedBtn.classList.add(opt.verdict === 'good' ? 'choice-btn--picked-good' : 'choice-btn--picked-bad');
    }

    runOutcomeAnimation(sc, opt, alreadyScored);
  }

  function handleDragDrop(dropInfo) {
    const scenarios = getScenarios();
    const sc = scenarios[state.currentIndex];
    if (!sc || sc.mode !== 'drag' || state.isAnimating) return;

    const outcome = sc.evaluateDrop(dropInfo);
    const alreadyScored = recordIfFirstAttempt(sc, outcome);
    dom.panelDrag.classList.add('hidden');
    runOutcomeAnimation(sc, outcome, alreadyScored);
  }

  function handlePositionDrop(posInfo) {
    const scenarios = getScenarios();
    const sc = scenarios[state.currentIndex];
    if (!sc || sc.mode !== 'position' || state.isAnimating) return;

    const outcome = sc.evaluatePosition(posInfo);
    const alreadyScored = recordIfFirstAttempt(sc, outcome);
    dom.panelDrag.classList.add('hidden');
    runOutcomeAnimation(sc, outcome, alreadyScored);
  }

  function runOutcomeAnimation(sc, outcome, isExploreMode) {
    state.isAnimating = true;
    state.lastOutcome = { outcome, isExploreMode };
    dom.panelFeedback.classList.add('hidden');
    dom.btnSkipIntro.classList.add('hidden');
    dom.btnRewatchIntro.disabled = true;
    setBanner('▶ Reproduciendo jugada en cancha...');

    engine.playAnimation(outcome.animation, () => {
      state.isAnimating = false;
      dom.btnRewatchIntro.disabled = false;
      setBanner('');
      if (sc.postDiagram) {
        engine.hideGoalOverlay();
        engine.renderPostDiagram(sc.postDiagram);
      }
      showFeedbackPanel(sc, outcome, isExploreMode);
    });
  }

  function showFeedbackPanel(sc, outcome, isExploreMode) {
    const scenarios = getScenarios();
    dom.panelChoices.classList.add('hidden');
    dom.panelDrag.classList.add('hidden');
    dom.panelFeedback.classList.remove('hidden');

    const isGood = outcome.verdict === 'good';
    dom.panelFeedback.className = `panel-feedback ${isGood ? 'panel-feedback--good' : 'panel-feedback--bad'}`;
    dom.feedbackVerdictBadge.className = `verdict-badge ${isGood ? 'verdict-badge--good' : 'verdict-badge--bad'}`;
    dom.feedbackVerdictBadge.textContent = isGood
      ? '✅ JUGADA PRO (+20 IQ)'
      : '💀 TROLLEADA NIVEL 107th (+0 IQ)';

    dom.feedbackExploreTag.classList.toggle('hidden', !isExploreMode);
    dom.feedbackTitle.textContent = outcome.feedbackTitle;
    dom.feedbackBanter.textContent = outcome.banter;
    dom.feedbackLesson.textContent = outcome.lesson;

    const isLast = state.currentIndex >= scenarios.length - 1;
    const allAnswered = Object.keys(state.results).length >= scenarios.length;
    dom.btnNextLabel.textContent = isLast || allAnswered ? 'Ver mi Licencia 107th 🪪' : 'Siguiente jugada';
  }

  function reenableExploreOnCurrentScene() {
    const scenarios = getScenarios();
    const sc = scenarios[state.currentIndex];
    if (!sc) return;
    engine.resetPositions();
    dom.panelFeedback.classList.add('hidden');
    if (sc.mode === 'choice') {
      dom.panelChoices.classList.remove('hidden');
      renderChoiceButtons(sc);
      setBanner('🧪 Modo prueba: probá otra opción para ver qué pasa (tu puntaje oficial no cambia)');
    } else if (sc.mode === 'drag') {
      dom.panelDrag.classList.remove('hidden');
      dom.passTypeToggle.classList.remove('hidden');
      engine.setInteractionMode('drag');
      setPassTypeUI('ground');
      dom.dragLiveReadout.textContent = 'Probá otro pase (raso, pared o volea)';
      setBanner('🧪 Modo prueba: arrastrá la pelota (alterná Raso/Pared o Volea)', 'pitch-banner--drag');
    } else if (sc.mode === 'position') {
      dom.panelDrag.classList.remove('hidden');
      dom.passTypeToggle.classList.add('hidden');
      engine.setInteractionMode('position');
      dom.dragModeIcon.textContent = '🏃';
      dom.dragLiveReadout.textContent = 'Probá moverte a otra zona';
      setBanner('🧪 Modo prueba: arrastrá tu jugador a otra zona de la cancha', 'pitch-banner--drag');
    }
  }

  /* ==================== RESULTS / LICENSE CARD ==================== */
  function getRankProfile(hits, total) {
    const pct = total > 0 ? hits / total : 0;
    if (pct >= 0.99) {
      return {
        stamp: 'APROBADO CON HONORES',
        stampClass: 'license-stamp--approved',
        title: '🐐 Director Técnico de 107th',
        desc: 'Puntaje perfecto sin despeinarte. Mirás toda la cancha, rotás como pro y jamás vendés al arquero. Tenés permiso oficial para putear al resto en Discord.'
      };
    }
    if (pct >= 0.72) {
      return {
        stamp: 'LICENCIA APROBADA',
        stampClass: 'license-stamp--approved',
        title: '🧠 Titular Indiscutido de 107th',
        desc: 'Jugás con criterio, entendés tu rol con y sin pelota y no regás contras. Apenas alguna trolleadita menor pero sos pieza clave del equipo.'
      };
    }
    if (pct >= 0.5) {
      return {
        stamp: 'EN PERÍODO DE PRUEBA',
        stampClass: 'license-stamp--probation',
        title: '⚠️ Suplente Peligroso',
        desc: 'Alternás jugadas de crack con momentos donde te posee el espíritu ego de Nxzf. Si cuidás la posición y largás antes la bocha, subís de rango fácil.'
      };
    }
    if (pct >= 0.25) {
      return {
        stamp: 'LICENCIA SUSPENDIDA',
        stampClass: 'license-stamp--revoked',
        title: '🤡 Alérgico al Botón de Pase',
        desc: 'Efecto imán, pelotazos ciegos y decisiones cuestionables. Tus compañeros de 107th te están buscando reemplazo.'
      };
    }
    return {
      stamp: 'LICENCIA REVOCADA',
      stampClass: 'license-stamp--revoked',
      title: '🚨 Agente Infiltrado de Team BAD',
      desc: 'Oficialmente sos el sexto jugador del equipo rival. Te mandamos directo a entrenar contra conos con Lux a 999ms.'
    };
  }

  function renderResultsScreen() {
    engine.stopAnimation();
    showScreen('result');
    dom.copyToast.classList.add('hidden');

    const activeTest = getActiveTest();
    const scenarios = activeTest.scenarios;
    const total = scenarios.length;
    const orderedResults = scenarios.map((sc) => state.results[sc.id] || {
      scenarioId: sc.id,
      number: sc.number,
      title: sc.title,
      roleCategory: sc.roleCategory,
      verdict: 'bad',
      badgeTag: null,
      skipped: true
    });

    const hits = orderedResults.filter((r) => r.verdict === 'good').length;
    const iq = hits === 0 ? 5 : Math.round((hits / total) * 160);
    const profile = getRankProfile(hits, total);
    const playerName = getActivePlayerName();
    const serial = `#107-${String(100 + hits * 13 + playerName.length * 7).slice(0, 3)}`;

    saveBestScore(activeTest.id, hits, total);

    // Renderizar imagen PNG en vivo del Carnet Táctico 107th para Discord
    state.lastLicensePayload = {
      testId: activeTest.id,
      testShortName: activeTest.shortName,
      serial,
      playerName,
      avatarId: state.selectedAvatar,
      customName: state.customName,
      rankTitle: profile.title,
      hits,
      total,
      iq,
      orderedResults
    };
    state.currentMemeIndex = -1;
    renderLicenseCanvas(-1);

    // Role breakdown bars
    const byRole = {};
    orderedResults.forEach((r) => {
      if (!byRole[r.roleCategory]) byRole[r.roleCategory] = { hits: 0, total: 0 };
      byRole[r.roleCategory].total += 1;
      if (r.verdict === 'good') byRole[r.roleCategory].hits += 1;
    });

    dom.licenseRoleBars.innerHTML = '';
    Object.keys(byRole).forEach((cat) => {
      const { hits: h, total: t } = byRole[cat];
      const pct = Math.round((h / t) * 100);
      const row = document.createElement('div');
      row.className = 'role-bar-row';
      row.innerHTML = `
        <div class="role-bar-meta">
          <span>${cat}</span>
          <strong>${pct}% (${h}/${t})</strong>
        </div>
        <div class="role-bar-track">
          <div class="role-bar-fill ${pct < 50 ? 'role-bar-fill--low' : ''}" style="width: ${Math.max(8, pct)}%"></div>
        </div>
      `;
      dom.licenseRoleBars.appendChild(row);
    });

    // Detected badges
    dom.licenseBadges.innerHTML = '';
    const badges = orderedResults.map((r) => r.badgeTag).filter(Boolean);
    if (badges.length === 0) {
      dom.licenseBadges.innerHTML = '<span class="det-badge det-badge--bad">Sin jugadas registradas</span>';
    } else {
      badges.forEach((b) => {
        const span = document.createElement('span');
        span.className = `det-badge ${b.type === 'good' ? 'det-badge--good' : 'det-badge--bad'}`;
        span.textContent = b.label;
        dom.licenseBadges.appendChild(span);
      });
    }

    // History clickable items
    dom.licenseHistoryList.innerHTML = '';
    orderedResults.forEach((r, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';
      btn.title = 'Clic para volver a ver o practicar esta jugada';
      btn.innerHTML = `
        <span class="history-item__icon">${r.verdict === 'good' ? '✅' : '💀'}</span>
        <span class="history-item__text">${r.number}. ${r.title}</span>
      `;
      btn.addEventListener('click', () => {
        sound.playClick();
        loadScene(idx);
      });
      dom.licenseHistoryList.appendChild(btn);
    });

    const pct = hits / total;
    if (pct >= 0.72) sound.playGoal();
    else if (pct >= 0.5) sound.playSuccess();
    else sound.playFail();
  }

  let toastTimer = null;

  function showShareToast(msg, isWarn) {
    if (!dom.copyToast) return;
    if (toastTimer) clearTimeout(toastTimer);
    dom.copyToast.textContent = msg;
    dom.copyToast.className = 'copy-toast' + (isWarn ? ' copy-toast--warn' : '');
    toastTimer = setTimeout(() => {
      dom.copyToast.classList.add('hidden');
    }, 4200);
  }

  async function renderLicenseCanvas(memeIndex) {
    if (!licenseCard || !dom.licenseCanvas || !state.lastLicensePayload) return;
    const payload = Object.assign({}, state.lastLicensePayload, { memeIndex });
    const meta = await licenseCard.render(dom.licenseCanvas, payload);
    if (meta) {
      state.currentMemeIndex = meta.memeIndex;
      state.currentMemeCount = meta.memeCount;
    }
  }

  async function copyDiscordImage() {
    if (!licenseCard || !dom.licenseCanvas) return;
    dom.btnCopyResult.disabled = true;
    try {
      const res = await licenseCard.copyImageToClipboard(dom.licenseCanvas);
      if (res.ok) {
        sound.playSuccess();
        showShareToast('¡Imagen copiada! Apretá Ctrl+V en Discord para mandarla.', false);
      } else if (res.reason === 'tainted') {
        sound.playFail();
        showShareToast('En archivo local el navegador bloquea exportar fotos. Abrí el link web para copiar o descargar el PNG.', true);
      } else {
        // Fallback automático a descarga PNG si el navegador no soporta ClipboardItem de imagen
        const dl = await licenseCard.downloadPNG(dom.licenseCanvas, getActivePlayerName(), state.activeTestId);
        if (dl.ok) {
          sound.playSuccess();
          showShareToast('Tu navegador no dejó copiar la imagen directo: se descargó el PNG para subirlo a Discord.', true);
        } else {
          sound.playFail();
          showShareToast('No se pudo copiar la imagen. Probá con el botón Descargar PNG.', true);
        }
      }
    } finally {
      dom.btnCopyResult.disabled = false;
    }
  }

  async function downloadLicenseImage() {
    if (!licenseCard || !dom.licenseCanvas) return;
    const dl = await licenseCard.downloadPNG(dom.licenseCanvas, getActivePlayerName(), state.activeTestId);
    if (dl.ok) {
      sound.playSuccess();
      showShareToast(`PNG descargado (${dl.fileName}). ¡Arrastralo directo a Discord!`, false);
    } else {
      sound.playFail();
      showShareToast('En archivo local el navegador bloquea descargar fotos. Abrí la web online para guardar el PNG.', true);
    }
  }

  async function rerollLicenseMeme() {
    if (!state.lastLicensePayload || state.currentMemeCount <= 1) return;
    sound.playClick();
    const nextIdx = (state.currentMemeIndex + 1) % state.currentMemeCount;
    await renderLicenseCanvas(nextIdx);
  }

  /* ==================== SCENE PICKER MODAL ==================== */
  function openPickerModal() {
    const activeTest = getActiveTest();
    dom.modalPickerTitle.textContent = activeTest.name;
    dom.pickerList.innerHTML = '';
    activeTest.scenarios.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-item';
      btn.innerHTML = `<span class="picker-item__title">${sc.number}. ${sc.title}</span>`;
      btn.addEventListener('click', () => {
        sound.playClick();
        closePickerModal();
        loadScene(idx);
      });
      dom.pickerList.appendChild(btn);
    });
    dom.modalPicker.classList.remove('hidden');
  }

  function closePickerModal() {
    dom.modalPicker.classList.add('hidden');
  }

  /* ==================== INIT & EVENT BINDINGS ==================== */
  function init() {
    engine = new window.RematchPitchEngine({
      svg: dom.pitchSvg,
      stage: dom.pitchStage,
      defs: dom.pitchDefs,
      layerTurf: dom.layerTurf,
      layerZones: dom.layerZones,
      layerGuides: dom.layerGuides,
      layerEntities: dom.layerEntities,
      layerFx: dom.layerFx,
      layerBubbles: dom.layerBubbles,
      goalOverlay: dom.goalOverlay,
      dragReadout: dom.dragLiveReadout,
      onDragDrop: handleDragDrop,
      onPositionDrop: handlePositionDrop
    });

    tacticalBoard = new window.RematchTacticalBoard({
      onBackHome: () => showScreen('start'),
      onSavedCountChange: (count) => {
        if (!dom.startBoardCount) return;
        dom.startBoardCount.textContent = String(count);
        dom.startBoardCount.classList.toggle('hidden', count <= 0);
      }
    });

    buildTestHub();
    buildRosterSelector();
    startMenuBackdrop();

    dom.customNameInput.addEventListener('input', (e) => {
      state.customName = e.target.value;
    });

    dom.btnStartGame.addEventListener('click', () => {
      sound.playWhistle();
      state.results = {};
      loadScene(0);
    });

    dom.btnOpenBoard.addEventListener('click', () => {
      sound.playClick();
      showScreen('board');
    });

    dom.btnRewatchIntro.addEventListener('click', () => {
      if (state.isAnimating) return;
      sound.playClick();
      const sc = getScenarios()[state.currentIndex];
      if (sc) playSceneIntro(sc);
    });

    dom.btnSkipIntro.addEventListener('click', () => {
      sound.playClick();
      engine.skipIntro();
    });

    dom.btnOpenPicker.addEventListener('click', () => {
      sound.playClick();
      openPickerModal();
    });

    dom.btnBackHome.addEventListener('click', () => {
      sound.playClick();
      engine.stopAnimation();
      showScreen('start');
    });

    dom.btnToggleSound.addEventListener('click', () => {
      const muted = sound.toggleMute();
      dom.btnToggleSound.textContent = muted ? '🔇' : '🔊';
    });

    dom.btnSceneDrawer.addEventListener('click', () => {
      sound.playClick();
      openPickerModal();
    });

    dom.btnPassGround.addEventListener('click', () => {
      sound.playClick();
      setPassTypeUI('ground');
    });

    dom.btnPassLob.addEventListener('click', () => {
      sound.playClick();
      setPassTypeUI('lob');
    });

    dom.btnReplayAnim.addEventListener('click', () => {
      if (!state.lastOutcome || state.isAnimating) return;
      sound.playClick();
      const sc = getScenarios()[state.currentIndex];
      runOutcomeAnimation(sc, state.lastOutcome.outcome, true);
    });

    dom.btnTryOther.addEventListener('click', () => {
      if (state.isAnimating) return;
      sound.playClick();
      reenableExploreOnCurrentScene();
    });

    dom.btnNextScene.addEventListener('click', () => {
      if (state.isAnimating) return;
      sound.playClick();
      const scenarios = getScenarios();
      const allAnswered = Object.keys(state.results).length >= scenarios.length;
      if (state.currentIndex < scenarios.length - 1 && !allAnswered) {
        loadScene(state.currentIndex + 1);
      } else {
        renderResultsScreen();
      }
    });

    dom.btnCopyResult.addEventListener('click', copyDiscordImage);
    dom.btnDownloadCard.addEventListener('click', downloadLicenseImage);
    dom.btnRerollMeme.addEventListener('click', rerollLicenseMeme);

    dom.btnRestartQuiz.addEventListener('click', () => {
      sound.playWhistle();
      state.results = {};
      loadScene(0);
    });

    dom.btnResultHub.addEventListener('click', () => {
      sound.playClick();
      showScreen('start');
    });

    dom.btnResultPicker.addEventListener('click', () => {
      sound.playClick();
      openPickerModal();
    });

    dom.modalPicker.querySelectorAll('[data-close-modal]').forEach((elNode) => {
      elNode.addEventListener('click', closePickerModal);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      // Tactical board shortcuts (when not typing in inputs)
      if (dom.screenBoard.classList.contains('screen--active')) {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (tacticalBoard && !tacticalBoard.isPlaying) tacticalBoard.goToSlide(tacticalBoard.activeSlideIdx + 1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (tacticalBoard && !tacticalBoard.isPlaying) tacticalBoard.goToSlide(tacticalBoard.activeSlideIdx - 1, true);
        } else if (e.key === ' ') {
          e.preventDefault();
          if (tacticalBoard) {
            if (tacticalBoard.isPlaying) tacticalBoard.stopPlayback();
            else tacticalBoard.startPlayback();
          }
        }
        return;
      }

      if (!dom.screenGame.classList.contains('screen--active')) return;
      if (!dom.modalPicker.classList.contains('hidden')) {
        if (e.key === 'Escape') closePickerModal();
        return;
      }

      if (engine && engine.introPlaying) {
        if (e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          engine.skipIntro();
        }
        return;
      }

      if (state.isAnimating) return;

      const sc = getScenarios()[state.currentIndex];
      if (!dom.panelChoices.classList.contains('hidden')) {
        const keyMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
        const mapped = keyMap[e.key.toLowerCase()];
        if (mapped) {
          const btn = dom.panelChoices.querySelector(`.choice-btn[data-key="${mapped}"]`);
          if (btn && !btn.disabled) btn.click();
        }
      } else if (sc && sc.mode === 'drag' && !dom.panelDrag.classList.contains('hidden') && (e.key.toLowerCase() === 'v' || e.key === ' ')) {
        e.preventDefault();
        sound.playClick();
        const isCurrentlyLob = dom.btnPassLob.classList.contains('pass-type-btn--active');
        setPassTypeUI(isCurrentlyLob ? 'ground' : 'lob');
      } else if (!dom.panelFeedback.classList.contains('hidden') && e.key === 'Enter') {
        dom.btnNextScene.click();
      }
    });

    // Optional deep-link (?mode=pizarra or ?test=ataque&scene=1 or ?scene=1)
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'pizarra') {
      showScreen('board');
      return;
    }
    const testParam = params.get('test');
    if (testParam && TEST_CATALOG.some((t) => t.id === testParam)) {
      state.activeTestId = testParam;
      buildTestHub();
    }
    const sceneParam = parseInt(params.get('scene'), 10);
    const activeList = getScenarios();
    if (sceneParam >= 1 && sceneParam <= activeList.length) {
      loadScene(sceneParam - 1);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
