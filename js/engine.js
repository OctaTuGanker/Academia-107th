(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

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

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function sampleTrack(frames, time, isBall) {
    if (!frames || frames.length === 0) return null;
    if (time <= frames[0].t) {
      return { x: frames[0].x, y: frames[0].y, z: frames[0].z || 0 };
    }
    const last = frames[frames.length - 1];
    if (time >= last.t) {
      return { x: last.x, y: last.y, z: last.z || 0 };
    }
    for (let i = 0; i < frames.length - 1; i++) {
      const a = frames[i];
      const b = frames[i + 1];
      if (time >= a.t && time <= b.t) {
        const span = Math.max(0.0001, b.t - a.t);
        const raw = (time - a.t) / span;
        const u = isBall ? raw : easeInOutQuad(raw);
        return {
          x: lerp(a.x, b.x, u),
          y: lerp(a.y, b.y, u),
          z: lerp(a.z || 0, b.z || 0, raw)
        };
      }
    }
    return { x: last.x, y: last.y, z: last.z || 0 };
  }

  class PitchEngine {
    constructor(opts) {
      this.svg = opts.svg;
      this.stage = opts.stage;
      this.defs = opts.defs;
      this.layerTurf = opts.layerTurf;
      this.layerZones = opts.layerZones;
      this.layerGuides = opts.layerGuides;
      this.layerEntities = opts.layerEntities;
      this.layerFx = opts.layerFx;
      this.layerBubbles = opts.layerBubbles;
      this.goalOverlay = opts.goalOverlay;
      this.dragReadout = opts.dragReadout;
      this.onDragDrop = opts.onDragDrop;
      this.onPositionDrop = opts.onPositionDrop;

      this.scenario = null;
      this.entityNodes = {};
      this.entityState = {};
      this.ballState = { x: 500, y: 310, z: 0 };
      this.ballTrail = [];
      this.trailPolyline = null;

      this.rafId = null;
      this.animPlaying = false;
      this.introPlaying = false;
      this.introCompleteCb = null;
      this.bubbleTimers = [];
      this.lagTimer = null;

      // Interactive pitch mode ('none' | 'drag' | 'position')
      this.interactionMode = 'none';
      this.dragEnabled = false;
      this.isDragging = false;
      this.activePointerId = null;
      this.currentDrop = null;
      this.currentPosDrop = null;
      this.passType = 'ground'; // 'ground' | 'lob'

      this.buildDefs();
      this.renderTurf();
      this.bindDragEvents();
    }

    buildDefs() {
      this.defs.innerHTML = `
        <radialGradient id="turf-vignette" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#4ade80" stop-opacity="0.18"/>
          <stop offset="70%" stop-color="#052e16" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#020617" stop-opacity="0.55"/>
        </radialGradient>
        <filter id="glow-cyan" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <filter id="glow-gold" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <marker id="arrow-cyan" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#38bdf8"/>
        </marker>
        <marker id="arrow-crimson" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#f43f5e"/>
        </marker>
        <marker id="arrow-gold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#fbbf24"/>
        </marker>
        <marker id="arrow-white" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#f8fafc"/>
        </marker>
        <marker id="arrow-violet" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#c084fc"/>
        </marker>
        <pattern id="goal-net" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(226,232,240,0.22)" stroke-width="1"/>
        </pattern>
        <clipPath id="pitch-clip">
          <rect x="${PITCH.LEFT}" y="${PITCH.TOP}" width="${PITCH.RIGHT - PITCH.LEFT}" height="${PITCH.BOTTOM - PITCH.TOP}" rx="20"/>
        </clipPath>
        <clipPath id="avatar-circle-clip">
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
      const stripeCount = 12;
      const sw = W / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        const fill = i % 2 === 0 ? '#146b3a' : '#187c44';
        stripes += `<rect x="${L + i * sw}" y="${T}" width="${sw + 0.5}" height="${H}" fill="${fill}"/>`;
      }

      // Arena wall segments (solid everywhere EXCEPT the two goal openings)
      // Left wall above goal, top wall, right wall above goal
      const topWallPath = `M ${L} ${PITCH.GOAL_TOP} L ${L} ${T + 20} Q ${L} ${T} ${L + 20} ${T} L ${R - 20} ${T} Q ${R} ${T} ${R} ${T + 20} L ${R} ${PITCH.GOAL_TOP}`;
      // Left wall below goal, bottom wall, right wall below goal
      const bottomWallPath = `M ${L} ${PITCH.GOAL_BOTTOM} L ${L} ${B - 20} Q ${L} ${B} ${L + 20} ${B} L ${R - 20} ${B} Q ${R} ${B} ${R} ${B - 20} L ${R} ${PITCH.GOAL_BOTTOM}`;

      this.layerTurf.innerHTML = `
        <!-- Stadium surround -->
        <rect x="0" y="0" width="${PITCH.W}" height="${PITCH.H}" fill="#08111f"/>
        <rect x="${L - 10}" y="${T - 10}" width="${W + 20}" height="${H + 20}" rx="26" fill="#0d1d34" stroke="rgba(56,189,248,0.18)" stroke-width="2"/>

        <!-- Turf stripes -->
        <g clip-path="url(#pitch-clip)">
          ${stripes}
          <!-- Subtle stadium spotlight vignette -->
          <rect x="${L}" y="${T}" width="${W}" height="${H}" fill="url(#turf-vignette)" opacity="0.25"/>
        </g>

        <!-- Club 107th center watermark -->
        <text x="${midX}" y="${midY + 9}" text-anchor="middle" fill="rgba(255,255,255,0.08)" font-family="Chakra Petch, sans-serif" font-size="38" font-weight="700" letter-spacing="4">107th</text>

        <!-- Pitch tactical lines -->
        <g stroke="rgba(255,255,255,0.58)" stroke-width="2.2" fill="none">
          <!-- Halfway line & center circle -->
          <line x1="${midX}" y1="${T}" x2="${midX}" y2="${B}"/>
          <circle cx="${midX}" cy="${midY}" r="72"/>
          <circle cx="${midX}" cy="${midY}" r="4" fill="rgba(255,255,255,0.75)"/>

          <!-- Left Penalty Box + Medialuna -->
          <rect x="${L}" y="145" width="155" height="330"/>
          <rect x="${L}" y="220" width="58" height="180"/>
          <path d="M 225 245 A 68 68 0 0 1 225 375"/>
          <circle cx="176" cy="${midY}" r="3.2" fill="rgba(255,255,255,0.7)"/>

          <!-- Right Penalty Box + Medialuna -->
          <rect x="${R - 155}" y="145" width="155" height="330"/>
          <rect x="${R - 58}" y="220" width="58" height="180"/>
          <path d="M 775 245 A 68 68 0 0 0 775 375"/>
          <circle cx="824" cy="${midY}" r="3.2" fill="rgba(255,255,255,0.7)"/>
        </g>

        <!-- Left Goal (107th Defends) -->
        <g>
          <rect x="${L - PITCH.GOAL_DEPTH}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="rgba(14,165,233,0.16)" stroke="#38bdf8" stroke-width="2.5" rx="4"/>
          <rect x="${L - PITCH.GOAL_DEPTH}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="url(#goal-net)"/>
          <text x="${L - 18}" y="${midY + 4}" text-anchor="middle" fill="#7dd3fc" font-family="Chakra Petch, sans-serif" font-size="11" font-weight="700" transform="rotate(-90, ${L - 18}, ${midY})">ARCO 107th</text>
        </g>

        <!-- Right Goal (Rival Goal - Attack Here!) -->
        <g>
          <rect x="${R}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="rgba(244,63,94,0.16)" stroke="#fb7185" stroke-width="2.5" rx="4"/>
          <rect x="${R}" y="${PITCH.GOAL_TOP}" width="${PITCH.GOAL_DEPTH}" height="${PITCH.GOAL_BOTTOM - PITCH.GOAL_TOP}" fill="url(#goal-net)"/>
          <text x="${R + 18}" y="${midY + 4}" text-anchor="middle" fill="#fda4af" font-family="Chakra Petch, sans-serif" font-size="11" font-weight="700" transform="rotate(90, ${R + 18}, ${midY})">ARCO RIVAL</text>
        </g>

        <!-- Glowing Neon Rematch Glass Walls (ball never goes out!) -->
        <path d="${topWallPath}" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" filter="url(#glow-cyan)" opacity="0.9"/>
        <path d="${bottomWallPath}" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" filter="url(#glow-cyan)" opacity="0.9"/>
        <path d="${topWallPath}" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/>
        <path d="${bottomWallPath}" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-linecap="round"/>

        <!-- Goal posts -->
        <circle cx="${L}" cy="${PITCH.GOAL_TOP}" r="4.5" fill="#fff"/>
        <circle cx="${L}" cy="${PITCH.GOAL_BOTTOM}" r="4.5" fill="#fff"/>
        <circle cx="${R}" cy="${PITCH.GOAL_TOP}" r="4.5" fill="#fff"/>
        <circle cx="${R}" cy="${PITCH.GOAL_BOTTOM}" r="4.5" fill="#fff"/>

        <!-- Wall label micro-hints -->
        <text x="${midX}" y="34" text-anchor="middle" fill="rgba(125,211,252,0.55)" font-family="Chakra Petch, sans-serif" font-size="11" letter-spacing="3">PARED DE ARENA · LA PELOTA NO SE VA</text>
        <text x="${midX}" y="596" text-anchor="middle" fill="rgba(125,211,252,0.45)" font-family="Chakra Petch, sans-serif" font-size="10" letter-spacing="3">SIN ÁRBITRO · REBOTES ACTIVOS · ATAQUE 107th →</text>
      `;
    }

    loadScenario(scenario) {
      this.stopAnimation();
      this.scenario = scenario;
      this.clearBubbles();
      this.hideGoalOverlay();
      this.layerFx.innerHTML = '';
      this.ballTrail = [];

      // Reset entity state
      this.entityState = {};
      scenario.players.forEach((p) => {
        this.entityState[p.id] = { x: p.x, y: p.y, z: 0, meta: p };
      });
      this.ballState = { x: scenario.ball.x, y: scenario.ball.y, z: 0 };

      this.renderZones(scenario.zones || []);
      this.renderStaticGuides(scenario.guides || []);
      this.renderEntities(scenario);
      if (scenario.mode === 'drag') {
        this.setInteractionMode('drag');
      } else if (scenario.mode === 'position') {
        this.setInteractionMode('position');
      } else {
        this.setInteractionMode('none');
      }
      this.startLagJitter();
    }

    resetPositions() {
      if (!this.scenario) return;
      this.stopAnimation();
      this.clearBubbles();
      this.hideGoalOverlay();
      this.clearPostDiagram();
      this.layerFx.innerHTML = '';
      this.ballTrail = [];
      if (this.trailPolyline) this.trailPolyline.setAttribute('points', '');

      this.scenario.players.forEach((p) => {
        this.entityState[p.id] = { x: p.x, y: p.y, z: 0, meta: p };
      });
      this.ballState = { x: this.scenario.ball.x, y: this.scenario.ball.y, z: 0 };
      this.syncEntityDOM();
      this.renderStaticGuides(this.scenario.guides || []);
    }

    renderZones(zones) {
      this.layerZones.innerHTML = '';
      zones.forEach((z) => {
        if (z.type === 'circle') {
          const isWarn = z.tone === 'warn';
          const stroke = isWarn ? '#f43f5e' : '#38bdf8';
          const fill = isWarn ? 'rgba(244,63,94,0.14)' : 'rgba(56,189,248,0.13)';
          const g = el('g', {}, this.layerZones);
          el('circle', {
            cx: z.x,
            cy: z.y,
            r: z.r,
            fill,
            stroke,
            'stroke-width': 2,
            'stroke-dasharray': '7 6',
            opacity: '0.88'
          }, g);
          if (z.label) {
            const labelY = z.y - z.r - 8;
            const safeY = labelY < 68 ? z.y + z.r + 16 : labelY;
            const bgW = Math.max(82, z.label.length * 6.4 + 14);
            el('rect', {
              x: z.x - bgW / 2,
              y: safeY - 12,
              width: bgW,
              height: 17,
              rx: 6,
              fill: 'rgba(7, 12, 23, 0.82)',
              stroke,
              'stroke-width': 1
            }, g);
            const txt = el('text', {
              x: z.x,
              y: safeY,
              'text-anchor': 'middle',
              fill: isWarn ? '#fda4af' : '#bae6fd',
              'font-family': 'Chakra Petch, sans-serif',
              'font-size': 10,
              'font-weight': 700
            }, g);
            txt.textContent = z.label;
          }
        } else if (z.type === 'wall') {
          const g = el('g', {}, this.layerZones);
          if (z.side === 'top') {
            el('line', {
              x1: z.x1, y1: PITCH.TOP, x2: z.x2, y2: PITCH.TOP,
              stroke: '#fbbf24', 'stroke-width': 9, 'stroke-linecap': 'round',
              filter: 'url(#glow-gold)', opacity: '0.9'
            }, g);
            const mx = (z.x1 + z.x2) / 2;
            el('rect', {
              x: mx - 52, y: PITCH.TOP + 9, width: 104, height: 18, rx: 6,
              fill: 'rgba(7,12,23,0.86)', stroke: '#fbbf24', 'stroke-width': 1.2
            }, g);
            const txt = el('text', {
              x: mx, y: PITCH.TOP + 21, 'text-anchor': 'middle', fill: '#fde68a',
              'font-family': 'Chakra Petch, sans-serif', 'font-size': 10, 'font-weight': 700
            }, g);
            txt.textContent = '🧱 ' + z.label;
          } else if (z.side === 'right') {
            el('line', {
              x1: PITCH.RIGHT, y1: z.y1, x2: PITCH.RIGHT, y2: z.y2,
              stroke: '#fbbf24', 'stroke-width': 9, 'stroke-linecap': 'round',
              filter: 'url(#glow-gold)', opacity: '0.9'
            }, g);
            const my = (z.y1 + z.y2) / 2;
            el('rect', {
              x: PITCH.RIGHT - 108, y: my - 9, width: 98, height: 18, rx: 6,
              fill: 'rgba(7,12,23,0.86)', stroke: '#fbbf24', 'stroke-width': 1.2
            }, g);
            const txt = el('text', {
              x: PITCH.RIGHT - 59, y: my + 3, 'text-anchor': 'middle', fill: '#fde68a',
              'font-family': 'Chakra Petch, sans-serif', 'font-size': 10, 'font-weight': 700
            }, g);
            txt.textContent = '🧱 ' + z.label;
          }
        }
      });
    }

    renderStaticGuides(guides) {
      this.layerGuides.innerHTML = '';
      // Ball trail placeholder (behind preview/drag)
      this.trailPolyline = el('polyline', {
        fill: 'none',
        stroke: 'rgba(255,255,255,0.55)',
        'stroke-width': 4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-dasharray': '4 8',
        points: ''
      }, this.layerGuides);

      this.staticGuideGroup = el('g', { id: 'static-guides' }, this.layerGuides);
      this.previewGroup = el('g', { id: 'preview-guides' }, this.layerGuides);

      guides.forEach((g) => {
        const isRed = g.color === '#f43f5e';
        el('line', {
          x1: g.from[0],
          y1: g.from[1],
          x2: g.to[0],
          y2: g.to[1],
          stroke: g.color || '#38bdf8',
          'stroke-width': 3,
          'stroke-dasharray': '8 6',
          'marker-end': isRed ? 'url(#arrow-crimson)' : 'url(#arrow-cyan)',
          class: 'svg-dash-flow',
          opacity: '0.82'
        }, this.staticGuideGroup);

        if (g.label) {
          const mx = (g.from[0] + g.to[0]) / 2;
          const my = (g.from[1] + g.to[1]) / 2 - 10;
          const txt = el('text', {
            x: mx,
            y: my,
            'text-anchor': 'middle',
            fill: isRed ? '#fecdd3' : '#e0f2fe',
            'font-family': 'Inter, sans-serif',
            'font-size': 11,
            'font-weight': 700,
            stroke: 'rgba(7,12,23,0.9)',
            'stroke-width': 3,
            'paint-order': 'stroke'
          }, this.staticGuideGroup);
          txt.textContent = g.label;
        }
      });
    }

    showOptionPreview(previewList) {
      if (!this.previewGroup || this.animPlaying) return;
      this.previewGroup.innerHTML = '';
      if (!previewList || previewList.length === 0) return;

      previewList.forEach((p) => {
        const [x1, y1] = p.from;
        const [x2, y2] = p.to;
        if (p.type === 'line') {
          el('line', {
            x1, y1, x2, y2,
            stroke: '#fbbf24',
            'stroke-width': 4,
            'stroke-dasharray': '10 6',
            'marker-end': 'url(#arrow-gold)',
            filter: 'url(#glow-gold)',
            class: 'svg-dash-flow'
          }, this.previewGroup);
        } else if (p.type === 'arc') {
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2 - 58;
          el('path', {
            d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,
            fill: 'none',
            stroke: '#fbbf24',
            'stroke-width': 4,
            'stroke-dasharray': '10 6',
            'marker-end': 'url(#arrow-gold)',
            filter: 'url(#glow-gold)',
            class: 'svg-dash-flow'
          }, this.previewGroup);
        } else if (p.type === 'zigzag') {
          const steps = 4;
          const dx = (x2 - x1) / steps;
          const dy = (y2 - y1) / steps;
          const len = Math.hypot(x2 - x1, y2 - y1) || 1;
          const nx = -(y2 - y1) / len;
          const ny = (x2 - x1) / len;
          let d = `M ${x1} ${y1}`;
          for (let i = 1; i <= steps; i++) {
            const side = i === steps ? 0 : i % 2 === 0 ? -16 : 16;
            const px = x1 + dx * i + nx * side;
            const py = y1 + dy * i + ny * side;
            d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
          }
          el('path', {
            d,
            fill: 'none',
            stroke: '#fbbf24',
            'stroke-width': 4,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'marker-end': 'url(#arrow-gold)',
            filter: 'url(#glow-gold)'
          }, this.previewGroup);
        }
      });
    }

    clearOptionPreview() {
      if (this.previewGroup) this.previewGroup.innerHTML = '';
    }

    renderEntities(scenario) {
      this.layerEntities.innerHTML = '';
      this.entityNodes = {};

      scenario.players.forEach((p) => {
        const g = el('g', {
          class: 'player-token',
          transform: `translate(${p.x}, ${p.y})`
        }, this.layerEntities);

        const ringColor = p.isActor ? '#fbbf24' : p.team === 'ally' ? '#38bdf8' : '#f43f5e';
        const pillBg = p.isActor ? 'rgba(180, 83, 9, 0.92)' : p.team === 'ally' ? 'rgba(7, 25, 48, 0.88)' : 'rgba(68, 10, 26, 0.88)';
        const pillBorder = p.isActor ? '#fbbf24' : p.team === 'ally' ? 'rgba(56,189,248,0.6)' : 'rgba(244,63,94,0.6)';

        let actorHalo = '';
        if (p.isActor) {
          actorHalo = `
            <circle cx="0" cy="0" r="27" fill="none" stroke="#fbbf24" stroke-width="2.6" opacity="0.85">
              <animate attributeName="r" values="23;31;23" dur="1.5s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <g transform="translate(0, -29)">
              <rect x="-18" y="-9" width="36" height="14" rx="5" fill="#fbbf24"/>
              <text x="0" y="1" text-anchor="middle" fill="#0f172a" font-family="Chakra Petch, sans-serif" font-size="9.5" font-weight="700">VOS</text>
            </g>
          `;
        }

        const gkBadge = p.isGK
          ? `<g transform="translate(17, -15)">
               <circle cx="0" cy="0" r="8.5" fill="#0f172a" stroke="${ringColor}" stroke-width="1.4"/>
               <text x="0" y="3.5" text-anchor="middle" font-size="9.5">🧤</text>
             </g>`
          : '';

        const lagBadge = p.laggy
          ? `<g transform="translate(20, -17)">
               <rect x="-16" y="-7" width="34" height="13" rx="4" fill="#dc2626"/>
               <text x="1" y="2.5" text-anchor="middle" fill="#fff" font-family="Chakra Petch, sans-serif" font-size="8" font-weight="700">999ms</text>
             </g>`
          : '';

        const nameW = Math.max(46, p.name.length * 6.3 + 12);

        g.innerHTML = `
          <!-- Ground shadow -->
          <ellipse cx="0" cy="19" rx="18" ry="6.5" fill="rgba(0,0,0,0.42)"/>
          ${actorHalo}
          <!-- Messenger-style circular avatar -->
          <g clip-path="url(#avatar-circle-clip)">
            ${window.RematchAvatars.getAvatarArt(p.avatar)}
          </g>
          <circle cx="0" cy="0" r="20.5" fill="none" stroke="${ringColor}" stroke-width="${p.isActor ? 3.4 : 2.6}"/>
          ${gkBadge}
          ${lagBadge}
          <!-- Name tag -->
          <g transform="translate(0, 31)">
            <rect x="${-nameW / 2}" y="-9" width="${nameW}" height="16" rx="6" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1"/>
            <text x="0" y="2.5" text-anchor="middle" fill="#f8fafc" font-family="Inter, sans-serif" font-size="10.2" font-weight="700">${p.name}</text>
          </g>
        `;

        this.entityNodes[p.id] = g;
      });

      // Render Ball (always on top of players!)
      const b = scenario.ball;
      const ballRoot = el('g', { id: 'entity-ball-root' }, this.layerEntities);
      this.ballShadow = el('ellipse', {
        cx: b.x,
        cy: b.y + 8,
        rx: 10,
        ry: 4.5,
        fill: 'rgba(0,0,0,0.48)'
      }, ballRoot);

      this.ballGrabRing = el('circle', {
        cx: b.x,
        cy: b.y,
        r: 22,
        fill: 'rgba(251,191,36,0.12)',
        stroke: '#fbbf24',
        'stroke-width': 2.5,
        'stroke-dasharray': '5 4',
        opacity: scenario.mode === 'drag' ? '1' : '0'
      }, ballRoot);

      this.ballNode = el('g', {
        transform: `translate(${b.x}, ${b.y})`
      }, ballRoot);
      this.ballNode.innerHTML = `
        <circle cx="0" cy="0" r="10.5" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
        <polygon points="0,-5.5 5,-1.5 3,4.5 -3,4.5 -5,-1.5" fill="#0f172a"/>
        <path d="M 0,-10.5 L 0,-5.5 M 9.5,-3 L 5,-1.5 M -9.5,-3 L -5,-1.5 M 6,8.5 L 3,4.5 M -6,8.5 L -3,4.5" stroke="#0f172a" stroke-width="1.2"/>
        <circle cx="-3" cy="-3.5" r="2.2" fill="rgba(255,255,255,0.45)"/>
      `;
    }

    syncEntityDOM() {
      Object.keys(this.entityState).forEach((id) => {
        const st = this.entityState[id];
        const node = this.entityNodes[id];
        if (node) {
          node.setAttribute('transform', `translate(${st.x.toFixed(1)}, ${st.y.toFixed(1)})`);
        }
      });

      const b = this.ballState;
      const z = b.z || 0;
      const liftY = b.y - z * 36;
      const scale = 1 + z * 0.48;
      if (this.ballNode) {
        this.ballNode.setAttribute('transform', `translate(${b.x.toFixed(1)}, ${liftY.toFixed(1)}) scale(${scale.toFixed(2)})`);
      }
      if (this.ballShadow) {
        this.ballShadow.setAttribute('cx', b.x.toFixed(1));
        this.ballShadow.setAttribute('cy', (b.y + 8).toFixed(1));
        this.ballShadow.setAttribute('rx', (10 * Math.max(0.55, 1 - z * 0.35)).toFixed(1));
        this.ballShadow.setAttribute('opacity', (0.48 * Math.max(0.35, 1 - z * 0.5)).toFixed(2));
      }
      if (this.ballGrabRing) {
        this.ballGrabRing.setAttribute('cx', b.x.toFixed(1));
        this.ballGrabRing.setAttribute('cy', b.y.toFixed(1));
        this.ballGrabRing.setAttribute('opacity', this.interactionMode === 'drag' && !this.animPlaying ? '1' : '0');
      }
    }

    startLagJitter() {
      if (this.lagTimer) clearInterval(this.lagTimer);
      this.lagTimer = setInterval(() => {
        if (this.animPlaying || !this.scenario) return;
        this.scenario.players.forEach((p) => {
          if (!p.laggy) return;
          const node = this.entityNodes[p.id];
          if (!node) return;
          const jx = (Math.random() - 0.5) * 9;
          const jy = (Math.random() - 0.5) * 9;
          node.setAttribute('transform', `translate(${(p.x + jx).toFixed(1)}, ${(p.y + jy).toFixed(1)})`);
          setTimeout(() => {
            if (!this.animPlaying && this.entityNodes[p.id]) {
              node.setAttribute('transform', `translate(${p.x}, ${p.y})`);
            }
          }, 120);
        });
      }, 950);
    }

    /* ==================== INTRO CINEMATIC (PRE-FREEZE) ==================== */
    buildIntroTimeline(scenario) {
      const custom = scenario.intro || null;
      const duration = custom && custom.duration ? custom.duration : 1.55;
      const tracks = {};
      const events = custom && custom.events ? custom.events.slice() : [];

      if (custom && custom.tracks) {
        Object.keys(custom.tracks).forEach((k) => {
          tracks[k] = custom.tracks[k];
        });
      }

      // If ball has no explicit custom intro track, generate a natural build-up pass or carry
      if (!tracks.ball) {
        const bx = scenario.ball.x;
        const by = scenario.ball.y;
        // Find player closest to ball (holder at freeze moment)
        let holder = null;
        let bestD = 9999;
        scenario.players.forEach((p) => {
          const d = Math.hypot(p.x - bx, p.y - by);
          if (d < bestD) {
            bestD = d;
            holder = p;
          }
        });

        if (holder && bestD < 58) {
          // Look for a teammate in reasonable passing range to feed the ball in
          let passer = null;
          let passDist = 9999;
          scenario.players.forEach((p) => {
            if (p.id === holder.id || p.team !== holder.team) return;
            const d = Math.hypot(p.x - holder.x, p.y - holder.y);
            if (d >= 115 && d <= 390 && d < passDist) {
              passDist = d;
              passer = p;
            }
          });

          if (passer && !tracks[passer.id]) {
            const pStartX = clamp(passer.x + (passer.team === 'ally' ? -34 : 34), PITCH.LEFT + 32, PITCH.RIGHT - 32);
            const pStartY = clamp(passer.y + (passer.y < 310 ? 18 : -18), PITCH.TOP + 32, PITCH.BOTTOM - 32);
            tracks[passer.id] = [
              { t: 0, x: pStartX, y: pStartY },
              { t: duration * 0.45, x: passer.x, y: passer.y },
              { t: duration, x: passer.x, y: passer.y }
            ];
            tracks.ball = [
              { t: 0, x: pStartX + (passer.team === 'ally' ? 12 : -12), y: pStartY, z: 0 },
              { t: duration * 0.32, x: passer.x + (passer.team === 'ally' ? 12 : -12), y: passer.y, z: 0 },
              { t: duration * 0.96, x: bx, y: by, z: 0 }
            ];
            events.push({ t: duration * 0.33, type: 'kick', x: passer.x, y: passer.y });
          } else {
            // Holder dribbles smoothly into the freeze spot
            const dir = holder.team === 'ally' ? -1 : 1;
            const hStartX = clamp(holder.x + dir * 82, PITCH.LEFT + 32, PITCH.RIGHT - 32);
            const hStartY = clamp(holder.y + (holder.y > 310 ? 28 : -28), PITCH.TOP + 32, PITCH.BOTTOM - 32);
            const bOffX = bx - holder.x;
            const bOffY = by - holder.y;
            if (!tracks[holder.id]) {
              tracks[holder.id] = [
                { t: 0, x: hStartX, y: hStartY },
                { t: duration, x: holder.x, y: holder.y }
              ];
            }
            tracks.ball = [
              { t: 0, x: clamp(hStartX + bOffX, PITCH.LEFT + 22, PITCH.RIGHT - 22), y: clamp(hStartY + bOffY, PITCH.TOP + 22, PITCH.BOTTOM - 22), z: 0 },
              { t: duration, x: bx, y: by, z: 0 }
            ];
            events.push({ t: duration * 0.4, type: 'dribble', x: (hStartX + bx) / 2, y: (hStartY + by) / 2 });
          }
        } else {
          // Loose ball rolling/arcing into position
          const startX = clamp(bx + (bx > 500 ? -120 : 120), PITCH.LEFT + 30, PITCH.RIGHT - 30);
          const startY = clamp(by + (by > 310 ? -65 : 65), PITCH.TOP + 30, PITCH.BOTTOM - 30);
          tracks.ball = [
            { t: 0, x: startX, y: startY, z: 0.45 },
            { t: duration, x: bx, y: by, z: 0 }
          ];
        }
      }

      // Give every player without an explicit intro track an organic approach run arriving cleanly at (p.x, p.y)
      scenario.players.forEach((p, idx) => {
        if (tracks[p.id]) return;
        if (p.isGK) {
          const gy = clamp(p.y + (idx % 2 === 0 ? -20 : 20), PITCH.GOAL_TOP + 22, PITCH.GOAL_BOTTOM - 22);
          tracks[p.id] = [
            { t: 0, x: p.x, y: gy },
            { t: duration, x: p.x, y: p.y }
          ];
          return;
        }
        // Deterministic organic offset so every player glides into their exact tactical snapshot spot
        const seed = (idx + 1) * 2.13;
        const baseDx = p.team === 'ally' ? -52 : 52;
        const offX = baseDx + Math.sin(seed) * 28;
        const offY = Math.cos(seed * 1.3) * 42;
        const sx = clamp(p.x + offX, PITCH.LEFT + 28, PITCH.RIGHT - 28);
        const sy = clamp(p.y + offY, PITCH.TOP + 28, PITCH.BOTTOM - 28);
        tracks[p.id] = [
          { t: 0, x: sx, y: sy },
          { t: duration, x: p.x, y: p.y }
        ];
      });

      return { duration, tracks, events };
    }

    playIntroCinematic(onComplete) {
      if (!this.scenario) {
        if (onComplete) onComplete();
        return;
      }
      this.stopAnimation();
      this.clearBubbles();
      this.hideGoalOverlay();
      this.clearPostDiagram();
      this.layerFx.innerHTML = '';
      this.ballTrail = [];
      if (this.trailPolyline) this.trailPolyline.setAttribute('points', '');
      this.setInteractionMode('none');

      const intro = this.buildIntroTimeline(this.scenario);
      this.animPlaying = true;
      this.introPlaying = true;
      this.introCompleteCb = onComplete || null;

      const startTime = performance.now();
      const fired = new Set();

      const step = (now) => {
        if (!this.introPlaying) return;
        const elapsed = (now - startTime) / 1000;

        Object.keys(intro.tracks).forEach((key) => {
          const sample = sampleTrack(intro.tracks[key], elapsed, key === 'ball');
          if (!sample) return;
          if (key === 'ball') {
            this.ballState = sample;
            const last = this.ballTrail[this.ballTrail.length - 1];
            const liftY = sample.y - (sample.z || 0) * 36;
            if (!last || Math.hypot(last[0] - sample.x, last[1] - liftY) > 10) {
              this.ballTrail.push([sample.x, liftY]);
              if (this.ballTrail.length > 26) this.ballTrail.shift();
              if (this.trailPolyline) {
                this.trailPolyline.setAttribute(
                  'points',
                  this.ballTrail.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ')
                );
              }
            }
          } else if (this.entityState[key]) {
            this.entityState[key].x = sample.x;
            this.entityState[key].y = sample.y;
          }
        });

        this.syncEntityDOM();

        (intro.events || []).forEach((ev, idx) => {
          if (!fired.has(idx) && elapsed >= ev.t) {
            fired.add(idx);
            this.triggerEvent(ev);
          }
        });

        if (elapsed < intro.duration) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.finishIntro(false);
        }
      };

      this.rafId = requestAnimationFrame(step);
    }

    finishIntro(skipped) {
      if (!this.introPlaying) return;
      const cb = this.introCompleteCb;
      this.introPlaying = false;
      this.introCompleteCb = null;
      this.animPlaying = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }

      // Snap cleanly to exact scenario snapshot positions
      if (this.scenario) {
        this.scenario.players.forEach((p) => {
          this.entityState[p.id] = { x: p.x, y: p.y, z: 0, meta: p };
        });
        this.ballState = { x: this.scenario.ball.x, y: this.scenario.ball.y, z: 0 };
        this.ballTrail = [];
        if (this.trailPolyline) this.trailPolyline.setAttribute('points', '');
        this.syncEntityDOM();

        // Crisp freeze-frame focus ring on the controlled player
        if (!skipped) {
          const actor = this.entityState[this.scenario.actorId];
          if (actor) this.spawnRing(actor.x, actor.y, '#fbbf24', 44);
        } else {
          this.clearBubbles();
        }

        if (this.scenario.mode === 'drag') this.setInteractionMode('drag');
        else if (this.scenario.mode === 'position') this.setInteractionMode('position');
        else this.setInteractionMode('none');
      }

      if (cb) cb();
    }

    skipIntro() {
      this.finishIntro(true);
    }

    /* ==================== ANIMATION ENGINE ==================== */
    updateAmbientPlayers(dt, elapsed, scriptedIds, initialPos, ballStart) {
      if (!this.scenario || dt <= 0) return;
      const b = this.ballState;
      const ballDx = b.x - ballStart.x;
      const ballDy = b.y - ballStart.y;

      this.scenario.players.forEach((p, idx) => {
        if (scriptedIds.has(p.id)) return;
        const st = this.entityState[p.id];
        const orig = initialPos[p.id];
        if (!st || !orig) return;

        let targetX = orig.x;
        let targetY = orig.y;
        let maxSpeed = 48;

        if (p.isGK) {
          // Goalkeepers track ball Y across goal mouth & step slightly with ball proximity
          targetY = clamp(b.y, PITCH.GOAL_TOP + 22, PITCH.GOAL_BOTTOM - 22);
          if (p.team === 'ally') {
            targetX = clamp(orig.x + (b.x < 360 ? 12 : -6), 92, 165);
          } else {
            targetX = clamp(orig.x + (b.x > 640 ? -12 : 6), 855, 908);
          }
          maxSpeed = 62;
        } else {
          // Outfield players shift dynamically with the play while keeping clean spacing
          const phase = idx * 1.37;
          const wobbleX = Math.sin(elapsed * 2.2 + phase) * 8;
          const wobbleY = Math.cos(elapsed * 1.9 + phase) * 8;

          if (p.team === 'enemy') {
            // Rivals shift toward the ball zone & press without colliding onto the scripted ball
            const dxToBall = b.x - st.x;
            const dyToBall = b.y - st.y;
            const dBall = Math.hypot(dxToBall, dyToBall) || 1;
            const pull = dBall > 115 ? 36 : dBall > 82 ? 12 : -18;
            targetX = orig.x + ballDx * 0.26 + (dxToBall / dBall) * pull + wobbleX;
            targetY = orig.y + ballDy * 0.22 + (dyToBall / dBall) * pull + wobbleY;
            maxSpeed = 52;
          } else {
            // Allies support the attack or track back in transition
            targetX = orig.x + ballDx * 0.32 + wobbleX;
            targetY = orig.y + ballDy * 0.18 + wobbleY;
            maxSpeed = 50;
          }
        }

        // Soft separation from other players so tokens never overlap awkwardly
        this.scenario.players.forEach((other) => {
          if (other.id === p.id) return;
          const ost = this.entityState[other.id];
          if (!ost) return;
          const sdx = st.x - ost.x;
          const sdy = st.y - ost.y;
          const sd = Math.hypot(sdx, sdy);
          if (sd > 0.1 && sd < 48) {
            const push = (48 - sd) * 0.9;
            targetX += (sdx / sd) * push;
            targetY += (sdy / sd) * push;
          }
        });

        // Move smoothly toward target
        const mx = targetX - st.x;
        const my = targetY - st.y;
        const md = Math.hypot(mx, my);
        if (md > 1) {
          const stepDist = Math.min(md, maxSpeed * dt);
          st.x = clamp(st.x + (mx / md) * stepDist, PITCH.LEFT + 26, PITCH.RIGHT - 26);
          st.y = clamp(st.y + (my / md) * stepDist, PITCH.TOP + 26, PITCH.BOTTOM - 26);
        }
      });
    }

    playAnimation(anim, onComplete) {
      this.resetPositions();
      this.clearOptionPreview();
      this.setDragEnabled(false);
      if (this.staticGuideGroup) this.staticGuideGroup.style.opacity = '0.2';

      this.animPlaying = true;
      const startTime = performance.now();
      let prevElapsed = 0;
      const fired = new Set();
      this.ballTrail = [];

      const tracks = anim.tracks || {};
      const scriptedIds = new Set(Object.keys(tracks));
      const initialPos = {};
      if (this.scenario) {
        this.scenario.players.forEach((p) => {
          initialPos[p.id] = { x: p.x, y: p.y };
        });
      }
      const ballStart = { x: this.ballState.x, y: this.ballState.y };

      const step = (now) => {
        if (!this.animPlaying) return;
        const elapsed = (now - startTime) / 1000;
        const dt = Math.min(0.05, Math.max(0, elapsed - prevElapsed));
        prevElapsed = elapsed;

        // Sample scripted tracks
        Object.keys(tracks).forEach((key) => {
          const sample = sampleTrack(tracks[key], elapsed, key === 'ball');
          if (!sample) return;
          if (key === 'ball') {
            this.ballState = sample;
            const last = this.ballTrail[this.ballTrail.length - 1];
            const liftY = sample.y - (sample.z || 0) * 36;
            if (!last || Math.hypot(last[0] - sample.x, last[1] - liftY) > 10) {
              this.ballTrail.push([sample.x, liftY]);
              if (this.ballTrail.length > 42) this.ballTrail.shift();
              if (this.trailPolyline) {
                this.trailPolyline.setAttribute(
                  'points',
                  this.ballTrail.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ')
                );
              }
            }
          } else if (this.entityState[key]) {
            this.entityState[key].x = sample.x;
            this.entityState[key].y = sample.y;
          }
        });

        // Animate all unscripted players organically so the pitch feels truly alive!
        this.updateAmbientPlayers(dt, elapsed, scriptedIds, initialPos, ballStart);

        this.syncEntityDOM();

        // Trigger timed events
        (anim.events || []).forEach((ev, idx) => {
          if (!fired.has(idx) && elapsed >= ev.t) {
            fired.add(idx);
            this.triggerEvent(ev);
          }
        });

        if (elapsed < anim.duration) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.animPlaying = false;
          this.rafId = null;
          if (onComplete) onComplete();
        }
      };

      this.rafId = requestAnimationFrame(step);
    }

    renderPostDiagram(diagram) {
      this.clearPostDiagram();
      if (!diagram) return;
      const g = el('g', { id: 'post-diagram-overlay' }, this.layerFx);

      if (diagram.type === 'bisector') {
        const [vx, vy] = diagram.vertex;
        const [ax, ay] = diagram.rayA;
        const [bx, by] = diagram.rayB;

        const angA = Math.atan2(ay - vy, ax - vx);
        const angB = Math.atan2(by - vy, bx - vx);
        const midAng = (angA + angB) / 2;
        const midLen = 235;
        const mx = vx + Math.cos(midAng) * midLen;
        const my = vy + Math.sin(midAng) * midLen;

        // Shaded angle sector
        const r = 135;
        const sAx = vx + Math.cos(angA) * r;
        const sAy = vy + Math.sin(angA) * r;
        const sBx = vx + Math.cos(angB) * r;
        const sBy = vy + Math.sin(angB) * r;
        const sMx = vx + Math.cos(midAng) * r;
        const sMy = vy + Math.sin(midAng) * r;

        el('path', {
          d: `M ${vx} ${vy} L ${sAx.toFixed(1)} ${sAy.toFixed(1)} A ${r} ${r} 0 0 1 ${sBx.toFixed(1)} ${sBy.toFixed(1)} Z`,
          fill: 'rgba(56, 189, 248, 0.14)',
          stroke: 'none'
        }, g);

        // Two equal sub-angle arcs (alpha & alpha)
        const rArc = 78;
        const a1x = vx + Math.cos(angA) * rArc;
        const a1y = vy + Math.sin(angA) * rArc;
        const amx = vx + Math.cos(midAng) * rArc;
        const amy = vy + Math.sin(midAng) * rArc;
        const a2x = vx + Math.cos(angB) * rArc;
        const a2y = vy + Math.sin(angB) * rArc;

        el('path', {
          d: `M ${a1x.toFixed(1)} ${a1y.toFixed(1)} A ${rArc} ${rArc} 0 0 1 ${amx.toFixed(1)} ${amy.toFixed(1)}`,
          fill: 'none', stroke: '#fde047', 'stroke-width': 2.4
        }, g);
        el('path', {
          d: `M ${amx.toFixed(1)} ${amy.toFixed(1)} A ${rArc} ${rArc} 0 0 1 ${a2x.toFixed(1)} ${a2y.toFixed(1)}`,
          fill: 'none', stroke: '#4ade80', 'stroke-width': 2.4
        }, g);

        // Equal angle labels (α)
        const aUpAng = (angA + midAng) / 2;
        const aDnAng = (midAng + angB) / 2;
        const t1 = el('text', {
          x: (vx + Math.cos(aUpAng) * (rArc + 18)).toFixed(1),
          y: (vy + Math.sin(aUpAng) * (rArc + 18) + 4).toFixed(1),
          'text-anchor': 'middle', fill: '#fde047', 'font-family': 'Chakra Petch, sans-serif',
          'font-size': 13, 'font-weight': 700
        }, g);
        t1.textContent = '½ ángulo';

        const t2 = el('text', {
          x: (vx + Math.cos(aDnAng) * (rArc + 18)).toFixed(1),
          y: (vy + Math.sin(aDnAng) * (rArc + 18) + 4).toFixed(1),
          'text-anchor': 'middle', fill: '#4ade80', 'font-family': 'Chakra Petch, sans-serif',
          'font-size': 13, 'font-weight': 700
        }, g);
        t2.textContent = '½ ángulo';

        // Outer rays from center of goal to both attackers
        el('line', {
          x1: vx, y1: vy, x2: ax, y2: ay,
          stroke: '#fb7185', 'stroke-width': 2.6, 'stroke-dasharray': '7 5'
        }, g);
        el('line', {
          x1: vx, y1: vy, x2: bx, y2: by,
          stroke: '#fb7185', 'stroke-width': 2.6, 'stroke-dasharray': '7 5'
        }, g);

        // Glowing Bisector line right down the middle!
        el('line', {
          x1: vx, y1: vy, x2: mx.toFixed(1), y2: my.toFixed(1),
          stroke: '#4ade80', 'stroke-width': 4.2, filter: 'url(#glow-cyan)'
        }, g);

        // Sweet spot circle on the bisector!
        const spotX = vx + Math.cos(midAng) * 96;
        const spotY = vy + Math.sin(midAng) * 96;
        el('circle', {
          cx: spotX.toFixed(1), cy: spotY.toFixed(1), r: 22,
          fill: 'rgba(34, 197, 94, 0.25)', stroke: '#4ade80', 'stroke-width': 2.8, 'stroke-dasharray': '5 3'
        }, g);

        // Vertex dot
        el('circle', { cx: vx, cy: vy, r: 5.5, fill: '#38bdf8', stroke: '#fff', 'stroke-width': 1.5 }, g);
        el('circle', { cx: ax, cy: ay, r: 5, fill: '#fb7185' }, g);
        el('circle', { cx: bx, cy: by, r: 5, fill: '#fb7185' }, g);

        // Crisp explanatory pill box on pitch
        const boxX = 355;
        const boxY = 74;
        el('rect', {
          x: boxX, y: boxY, width: 320, height: 76, rx: 12,
          fill: 'rgba(7, 12, 23, 0.92)', stroke: '#4ade80', 'stroke-width': 1.8
        }, g);
        const h1 = el('text', {
          x: boxX + 14, y: boxY + 23, fill: '#4ade80',
          'font-family': 'Chakra Petch, sans-serif', 'font-size': 13, 'font-weight': 700
        }, g);
        h1.textContent = '📐 ¿QUÉ ES LA BISECTRIZ?';
        const l1 = el('text', {
          x: boxX + 14, y: boxY + 44, fill: '#e2e8f0',
          'font-family': 'Inter, sans-serif', 'font-size': 11.5, 'font-weight': 600
        }, g);
        l1.textContent = 'Es la línea verde que divide el ángulo entre los 2 rivales';
        const l2 = el('text', {
          x: boxX + 14, y: boxY + 61, fill: '#e2e8f0',
          'font-family': 'Inter, sans-serif', 'font-size': 11.5, 'font-weight': 600
        }, g);
        l2.textContent = 'en 2 partes iguales: te deja a igual distancia del tiro y pase.';

        // Pointer label next to bisector line
        el('rect', {
          x: (sMx + 12).toFixed(1), y: (sMy - 12).toFixed(1), width: 102, height: 22, rx: 6,
          fill: 'rgba(20, 83, 45, 0.94)', stroke: '#4ade80', 'stroke-width': 1.3
        }, g);
        const bl = el('text', {
          x: (sMx + 63).toFixed(1), y: (sMy + 3).toFixed(1), 'text-anchor': 'middle',
          fill: '#bbf7d0', 'font-family': 'Chakra Petch, sans-serif', 'font-size': 11, 'font-weight': 700
        }, g);
        bl.textContent = 'BISECTRIZ 🧤';
      }
    }

    clearPostDiagram() {
      const existing = this.layerFx && this.layerFx.querySelector ? this.layerFx.querySelector('#post-diagram-overlay') : null;
      if (existing) existing.remove();
    }

    stopAnimation() {
      this.animPlaying = false;
      this.introPlaying = false;
      this.introCompleteCb = null;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.staticGuideGroup) this.staticGuideGroup.style.opacity = '1';
    }

    triggerEvent(ev) {
      const snd = window.RematchSound;
      switch (ev.type) {
        case 'kick':
          snd.playKick();
          this.spawnRing(ev.x, ev.y, '#38bdf8', 26);
          break;
        case 'shot':
          snd.playHardShot();
          this.spawnRing(ev.x, ev.y, '#fbbf24', 36);
          break;
        case 'wall':
          snd.playWallBounce();
          this.spawnWallSpark(ev.x, ev.y);
          break;
        case 'block':
          snd.playBlock();
          this.spawnImpact(ev.x, ev.y, '#f43f5e');
          break;
        case 'dribble':
          snd.playDribble();
          this.spawnRing(ev.x, ev.y, '#c084fc', 24);
          break;
        case 'whistle':
          snd.playWhistle();
          break;
        case 'goal':
          snd.playGoal();
          if (ev.x && ev.y) this.spawnConfetti(ev.x, ev.y);
          break;
        case 'success':
          snd.playSuccess();
          break;
        case 'fail':
          snd.playFail();
          if (ev.x && ev.y) this.spawnImpact(ev.x, ev.y, '#f43f5e');
          break;
        case 'bubble':
          snd.playBubble();
          this.spawnBubble(ev.actorId, ev.text, ev.duration || 1.6);
          break;
        case 'banner':
          this.showGoalOverlay(ev.text, ev.style);
          break;
        default:
          break;
      }
    }

    spawnRing(x, y, color, maxR) {
      if (x == null || y == null) return;
      const c = el('circle', {
        cx: x, cy: y, r: 8, fill: 'none', stroke: color, 'stroke-width': 3.5, opacity: '0.95'
      }, this.layerFx);
      const start = performance.now();
      const dur = 360;
      const tick = (now) => {
        const u = Math.min(1, (now - start) / dur);
        c.setAttribute('r', (8 + u * (maxR || 30)).toFixed(1));
        c.setAttribute('opacity', (1 - u).toFixed(2));
        if (u < 1) requestAnimationFrame(tick);
        else c.remove();
      };
      requestAnimationFrame(tick);
    }

    spawnWallSpark(x, y) {
      this.spawnRing(x, y, '#38bdf8', 42);
      const g = el('g', { transform: `translate(${x}, ${y})` }, this.layerFx);
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const len = 14 + Math.random() * 14;
        el('line', {
          x1: 0, y1: 0,
          x2: (Math.cos(ang) * len).toFixed(1),
          y2: (Math.sin(ang) * len).toFixed(1),
          stroke: '#7dd3fc', 'stroke-width': 2.6, 'stroke-linecap': 'round'
        }, g);
      }
      setTimeout(() => g.remove(), 380);
    }

    spawnImpact(x, y, color) {
      this.spawnRing(x, y, color, 34);
      const g = el('g', { transform: `translate(${x}, ${y})` }, this.layerFx);
      el('path', {
        d: 'M-10,-10 L10,10 M10,-10 L-10,10',
        stroke: color, 'stroke-width': 3.4, 'stroke-linecap': 'round'
      }, g);
      setTimeout(() => g.remove(), 420);
    }

    spawnConfetti(x, y) {
      const colors = ['#4ade80', '#38bdf8', '#fbbf24', '#f8fafc'];
      const particles = [];
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 90;
        const rect = el('rect', {
          x: x, y: y, width: 7, height: 4, rx: 1,
          fill: colors[i % colors.length]
        }, this.layerFx);
        particles.push({ rect, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd });
      }
      const start = performance.now();
      const tick = (now) => {
        const t = (now - start) / 1000;
        if (t >= 0.85) {
          particles.forEach((p) => p.rect.remove());
          return;
        }
        particles.forEach((p) => {
          p.rect.setAttribute('x', (x + p.vx * t).toFixed(1));
          p.rect.setAttribute('y', (y + p.vy * t).toFixed(1));
          p.rect.setAttribute('opacity', (1 - t / 0.85).toFixed(2));
        });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    spawnBubble(actorId, text, durationSec) {
      const st = this.entityState[actorId];
      if (!st) return;
      const bubble = document.createElement('div');
      const teamClass = st.meta.team === 'ally' ? 'chat-bubble--ally' : 'chat-bubble--enemy';
      bubble.className = `chat-bubble ${teamClass}`;

      const leftPct = clamp((st.x / PITCH.W) * 100, 12, 88);
      const topPct = clamp(((st.y - 34) / PITCH.H) * 100, 14, 88);
      bubble.style.left = leftPct + '%';
      bubble.style.top = topPct + '%';
      bubble.innerHTML = `<span class="chat-bubble__sender">${st.meta.name}</span>${text}`;

      this.layerBubbles.appendChild(bubble);
      const tid = setTimeout(() => {
        bubble.remove();
      }, (durationSec || 1.6) * 1000);
      this.bubbleTimers.push(tid);
    }

    clearBubbles() {
      this.bubbleTimers.forEach((t) => clearTimeout(t));
      this.bubbleTimers = [];
      this.layerBubbles.innerHTML = '';
    }

    showGoalOverlay(text, style) {
      if (!this.goalOverlay) return;
      this.goalOverlay.textContent = text;
      this.goalOverlay.className = `goal-overlay ${style === 'good' ? 'goal-overlay--good' : 'goal-overlay--bad'}`;
    }

    hideGoalOverlay() {
      if (!this.goalOverlay) return;
      this.goalOverlay.className = 'goal-overlay goal-overlay--hidden';
      this.goalOverlay.textContent = '';
    }

    /* ==================== DRAG-TO-PASS & MOVE-PLAYER PHYSICS ==================== */
    setPassType(type) {
      this.passType = type === 'lob' ? 'lob' : 'ground';
      if (this.ballGrabRing) {
        this.ballGrabRing.setAttribute('stroke', this.passType === 'lob' ? '#c084fc' : '#fbbf24');
        this.ballGrabRing.setAttribute('fill', this.passType === 'lob' ? 'rgba(192,132,252,0.16)' : 'rgba(251,191,36,0.12)');
      }
    }

    setInteractionMode(mode) {
      this.interactionMode = mode || 'none';
      this.dragEnabled = this.interactionMode === 'drag';
      this.isDragging = false;
      this.currentDrop = null;
      this.currentPosDrop = null;
      this.stage.classList.toggle('pitch-stage--drag-ready', this.interactionMode === 'drag' || this.interactionMode === 'position');
      if (this.ballGrabRing) {
        this.ballGrabRing.setAttribute('opacity', this.interactionMode === 'drag' && !this.animPlaying ? '1' : '0');
      }
      if (this.interactionMode === 'none') this.clearOptionPreview();
    }

    setDragEnabled(enabled) {
      this.setInteractionMode(enabled ? 'drag' : 'none');
    }

    computePositionDrop(px, py) {
      if (!this.scenario) return null;
      const actor = this.entityState[this.scenario.actorId];
      if (!actor) return null;
      const destX = clamp(px, PITCH.LEFT + 22, PITCH.RIGHT - 22);
      const destY = clamp(py, PITCH.TOP + 22, PITCH.BOTTOM - 22);
      return {
        startX: actor.x,
        startY: actor.y,
        x: destX,
        y: destY,
        rawDist: Math.hypot(destX - actor.x, destY - actor.y)
      };
    }

    renderPositionPreview(pos) {
      if (!this.previewGroup || !pos) return;
      this.previewGroup.innerHTML = '';

      if (pos.rawDist < 16) {
        if (this.dragReadout) this.dragReadout.textContent = 'Arrastrá tu jugador a otra posición';
        return;
      }

      // Sprint vector from actor -> destination
      el('line', {
        x1: pos.startX,
        y1: pos.startY,
        x2: pos.x,
        y2: pos.y,
        stroke: '#fbbf24',
        'stroke-width': 4,
        'stroke-dasharray': '9 6',
        'marker-end': 'url(#arrow-gold)',
        filter: 'url(#glow-gold)'
      }, this.previewGroup);

      // Ghost player silhouette at target spot
      el('circle', {
        cx: pos.x,
        cy: pos.y,
        r: 21,
        fill: 'rgba(251,191,36,0.2)',
        stroke: '#fbbf24',
        'stroke-width': 2.6,
        'stroke-dasharray': '5 4'
      }, this.previewGroup);

      const lbl = el('text', {
        x: pos.x,
        y: pos.y + 4,
        'text-anchor': 'middle',
        fill: '#fef3c7',
        'font-family': 'Chakra Petch, sans-serif',
        'font-size': 10,
        'font-weight': 700
      }, this.previewGroup);
      lbl.textContent = 'VOS';

      if (this.dragReadout) {
        this.dragReadout.textContent = '🏃 Soltá para moverte a esta posición';
      }
    }

    clientToSvg(clientX, clientY) {
      const pt = this.svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = this.svg.getScreenCTM();
      if (!ctm) return { x: 500, y: 310 };
      const res = pt.matrixTransform(ctm.inverse());
      return {
        x: clamp(res.x, 30, PITCH.W - 30),
        y: clamp(res.y, 20, PITCH.H - 20)
      };
    }

    computeDragTrajectory(bx, by, px, py) {
      const dx = px - bx;
      const dy = py - by;
      const rawDist = Math.hypot(dx, dy);

      // Detect if player is aiming onto a solid Rematch wall (outside goal openings)
      const nearTop = py <= PITCH.TOP + 46 && dy < -20;
      const nearBottom = py >= PITCH.BOTTOM - 46 && dy > 20;
      const outsideGoals = py < PITCH.GOAL_TOP + 6 || py > PITCH.GOAL_BOTTOM - 6;
      const nearRight = px >= PITCH.RIGHT - 48 && dx > 20 && outsideGoals;
      const nearLeft = px <= PITCH.LEFT + 48 && dx < -20 && outsideGoals;

      let wallSide = null;
      let hit = null;

      if (nearRight) {
        wallSide = 'right';
        const t = (PITCH.RIGHT - bx) / dx;
        hit = { x: PITCH.RIGHT, y: clamp(by + dy * t, PITCH.TOP + 12, PITCH.BOTTOM - 12) };
      } else if (nearTop) {
        wallSide = 'top';
        const t = (PITCH.TOP - by) / dy;
        hit = { x: clamp(bx + dx * t, PITCH.LEFT + 12, PITCH.RIGHT - 12), y: PITCH.TOP };
      } else if (nearBottom) {
        wallSide = 'bottom';
        const t = (PITCH.BOTTOM - by) / dy;
        hit = { x: clamp(bx + dx * t, PITCH.LEFT + 12, PITCH.RIGHT - 12), y: PITCH.BOTTOM };
      } else if (nearLeft) {
        wallSide = 'left';
        const t = (PITCH.LEFT - bx) / dx;
        hit = { x: PITCH.LEFT, y: clamp(by + dy * t, PITCH.TOP + 12, PITCH.BOTTOM - 12) };
      }

      if (wallSide && hit) {
        // Compute physical reflection vector
        const inDx = hit.x - bx;
        const inDy = hit.y - by;
        const inLen = Math.hypot(inDx, inDy) || 1;
        let rx = inDx / inLen;
        let ry = inDy / inLen;
        if (wallSide === 'top' || wallSide === 'bottom') {
          ry = -ry;
        } else {
          rx = -rx;
        }
        const bounceLen = 175;
        const finalX = clamp(hit.x + rx * bounceLen, PITCH.LEFT + 22, PITCH.RIGHT - 22);
        const finalY = clamp(hit.y + ry * bounceLen, PITCH.TOP + 22, PITCH.BOTTOM - 22);

        return {
          startX: bx,
          startY: by,
          targetX: px,
          targetY: py,
          rawDist,
          passType: this.passType,
          isWallBounce: true,
          wallSide,
          wallHit: hit,
          finalX,
          finalY
        };
      }

      const clampedX = clamp(px, PITCH.LEFT - 24, PITCH.RIGHT + 24);
      const clampedY = clamp(py, PITCH.TOP + 10, PITCH.BOTTOM - 10);
      return {
        startX: bx,
        startY: by,
        targetX: clampedX,
        targetY: clampedY,
        rawDist,
        passType: this.passType,
        isWallBounce: false,
        wallSide: null,
        wallHit: null,
        finalX: clampedX,
        finalY: clampedY
      };
    }

    renderDragPreview(traj) {
      if (!this.previewGroup) return;
      this.previewGroup.innerHTML = '';

      if (traj.rawDist < 28) {
        if (this.dragReadout) this.dragReadout.textContent = 'Arrastrá más lejos para pasar';
        return;
      }

      const isLob = traj.passType === 'lob';

      if (traj.isWallBounce) {
        const stroke1 = isLob ? '#c084fc' : '#38bdf8';
        el('line', {
          x1: traj.startX,
          y1: traj.startY,
          x2: traj.wallHit.x,
          y2: traj.wallHit.y,
          stroke: stroke1,
          'stroke-width': 4,
          'stroke-dasharray': '8 5',
          filter: 'url(#glow-cyan)'
        }, this.previewGroup);

        el('circle', {
          cx: traj.wallHit.x,
          cy: traj.wallHit.y,
          r: 10,
          fill: 'rgba(56,189,248,0.35)',
          stroke: '#fbbf24',
          'stroke-width': 2.5
        }, this.previewGroup);

        el('line', {
          x1: traj.wallHit.x,
          y1: traj.wallHit.y,
          x2: traj.finalX,
          y2: traj.finalY,
          stroke: isLob ? '#c084fc' : '#fbbf24',
          'stroke-width': 4,
          'stroke-dasharray': '9 5',
          'marker-end': isLob ? 'url(#arrow-violet)' : 'url(#arrow-gold)',
          filter: 'url(#glow-gold)'
        }, this.previewGroup);

        el('circle', {
          cx: traj.finalX,
          cy: traj.finalY,
          r: 11,
          fill: isLob ? 'rgba(192,132,252,0.28)' : 'rgba(251,191,36,0.28)',
          stroke: isLob ? '#c084fc' : '#fbbf24',
          'stroke-width': 2
        }, this.previewGroup);

        if (this.dragReadout) {
          this.dragReadout.textContent = isLob
            ? '🏐🧱 Rebote aéreo en pared — Soltá para patear'
            : '🧱 Rebote en pared — Soltá para patear';
        }
      } else if (isLob) {
        // Curved aerial volley arc preview!
        const mx = (traj.startX + traj.finalX) / 2;
        const lift = clamp(traj.rawDist * 0.34, 42, 115);
        const my = (traj.startY + traj.finalY) / 2 - lift;

        // Ground shadow reference line
        el('line', {
          x1: traj.startX,
          y1: traj.startY,
          x2: traj.finalX,
          y2: traj.finalY,
          stroke: 'rgba(192,132,252,0.25)',
          'stroke-width': 2,
          'stroke-dasharray': '4 6'
        }, this.previewGroup);

        // Elevated arc
        el('path', {
          d: `M ${traj.startX} ${traj.startY} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${traj.finalX} ${traj.finalY}`,
          fill: 'none',
          stroke: '#c084fc',
          'stroke-width': 4.2,
          'stroke-dasharray': '10 6',
          'marker-end': 'url(#arrow-violet)',
          filter: 'url(#glow-cyan)'
        }, this.previewGroup);

        el('circle', {
          cx: traj.finalX,
          cy: traj.finalY,
          r: 14,
          fill: 'rgba(192,132,252,0.22)',
          stroke: '#c084fc',
          'stroke-width': 2.2,
          'stroke-dasharray': '4 3'
        }, this.previewGroup);

        if (this.dragReadout) {
          const isOwnGoal = traj.finalX <= 165 && traj.finalY >= 195 && traj.finalY <= 425;
          this.dragReadout.textContent = isOwnGoal
            ? '⚠️ ¿Globo a tu propio arco?!'
            : '🏐 Pase elevado / Volea — Soltá para centrar';
        }
      } else {
        el('line', {
          x1: traj.startX,
          y1: traj.startY,
          x2: traj.finalX,
          y2: traj.finalY,
          stroke: '#fbbf24',
          'stroke-width': 4,
          'stroke-dasharray': '9 5',
          'marker-end': 'url(#arrow-gold)',
          filter: 'url(#glow-gold)'
        }, this.previewGroup);

        el('circle', {
          cx: traj.finalX,
          cy: traj.finalY,
          r: 12,
          fill: 'rgba(255,255,255,0.22)',
          stroke: '#fbbf24',
          'stroke-width': 2.2
        }, this.previewGroup);

        if (this.dragReadout) {
          const isGoalShot = traj.finalX >= PITCH.RIGHT - 35 && traj.finalY >= PITCH.GOAL_TOP && traj.finalY <= PITCH.GOAL_BOTTOM;
          const isOwnGoal = traj.finalX <= 165 && traj.finalY >= 195 && traj.finalY <= 425;
          if (isOwnGoal) {
            this.dragReadout.textContent = '⚠️ ¿Pateás a tu propio arco?!';
          } else if (isGoalShot) {
            this.dragReadout.textContent = '🥅 Tiro al arco — Soltá para patear';
          } else {
            this.dragReadout.textContent = '⚽ Pase raso — Soltá para pasar';
          }
        }
      }
    }

    bindDragEvents() {
      const onDown = (e) => {
        if ((this.interactionMode !== 'drag' && this.interactionMode !== 'position') || this.animPlaying) return;
        e.preventDefault();
        this.isDragging = true;
        this.activePointerId = e.pointerId;
        if (this.svg.setPointerCapture) {
          try { this.svg.setPointerCapture(e.pointerId); } catch (_) {}
        }
        const pt = this.clientToSvg(e.clientX, e.clientY);
        if (this.interactionMode === 'drag') {
          this.currentDrop = this.computeDragTrajectory(this.ballState.x, this.ballState.y, pt.x, pt.y);
          this.renderDragPreview(this.currentDrop);
        } else {
          this.currentPosDrop = this.computePositionDrop(pt.x, pt.y);
          this.renderPositionPreview(this.currentPosDrop);
        }
      };

      const onMove = (e) => {
        if (!this.isDragging || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        const pt = this.clientToSvg(e.clientX, e.clientY);
        if (this.interactionMode === 'drag') {
          this.currentDrop = this.computeDragTrajectory(this.ballState.x, this.ballState.y, pt.x, pt.y);
          this.renderDragPreview(this.currentDrop);
        } else if (this.interactionMode === 'position') {
          this.currentPosDrop = this.computePositionDrop(pt.x, pt.y);
          this.renderPositionPreview(this.currentPosDrop);
        }
      };

      const onUp = (e) => {
        if (!this.isDragging || e.pointerId !== this.activePointerId) return;
        e.preventDefault();
        this.isDragging = false;
        this.activePointerId = null;
        if (this.svg.releasePointerCapture) {
          try { this.svg.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        this.clearOptionPreview();

        if (this.interactionMode === 'drag') {
          const drop = this.currentDrop;
          this.currentDrop = null;
          if (!drop || drop.rawDist < 34) {
            if (this.dragReadout) this.dragReadout.textContent = 'Arrastrá la pelota hacia tu destino';
            return;
          }
          if (this.onDragDrop) this.onDragDrop(drop);
        } else if (this.interactionMode === 'position') {
          const posDrop = this.currentPosDrop;
          this.currentPosDrop = null;
          if (!posDrop || posDrop.rawDist < 16) {
            if (this.dragReadout) this.dragReadout.textContent = 'Arrastrá o tocá en la cancha donde te querés parar';
            return;
          }
          if (this.onPositionDrop) this.onPositionDrop(posDrop);
        }
      };

      this.svg.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp, { passive: false });
      window.addEventListener('pointercancel', onUp, { passive: false });
    }
  }

  window.RematchPitchEngine = PitchEngine;
})();
