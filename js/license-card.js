(function (global) {
  'use strict';

  const CARD_W = 1200;
  const CARD_H = 690;

  // Fotos reales/memes de carnet para jugadores con captura confirmada en assets/bg/
  const PLAYER_CARNET_PHOTOS = {
    zoto: { src: 'assets/bg/photo_01.jpg', alignY: 0.0 },
    octa: { src: 'assets/bg/photo_05.jpg', alignY: 0.0 },
    cacatua: { src: 'assets/bg/photo_12.jpg', alignY: 0.0 },
    franchuta: { src: 'assets/bg/photo_16.jpg', alignY: 0.42 }
  };

  // Memes de reacción del plantel según rendimiento
  const REACTION_POOLS = {
    perfect: [
      { src: 'assets/bg/photo_20.jpg', caption: 'EL PLANTEL FESTEJANDO TU IQ' },
      { src: 'assets/bg/photo_37.jpg', caption: 'MODO PRO DESBLOQUEADO' },
      { src: 'assets/bg/photo_38.jpg', caption: 'TITULAR INDISCUTIDO DE 107th' },
      { src: 'assets/bg/photo_23.jpg', caption: 'EL PLANTEL AL VER TU IQ' }
    ],
    approved: [
      { src: 'assets/bg/photo_20.jpg', caption: 'APROBADO POR LA 107th' },
      { src: 'assets/bg/photo_30.jpg', caption: 'ESTUVISTE GRANDIOSO' },
      { src: 'assets/bg/photo_21.jpg', caption: 'SELLO DE CALIDAD 107th' },
      { src: 'assets/bg/photo_38.jpg', caption: 'LISTO PARA RANKED 5v5' }
    ],
    probation: [
      { src: 'assets/bg/photo_14.jpg', caption: 'TE ESTAMOS MIRANDO...' },
      { src: 'assets/bg/photo_36.png', caption: 'ZAFANDO RASPANDO' },
      { src: 'assets/bg/photo_42.jpg', caption: 'ÚLTIMA ADVERTENCIA DEL PLANTEL' }
    ],
    revoked: [
      { src: 'assets/bg/photo_35.jpg', caption: 'EL EQUIPO DESPUÉS DE VERTE' },
      { src: 'assets/bg/photo_28.png', caption: 'ASÍ QUEDÓ EL EQUIPO' },
      { src: 'assets/bg/photo_11.jpg', caption: 'SILENCIO TOTAL EN EL VOICE' },
      { src: 'assets/bg/photo_27.jpg', caption: 'BUEN TRABAJO... (NO)' },
      { src: 'assets/bg/photo_43.png', caption: 'EL EQUIPO AL VER TUS PASES' },
      { src: 'assets/bg/photo_24.jpg', caption: 'TU NIVEL TÁCTICO HOY' }
    ]
  };

  const CREST_SRC = 'assets/bg/photo_22.png';

  function stripLeadingEmoji(text) {
    return String(text || '')
      .replace(/^((?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF])[\uFE0F\u200D]*\s*)+/g, '')
      .trim();
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function svgToImage(svgMarkup) {
    return new Promise((resolve) => {
      if (!svgMarkup) {
        resolve(null);
        return;
      }
      let markup = svgMarkup.trim();
      if (!/xmlns=/.test(markup)) {
        markup = markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fillRounded(ctx, x, y, w, h, r, fillStyle) {
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  function strokeRounded(ctx, x, y, w, h, r, strokeStyle, lineWidth) {
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function drawClippedCover(ctx, img, x, y, w, h, r, alignY) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) * (typeof alignY === 'number' ? alignY : 0.5);
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawClippedContain(ctx, img, x, y, w, h, r, bgColor) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = bgColor || '#060a14';
    ctx.fillRect(x, y, w, h);
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width <= maxWidth || !current) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
        if (maxLines && lines.length >= maxLines - 1) {
          const rest = words.slice(i).join(' ');
          let trimmed = rest;
          while (trimmed.length > 3 && ctx.measureText(trimmed + '...').width > maxWidth) {
            trimmed = trimmed.slice(0, -1).trim();
          }
          lines.push(trimmed === rest ? rest : trimmed + '...');
          return lines;
        }
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function fitTextFont(ctx, text, startPx, minPx, maxWidth, weight, family) {
    let size = startPx;
    while (size > minPx) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) return size;
      size -= 1;
    }
    ctx.font = `${weight} ${minPx}px ${family}`;
    return minPx;
  }

  function getTierTheme(hits, total) {
    const pct = total > 0 ? hits / total : 0;
    if (pct >= 0.72) {
      const isPerfect = pct >= 0.99;
      return {
        tier: isPerfect ? 'perfect' : 'approved',
        accent: '#34d399',
        accentText: '#4ade80',
        accentRgb: '52, 211, 153',
        accentSoft: 'rgba(34, 197, 94, 0.16)',
        accentBord: 'rgba(52, 211, 153, 0.56)',
        stampBg: 'rgba(6, 36, 24, 0.90)',
        stampLine1: 'APROBADO',
        stampLine2: isPerfect ? 'HONORES 107th' : 'HABILITADO 107th',
        stampLargeTop: true,
        boxTitle: 'AUTORIZACIÓN ESPECIAL 107th',
        boxFoot: 'Vigencia: Hasta la próxima trolleada en ranked · Firma: Comisión 107th',
        tagsTitle: 'MEDALLAS DESBLOQUEADAS'
      };
    }
    if (pct >= 0.5) {
      return {
        tier: 'probation',
        accent: '#fbbf24',
        accentText: '#fcd34d',
        accentRgb: '251, 191, 36',
        accentSoft: 'rgba(251, 191, 36, 0.15)',
        accentBord: 'rgba(251, 191, 36, 0.55)',
        stampBg: 'rgba(42, 28, 6, 0.90)',
        stampLine1: 'EN PERÍODO',
        stampLine2: 'DE PRUEBA',
        stampLargeTop: false,
        boxTitle: 'OBSERVACIONES DE LA COMISIÓN 107th',
        boxFoot: 'Revisión obligatoria antes del próximo 5v5 · Comisión 107th',
        tagsTitle: 'ETIQUETAS DETECTADAS'
      };
    }
    return {
      tier: 'revoked',
      accent: '#fb7185',
      accentText: '#fb7185',
      accentRgb: '251, 113, 133',
      accentSoft: 'rgba(244, 63, 94, 0.16)',
      accentBord: 'rgba(251, 113, 133, 0.58)',
      stampBg: 'rgba(42, 10, 20, 0.92)',
      stampLine1: 'LICENCIA',
      stampLine2: pct >= 0.25 ? 'SUSPENDIDA' : 'REVOCADA',
      stampLargeTop: false,
      boxTitle: 'RESTRICCIONES DE LA COMISIÓN 107th',
      boxFoot: 'Sanción vigente hasta aprobar con mínimo 75% · Sin derecho a apelación',
      tagsTitle: 'INFRACCIONES DETECTADAS'
    };
  }

  function getCommissionNote(tier, testId) {
    if (tier === 'perfect') {
      if (testId === 'defensa') {
        return 'Habilitado oficialmente para dirigir al plantel y putear al resto en Discord sin derecho a réplica. Uso certificado de la bisectriz y lectura de paredes.';
      }
      if (testId === 'ataque') {
        return 'Habilitado oficialmente para pedir la bocha en todas las jugadas y mandar al banco a quien tire pelotazo ciego. Triángulos y desmarques de nivel pro.';
      }
      return 'Habilitado oficialmente para dirigir al plantel y putear al resto en Discord sin derecho a réplica. Criterio táctico perfecto en cancha con paredes.';
    }
    if (tier === 'approved') {
      if (testId === 'defensa') {
        return 'Apto para cerrar la defensa y atajar sin regalar el primer palo. Puede corregir posicionamientos del plantel mientras no vuelva a comerse un efecto imán.';
      }
      if (testId === 'ataque') {
        return 'Apto para armar ataques y usar las paredes con cabeza. Autorizado a ser titular siempre que no se encime con el 9 dentro del área.';
      }
      return 'Apto para jugar de titular en 107th sin supervisión constante. Mantiene buen criterio táctico y larga la bocha antes de morir encerrado en el córner.';
    }
    if (tier === 'probation') {
      if (testId === 'defensa') {
        return 'Habilitado solo con chaleco de prueba. Tiene prohibido bajar en manada por la pelota y se le exige repasar la regla de la bisectriz antes de atajar.';
      }
      if (testId === 'ataque') {
        return 'Alterna pases de crack con síndrome Nxzf. Puede jugar de titular únicamente si jura no regalar la bocha en el saque inicial ni fusilar el pecho del arquero.';
      }
      return 'Alterna jugadas de crack con momentos donde lo posee el espíritu ego de Nxzf. Queda en observación estricta: a la próxima bicicleta al rival pasa al banco.';
    }
    if (testId === 'defensa') {
      return 'Prohibido jugar de último defensa y prohibido acercarse al arco propio. Deja al arquero vendido 1 vs 2 y corre detrás de la pelota como imán roto.';
    }
    if (testId === 'ataque') {
      return 'Prohibido patear desde el córner y prohibido sacar del medio. Se recomienda desinstalar el botón de bicicleta y practicar pases simples antes del próximo partido.';
    }
    return 'Prohibido jugar de último defensa y prohibido acercarse al córner con pelota dominada. Se recomienda desinstalar el botón de bicicleta antes del próximo partido.';
  }

  function pickReactionMeme(tier, avatarId, overrideIndex) {
    const pool = REACTION_POOLS[tier] || REACTION_POOLS.revoked;
    if (typeof overrideIndex === 'number' && overrideIndex >= 0) {
      return {
        item: pool[overrideIndex % pool.length],
        index: overrideIndex % pool.length,
        count: pool.length
      };
    }
    // Guiño especial para Octa cuando saca puntaje perfecto
    if (tier === 'perfect' && avatarId === 'octa') {
      const idx = pool.findIndex((m) => m.src.indexOf('photo_23') !== -1);
      if (idx !== -1) return { item: pool[idx], index: idx, count: pool.length };
    }
    const randIdx = Math.floor(Math.random() * pool.length);
    return { item: pool[randIdx], index: randIdx, count: pool.length };
  }

  function pickCardTags(orderedResults, tier) {
    const allTags = orderedResults
      .map((r) => r && r.badgeTag)
      .filter(Boolean);

    let preferred = [];
    if (tier === 'perfect' || tier === 'approved') {
      preferred = allTags.filter((t) => t.type === 'good');
    } else if (tier === 'revoked') {
      preferred = allTags.filter((t) => t.type === 'bad');
    } else {
      preferred = allTags;
    }
    const source = preferred.length > 0 ? preferred : allTags;

    const seen = {};
    const labels = [];
    source.forEach((t) => {
      const clean = stripLeadingEmoji(t.label);
      if (clean && !seen[clean]) {
        seen[clean] = true;
        labels.push(clean);
      }
    });

    if (labels.length === 0) {
      return tier === 'revoked'
        ? ['Trolleada Nivel 107th']
        : ['Licencia 107th Activa'];
    }
    return labels;
  }

  function drawAvatarCarnetFallback(ctx, avatarImg, playerName, theme, x, y, w, h, r) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, r);
    ctx.clip();

    // Fondo cyber carnet 107th
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#0f1c38');
    grad.addColorStop(1, '#081022');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Franjas diagonales sutiles
    ctx.strokeStyle = `rgba(${theme.accentRgb}, 0.12)`;
    ctx.lineWidth = 14;
    for (let i = -h; i < w + h; i += 34) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i - 70, y + h);
      ctx.stroke();
    }

    // Brillo radial central
    const cx = x + w / 2;
    const cy = y + h * 0.44;
    const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 100);
    rad.addColorStop(0, `rgba(${theme.accentRgb}, 0.32)`);
    rad.addColorStop(1, `rgba(${theme.accentRgb}, 0)`);
    ctx.fillStyle = rad;
    ctx.fillRect(x, y, w, h);

    if (avatarImg) {
      const size = 148;
      ctx.drawImage(avatarImg, cx - size / 2, cy - size / 2, size, size);
    }

    // Placa inferior dentro del carnet
    ctx.fillStyle = 'rgba(7, 13, 26, 0.78)';
    ctx.fillRect(x, y + h - 46, w, 46);
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = String(playerName || '107th').toUpperCase();
    fitTextFont(ctx, label, 15, 11, w - 24, '700', '"Chakra Petch", "Segoe UI", sans-serif');
    ctx.fillText(label, cx, y + h - 23);

    ctx.restore();
  }

  async function render(canvas, data) {
    if (!canvas) return null;
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext('2d');

    // Esperar brevemente fuentes web si están cargando
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 350))
      ]);
    }

    const hits = data.hits || 0;
    const total = data.total || 1;
    const iq = data.iq || 5;
    const pct = Math.round((hits / total) * 100);
    const theme = getTierTheme(hits, total);
    const memePick = pickReactionMeme(theme.tier, data.avatarId, data.memeIndex);

    // Determinar si usamos foto real de carnet o avatar SVG
    const customTrim = String(data.customName || '').trim();
    const usePhotoConfig = !customTrim && PLAYER_CARNET_PHOTOS[data.avatarId]
      ? PLAYER_CARNET_PHOTOS[data.avatarId]
      : null;

    const svgMarkup = (global.RematchAvatars && global.RematchAvatars.renderStandaloneSVG)
      ? global.RematchAvatars.renderStandaloneSVG(data.avatarId || 'octa', theme.accent)
      : '';

    const [crestImg, carnetPhotoImg, avatarImg, memeImg] = await Promise.all([
      loadImage(CREST_SRC),
      usePhotoConfig ? loadImage(usePhotoConfig.src) : Promise.resolve(null),
      svgToImage(svgMarkup),
      loadImage(memePick.item.src)
    ]);

    const fontDisplay = '"Chakra Petch", "Segoe UI", system-ui, sans-serif';
    const fontBody = '"Inter", "Segoe UI", system-ui, sans-serif';
    const fontMono = 'Consolas, "Courier New", monospace';

    // 1. Fondo base
    ctx.fillStyle = '#070d1a';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Grilla táctica sutil
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < CARD_W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, CARD_H);
      ctx.stroke();
    }
    for (let gy = 40; gy < CARD_H; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(CARD_W, gy);
      ctx.stroke();
    }

    // Brillo ambiental superior derecho
    const glow = ctx.createRadialGradient(1040, 120, 20, 1040, 120, 440);
    glow.addColorStop(0, `rgba(${theme.accentRgb}, 0.17)`);
    glow.addColorStop(1, `rgba(${theme.accentRgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Marco exterior con glow
    strokeRounded(ctx, 16, 16, CARD_W - 32, CARD_H - 32, 24, `rgba(${theme.accentRgb}, 0.25)`, 7);
    strokeRounded(ctx, 16, 16, CARD_W - 32, CARD_H - 32, 24, theme.accent, 2.5);

    // 2. Barra superior (Header)
    fillRounded(ctx, 32, 30, 1136, 86, 16, '#101c34');
    strokeRounded(ctx, 32, 30, 1136, 86, 16, 'rgba(148, 163, 184, 0.18)', 1);

    if (crestImg && crestImg.naturalHeight > 0) {
      const ch = 64;
      const cw = crestImg.naturalWidth * (ch / crestImg.naturalHeight);
      ctx.drawImage(crestImg, 52, 41, cw, ch);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#38bdf8';
    ctx.font = `700 26px ${fontDisplay}`;
    ctx.fillText('CLUB ATLÉTICO 107th · LICENCIA TÁCTICA REMATCH', 114, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 14.5px ${fontBody}`;
    const testSubtitle = `${String(data.testShortName || 'PRIMER TEST REMATCH').toUpperCase()} · EVALUACIÓN OFICIAL`;
    ctx.fillText(testSubtitle, 115, 78);

    // Caja de expediente a la derecha
    fillRounded(ctx, 978, 45, 170, 56, 12, '#091121');
    strokeRounded(ctx, 978, 45, 170, 56, 12, 'rgba(56, 189, 248, 0.34)', 1.2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#64748b';
    ctx.font = `700 11px ${fontBody}`;
    ctx.fillText('EXPEDIENTE', 1063, 59);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 18px ${fontMono}`;
    ctx.fillText(data.serial || '#107-107', 1063, 83);

    // 3. Columna izquierda: Foto Carnet 107th
    if (carnetPhotoImg && usePhotoConfig) {
      drawClippedCover(ctx, carnetPhotoImg, 42, 136, 206, 262, 18, usePhotoConfig.alignY);
    } else {
      drawAvatarCarnetFallback(ctx, avatarImg, data.playerName, theme, 42, 136, 206, 262, 18);
    }
    strokeRounded(ctx, 42, 136, 206, 262, 18, theme.accent, 2.5);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 12px ${fontBody}`;
    ctx.fillText('FOTO CARNET 107th', 145, 408);

    // 4. Columna central superior: Titular + Rango + Sello
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 13px ${fontBody}`;
    ctx.fillText('TITULAR EVALUADO', 272, 138);

    const displayName = `${String(data.playerName || 'Jugador').toUpperCase()} · 107th`;
    ctx.fillStyle = '#f8fafc';
    fitTextFont(ctx, displayName, 36, 22, 342, '700', fontDisplay);
    ctx.fillText(displayName, 271, 158);

    const cleanRank = stripLeadingEmoji(data.rankTitle || 'Titular de 107th');
    ctx.fillStyle = theme.accentText;
    fitTextFont(ctx, cleanRank, 20, 14, 342, '700', fontBody);
    ctx.fillText(cleanRank, 272, 205);

    // Sello diagonal oficial (sin tapar texto)
    ctx.save();
    ctx.translate(726, 184);
    ctx.rotate((-8.5 * Math.PI) / 180);
    const sw = 198;
    const sh = 72;
    const hx = -sw / 2;
    const hy = -sh / 2;
    fillRounded(ctx, hx, hy, sw, sh, 12, theme.stampBg);
    strokeRounded(ctx, hx, hy, sw, sh, 12, theme.accent, 3);
    strokeRounded(ctx, hx + 5, hy + 5, sw - 10, sh - 10, 8, `rgba(${theme.accentRgb}, 0.55)`, 1.2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (theme.stampLargeTop) {
      ctx.fillStyle = theme.accentText;
      ctx.font = `700 23px ${fontDisplay}`;
      ctx.fillText(theme.stampLine1, 0, -10);
      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 12px ${fontBody}`;
      ctx.fillText(theme.stampLine2, 0, 15);
    } else {
      ctx.fillStyle = theme.accentText;
      ctx.font = `700 19px ${fontDisplay}`;
      ctx.fillText(theme.stampLine1, 0, -12);
      ctx.fillText(theme.stampLine2, 0, 13);
    }
    ctx.restore();

    // 5. Caja de Restricciones / Autorización
    fillRounded(ctx, 272, 246, 560, 152, 14, '#0d1629');
    strokeRounded(ctx, 272, 246, 560, 152, 14, theme.accentBord, 1.3);
    fillRounded(ctx, 272, 258, 5, 128, 3, theme.accent);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fbbf24';
    ctx.font = `700 14px ${fontBody}`;
    ctx.fillText(theme.boxTitle, 294, 260);

    const noteText = getCommissionNote(theme.tier, data.testId);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = `500 15.5px ${fontBody}`;
    const bodyLines = wrapLines(ctx, noteText, 518, 3);
    bodyLines.forEach((line, idx) => {
      ctx.fillText(line, 294, 287 + idx * 23);
    });

    ctx.fillStyle = '#64748b';
    ctx.font = `italic 500 12.5px ${fontBody}`;
    ctx.fillText(theme.boxFoot, 294, 369);

    // 6. Resumen de Jugadas (#1 OK / #2 X)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 13.5px ${fontBody}`;
    ctx.fillText('RESUMEN DE JUGADAS', 42, 442);

    const results = data.orderedResults || [];
    const count = Math.max(1, results.length);
    const availW = 790;
    const gap = 10;
    const bw = Math.floor((availW - gap * (count - 1)) / count);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 15px ${fontDisplay}`;
    for (let i = 0; i < results.length; i++) {
      const rItem = results[i];
      const isOk = rItem && rItem.verdict === 'good';
      const bx = 42 + i * (bw + gap);
      const by = 468;
      const bh = 46;
      if (isOk) {
        fillRounded(ctx, bx, by, bw, bh, 11, 'rgba(34, 197, 94, 0.18)');
        strokeRounded(ctx, bx, by, bw, bh, 11, 'rgba(52, 211, 153, 0.78)', 1.6);
        ctx.fillStyle = '#4ade80';
        ctx.fillText(`#${i + 1}  OK`, bx + bw / 2, by + bh / 2);
      } else {
        fillRounded(ctx, bx, by, bw, bh, 11, 'rgba(244, 63, 94, 0.18)');
        strokeRounded(ctx, bx, by, bw, bh, 11, 'rgba(251, 113, 133, 0.75)', 1.6);
        ctx.fillStyle = '#fb7185';
        ctx.fillText(`#${i + 1}  X`, bx + bw / 2, by + bh / 2);
      }
    }

    // 7. Infracciones / Medallas
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 13.5px ${fontBody}`;
    ctx.fillText(theme.tagsTitle, 42, 534);

    const tagLabels = pickCardTags(results, theme.tier);
    let px = 42;
    const py = 560;
    const maxTagRight = 832;
    ctx.font = `700 14px ${fontBody}`;
    ctx.textBaseline = 'middle';

    for (let i = 0; i < tagLabels.length && i < 4; i++) {
      const label = tagLabels[i];
      const tw = Math.ceil(ctx.measureText(label).width);
      const pw = tw + 42;
      if (px + pw > maxTagRight) {
        if (i === 0) {
          // Si incluso la primera es muy larga, recortar con ...
          let clipped = label;
          while (clipped.length > 4 && ctx.measureText(clipped + '...').width + 42 > maxTagRight - px) {
            clipped = clipped.slice(0, -1).trim();
          }
          const finalW = Math.ceil(ctx.measureText(clipped + '...').width) + 42;
          fillRounded(ctx, px, py, finalW, 38, 19, theme.accentSoft);
          strokeRounded(ctx, px, py, finalW, 38, 19, theme.accentBord, 1.3);
          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(px + 17, py + 19, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(clipped + '...', px + 29, py + 19.5);
        }
        break;
      }
      fillRounded(ctx, px, py, pw, 38, 19, theme.accentSoft);
      strokeRounded(ctx, px, py, pw, 38, 19, theme.accentBord, 1.3);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(px + 17, py + 19, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, px + 29, py + 19.5);
      px += pw + 12;
    }

    // 8. Columna derecha superior: Tarjeta Rematch IQ
    fillRounded(ctx, 856, 136, 304, 182, 18, '#0a1222');
    strokeRounded(ctx, 856, 136, 304, 182, 18, theme.accentBord, 1.6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.accentText;
    ctx.font = `700 62px ${fontDisplay}`;
    ctx.fillText(String(iq), 1008, 183);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 13.5px ${fontBody}`;
    ctx.fillText('REMATCH IQ', 1008, 232);

    // Barra de progreso IQ
    const barX = 900;
    const barY = 254;
    const barW = 216;
    const barH = 9;
    fillRounded(ctx, barX, barY, barW, barH, 4.5, '#1e293b');
    const fillW = Math.max(12, Math.round(barW * (hits / total)));
    fillRounded(ctx, barX, barY, fillW, barH, 4.5, theme.accent);

    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 16px ${fontBody}`;
    ctx.fillText(`${hits} / ${total} aciertos  ·  ${pct}%`, 1008, 287);

    // 9. Columna derecha inferior: Reacción del Plantel
    fillRounded(ctx, 856, 334, 304, 266, 16, '#0a1222');
    strokeRounded(ctx, 856, 334, 304, 266, 16, 'rgba(148, 163, 184, 0.36)', 1.4);

    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 11.5px ${fontBody}`;
    ctx.fillText('REACCIÓN DEL PLANTEL', 1008, 350);

    drawClippedContain(ctx, memeImg, 864, 364, 288, 196, 10, '#060a14');
    strokeRounded(ctx, 864, 364, 288, 196, 10, 'rgba(148, 163, 184, 0.22)', 1);

    ctx.fillStyle = '#f8fafc';
    fitTextFont(ctx, memePick.item.caption, 13.5, 10.5, 284, '700', fontBody);
    ctx.fillText(memePick.item.caption, 1008, 579);

    // 10. Footer limpio (sin textos raros)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(42, 622);
    ctx.lineTo(1158, 622);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    ctx.font = `700 14px ${fontBody}`;
    ctx.fillText('octatuganker.github.io/Academia-107th', 42, 646);

    return {
      memeIndex: memePick.index,
      memeCount: memePick.count,
      tier: theme.tier
    };
  }

  function toBlob(canvas) {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('toBlob returned null'));
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    });
  }

  async function copyImageToClipboard(canvas) {
    let blob;
    try {
      blob = await toBlob(canvas);
    } catch (err) {
      return { ok: false, reason: 'tainted', error: err };
    }

    if (!navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof global.ClipboardItem !== 'function') {
      return { ok: false, reason: 'unsupported', blob };
    }

    try {
      const item = new global.ClipboardItem({ 'image/png': blob });
      await navigator.clipboard.write([item]);
      return { ok: true, blob };
    } catch (err) {
      return { ok: false, reason: 'denied', error: err, blob };
    }
  }

  async function downloadPNG(canvas, playerName, testId) {
    let blob;
    try {
      blob = await toBlob(canvas);
    } catch (err) {
      return { ok: false, reason: 'tainted', error: err };
    }

    const slug = String(playerName || '107th')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || '107th';

    const fileName = `licencia-107th-${slug}-${testId || 'rematch'}.png`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { ok: true, fileName };
  }

  global.RematchLicenseCard = {
    CARD_W,
    CARD_H,
    render,
    toBlob,
    copyImageToClipboard,
    downloadPNG,
    stripLeadingEmoji
  };
})(window);
