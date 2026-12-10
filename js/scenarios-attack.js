(function () {
  'use strict';

  function dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function pointToSegDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return dist(px, py, x1, y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return dist(px, py, x1 + t * dx, y1 + t * dy);
  }

  const ATTACK_SCENARIOS = [
    /* =====================================================================
       ATAQUE 1 — MOVE PLAYER (Triángulo de pase)
       Franchuta tiene la pelota presionado arriba; vos sos Cacatua tapado
       detrás de un rival. Tenés que moverte para abrir una línea de pase.
       ===================================================================== */
    {
      id: 'atk-1-passing-triangle',
      number: 1,
      mode: 'position',
      role: 'MEDIOCAMPO · SIN PELOTA',
      roleCategory: 'Desmarque y Triángulos',
      validCount: 2,
      title: 'Compañero encerrado en la banda',
      prompt: 'Sos <strong>Cacatua</strong> (sin pelota). <strong>Franchuta</strong> está encerrado en banda izquierda y <strong>Nanzissmo</strong> se interpone entre ustedes. <strong>Arrastrá tu personaje</strong> para posicionarte en la jugada.',
      positionHint: 'Arrastrá tu ícono hacia el espacio libre donde Franchuta pueda pasártela sin que la corten.',
      actorId: 'cacatua',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 350, y: 315 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 545, y: 120 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 675, y: 245, isActor: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 780, y: 270 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 585, y: 125 },
        { id: 'bad_carlos', name: 'BAD_Carlos', avatar: 'bad', team: 'enemy', x: 515, y: 165 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 625, y: 195 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 745, y: 295 }
      ],
      ball: { x: 556, y: 126 },
      zones: [],
      guides: [],
      evaluatePosition(pos) {
        const sx = 675;
        const sy = 245;
        const px = pos.x;
        const py = pos.y;
        const fx = 556;
        const fy = 126;

        // Check if player ran right on top of Franchuta (crowding teammate!)
        if (dist(px, py, 545, 120) < 92) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'crowder', label: '🧲 Se Pegó al Compañero', type: 'bad' },
            feedbackTitle: 'Te le pegaste encima a Franchuta',
            banter: 'En vez de abrir la cancha, trajiste tu propia marca encima de Franchuta. Entre ElNene, BAD_Carlos y Nanzissmo les hicieron un 3v2 y la robaron.',
            lesson: 'Si tu compañero está presionado, NUNCA corras encima de él: abrite en diagonal para estirar la defensa y ofrecer un triángulo de pase limpio.',
            animation: {
              duration: 2.7,
              tracks: {
                cacatua: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.9, x: px, y: py }
                ],
                nanzissmo: [
                  { t: 0, x: 625, y: 195 },
                  { t: 0.95, x: 575, y: 155 }
                ],
                ball: [
                  { t: 0, x: fx, y: fy, z: 0 },
                  { t: 1.0, x: 570, y: 145, z: 0 },
                  { t: 2.1, x: 365, y: 215, z: 0 }
                ],
                elnene: [
                  { t: 0, x: 585, y: 125 },
                  { t: 1.0, x: 570, y: 142 },
                  { t: 2.1, x: 380, y: 215 }
                ]
              },
              events: [
                { t: 0.95, type: 'block', x: 570, y: 145 },
                { t: 1.0, type: 'bubble', actorId: 'franchuta', text: '¡Me trajiste más marcas encima!', duration: 1.6 },
                { t: 2.1, type: 'fail' },
                { t: 2.1, type: 'banner', text: 'AMONTONADOS · ROBO RIVAL', style: 'bad' }
              ]
            }
          };
        }

        // Check if line from Franchuta to new position is still blocked by Nanzissmo or ElNene or BAD_Carlos
        const blockedByNanz = pointToSegDist(625, 195, fx, fy, px, py) < 42;
        const blockedByElnene = pointToSegDist(585, 125, fx, fy, px, py) < 34;
        const blockedByCarlos = pointToSegDist(515, 165, fx, fy, px, py) < 38;

        // Good Option 1: Open central-bottom / opposite lane triangle! (x: 470..830, y: 300..535, not blocked)
        const goodOpenTriangle =
          !blockedByNanz &&
          !blockedByCarlos &&
          px >= 455 &&
          px <= 845 &&
          py >= 305 &&
          py <= 540;

        // Good Option 2: Wide right-up / behind ElNene along the top-right wall channel! (x: 685..865, y: 65..175, not blocked by ElNene)
        const goodTopChannel =
          !blockedByElnene &&
          !blockedByNanz &&
          px >= 675 &&
          px <= 865 &&
          py >= 65 &&
          py <= 185;

        if (goodOpenTriangle || goodTopChannel) {
          return {
            verdict: 'good',
            badgeTag: { id: 'triangle-pro', label: '📐 Maestro del Triángulo', type: 'good' },
            feedbackTitle: '¡Desmarque limpio! Abriste la línea de pase',
            banter: 'Saliste de la sombra de Nanzissmo, recibiste completamente solo con toda la cancha de frente y habilitaste el gol de 107th.',
            lesson: 'Jugar sin pelota es la mitad de Rematch: si ves a un rival entre vos y el dueño de la pelota, movete 10 metros hacia el espacio abierto para crear el triángulo de pase.',
            animation: {
              duration: 3.1,
              tracks: {
                cacatua: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.9, x: px, y: py },
                  { t: 1.85, x: Math.min(810, px + 55), y: py > 310 ? py - 35 : py + 45 }
                ],
                ball: [
                  { t: 0, x: fx, y: fy, z: 0 },
                  { t: 0.85, x: fx, y: fy, z: 0 },
                  { t: 1.45, x: px, y: py, z: 0 },
                  { t: 2.05, x: 805, y: 280, z: 0 },
                  { t: 2.6, x: 948, y: 332, z: 0.1 }
                ],
                neo: [
                  { t: 0, x: 780, y: 270 },
                  { t: 2.05, x: 805, y: 280 }
                ],
                bad_gk: [
                  { t: 0, x: 892, y: 310 },
                  { t: 2.6, x: 892, y: 332 }
                ]
              },
              events: [
                { t: 0.88, type: 'kick', x: fx, y: fy },
                { t: 0.92, type: 'bubble', actorId: 'franchuta', text: '¡Buen desmarque Cacatua!', duration: 1.3 },
                { t: 1.48, type: 'kick', x: px, y: py },
                { t: 2.06, type: 'shot', x: 805, y: 280 },
                { t: 2.1, type: 'bubble', actorId: 'neo', text: '¡Triangulación de manual! 🔥', duration: 1.5 },
                { t: 2.6, type: 'goal', x: 948, y: 332 },
                { t: 2.6, type: 'banner', text: '¡TRIÁNGULO PERFECTO + GOL!', style: 'good' }
              ]
            }
          };
        }

        // Ran way too far back into own half (abandoning the attack)
        if (px < 420) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'hide-and-seek', label: '🙈 Escondido del Pase', type: 'bad' },
            feedbackTitle: 'Te fuiste demasiado atrás y dejaste solo a Franchuta',
            banter: 'Zoto ya cubría atrás: te fuiste hasta tu propia área sin ofrecer pase ofensivo y a Franchuta se la sacaron entre tres.',
            lesson: 'No abandones el triángulo ofensivo si ya hay un compañero cubriendo atrás. Buscá el carril libre del medio o la banda opuesta para seguir atacando.',
            animation: {
              duration: 2.5,
              tracks: {
                cacatua: [
                  { t: 0, x: sx, y: sy },
                  { t: 1.0, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: fx, y: fy, z: 0 },
                  { t: 1.15, x: 572, y: 132, z: 0 },
                  { t: 2.0, x: 420, y: 170, z: 0 }
                ],
                elnene: [
                  { t: 0, x: 585, y: 125 },
                  { t: 1.15, x: 572, y: 132 },
                  { t: 2.0, x: 435, y: 170 }
                ]
              },
              events: [
                { t: 1.15, type: 'block', x: 572, y: 132 },
                { t: 1.2, type: 'bubble', actorId: 'franchuta', text: '¡Me dejaste sin pase!', duration: 1.5 },
                { t: 2.0, type: 'fail' },
                { t: 2.0, type: 'banner', text: 'SIN OPCIÓN DE PASE', style: 'bad' }
              ]
            }
          };
        }

        // Stayed shadowed behind Nanzissmo / blocked lane
        return {
          verdict: 'bad',
          badgeTag: { id: 'shadow-marked', label: '👤 Tapado por la Marca', type: 'bad' },
          feedbackTitle: 'Seguiste en la sombra de la marca rival',
          banter: 'Franchuta intentó dártela pero el rival seguía justo en el medio de la línea de pase y la cortó sin despeinarse.',
          lesson: 'Para desmarcarte de verdad tenés que mirar la línea imaginaria entre el portador y vos: si hay un rival en el medio, abrite hacia el espacio vacío abajo o por banda.',
          animation: {
            duration: 2.5,
            tracks: {
              cacatua: [
                { t: 0, x: sx, y: sy },
                { t: 0.85, x: px, y: py }
              ],
              ball: [
                { t: 0, x: fx, y: fy, z: 0 },
                { t: 0.85, x: fx, y: fy, z: 0 },
                { t: 1.35, x: 622, y: 195, z: 0 },
                { t: 2.1, x: 420, y: 245, z: 0 }
              ],
              nanzissmo: [
                { t: 0, x: 625, y: 195 },
                { t: 1.35, x: 622, y: 195 },
                { t: 2.1, x: 435, y: 245 }
              ]
            },
            events: [
              { t: 0.85, type: 'kick', x: fx, y: fy },
              { t: 1.35, type: 'block', x: 622, y: 195 },
              { t: 1.4, type: 'bubble', actorId: 'nanzissmo', text: 'Gracias, me la tiró a mí 😎', duration: 1.5 },
              { t: 2.05, type: 'fail' },
              { t: 2.05, type: 'banner', text: 'LÍNEA DE PASE TAPADA', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ATAQUE 2 — DECISION (2 pro / 2 malas)
       Desborde por banda derecha: BAD_Juan detrás de Franchuta, Zoto detrás
       de VerduraGamer, Nova recibiendo pase de Zoto seguido por Nxzf, y si
       la recibe Nova, Franchuta baja inteligentemente a cubrir defensa!
       ===================================================================== */
    {
      id: 'atk-2-backboard-bait',
      number: 2,
      mode: 'choice',
      role: 'EXTREMO · ATAQUE',
      roleCategory: 'Lectura Ofensiva',
      validCount: 2,
      title: 'Desborde por banda derecha',
      prompt: 'Sos <strong>Neo</strong> llegando por banda derecha. <strong>Franchuta</strong> está en el área con <strong>BAD_Juan</strong> detrás, <strong>Zoto</strong> aparece detrás de <strong>VerduraGamer</strong> y <strong>Nova</strong> se suma por arriba seguido por <strong>Nxzf</strong>.',
      actorId: 'neo',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 840, y: 470, isActor: true },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 792, y: 315 },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 716, y: 382 },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 645, y: 215 },
        // Rivals (ningún defensa pegado a la pared; BAD_Juan detrás de Franchuta, VerduraGamer delante de Zoto, Nxzf siguiendo a Nova)
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 896, y: 295, isGK: true },
        { id: 'bad_juan', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 842, y: 282 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 775, y: 412 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 585, y: 198 },
        { id: 'bl_rin', name: 'BL_Rin', avatar: 'bluelock', team: 'enemy', x: 525, y: 355 }
      ],
      ball: { x: 850, y: 455 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Forzar un pelotazo alto a la pared del fondo',
          sub: 'Buscar el rebote aéreo al segundo palo aunque BAD_Juan cubra atrás.',
          verdict: 'bad',
          badgeTag: { id: 'autopilot-wall', label: '🤖 Piloto Automático de Pared', type: 'bad' },
          preview: [{ type: 'arc', from: [850, 455], to: [926, 215] }],
          feedbackTitle: 'BAD_Juan y Maquina Agricola anticiparon el rebote',
          banter: 'Como BAD_Juan estaba perfilado detrás de Franchuta, leyó el globo contra la pared y despejó sin problemas junto al arquero.',
          lesson: 'Cuando el defensor ya está cubriendo la espalda del 9 cerca del arco, un rebote alto predecible le cae directo a él. Buscá el pase al pie o la descarga atrás.',
          animation: {
            duration: 2.7,
            tracks: {
              ball: [
                { t: 0, x: 850, y: 455, z: 0 },
                { t: 0.72, x: 926, y: 218, z: 0.85 },
                { t: 1.25, x: 858, y: 255, z: 0.25 },
                { t: 2.2, x: 560, y: 245, z: 0.35 }
              ],
              bad_juan: [
                { t: 0, x: 842, y: 282 },
                { t: 1.25, x: 858, y: 255 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 850, y: 455 },
              { t: 0.72, type: 'wall', x: 926, y: 218 },
              { t: 1.25, type: 'block', x: 858, y: 255 },
              { t: 1.3, type: 'bubble', actorId: 'bad_juan', text: 'Re leída esa pared 😎', duration: 1.5 },
              { t: 2.1, type: 'fail' },
              { t: 2.1, type: 'banner', text: 'PARED ANTICIPADA', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Pase raso filtrado al pie de Franchuta por delante de BAD_Juan',
          sub: 'Aprovechás que BAD_Juan está detrás y se la ponés rápida al pie.',
          verdict: 'good',
          badgeTag: { id: 'mixup-king', label: '🎭 Rey del Pase Filtrado', type: 'good' },
          preview: [{ type: 'line', from: [850, 455], to: [792, 315] }],
          feedbackTitle: '¡Pase raso perfecto! Franchuta giró y la clavó',
          banter: 'Al estar BAD_Juan detrás, el pase raso al pie dejó a Franchuta con cuerpo ganado. Giró en una baldosa y rompió el arco.',
          lesson: 'Cuando el defensor marca desde atrás cubriendo la espalda, el pase tenso y raso al pie permite al 9 aguantar y definir antes de que lo alcancen.',
          animation: {
            duration: 2.8,
            tracks: {
              ball: [
                { t: 0, x: 850, y: 455, z: 0 },
                { t: 0.75, x: 794, y: 315, z: 0 },
                { t: 1.45, x: 948, y: 345, z: 0.08 }
              ],
              franchuta: [
                { t: 0, x: 792, y: 315 },
                { t: 0.75, x: 794, y: 315 }
              ],
              bad_juan: [
                { t: 0, x: 842, y: 282 },
                { t: 1.2, x: 822, y: 302 }
              ],
              maquina: [
                { t: 0, x: 896, y: 295 },
                { t: 1.45, x: 896, y: 328 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 850, y: 455 },
              { t: 0.76, type: 'shot', x: 794, y: 315 },
              { t: 0.8, type: 'bubble', actorId: 'franchuta', text: '¡Al pie y adentro! 🐐', duration: 1.5 },
              { t: 1.45, type: 'goal', x: 948, y: 345 },
              { t: 1.45, type: 'banner', text: '¡PASE RASO + GOLAZO!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Triangulación atrás con Zoto para habilitar a Nova',
          sub: 'Descargás con Zoto que gira y toca para Nova entrando por el centro.',
          verdict: 'good',
          badgeTag: { id: 'total-football', label: '🔄 Rotación Total 107th', type: 'good' },
          preview: [
            { type: 'line', from: [850, 455], to: [716, 382] },
            { type: 'line', from: [716, 382], to: [715, 255] }
          ],
          feedbackTitle: '¡Triangulación de lujo y Franchuta bajó a cubrir atrás!',
          banter: 'Zoto se despegó de VerduraGamer, le filtró la bocha a Nova (que le sacó dos metros a Nxzf) y encima Franchuta bajó inteligentemente a cubrir la defensa mientras Nova la clavaba.',
          lesson: 'Descargar atrás para activar al compañero que llega de frente rompe la marca, y cuando un volante como Nova sube a definir, el delantero rota atrás para no regalar la contra.',
          animation: {
            duration: 3.3,
            tracks: {
              ball: [
                { t: 0, x: 850, y: 455, z: 0 },
                { t: 0.72, x: 716, y: 382, z: 0 },
                { t: 1.45, x: 735, y: 255, z: 0 },
                { t: 2.15, x: 948, y: 272, z: 0.1 }
              ],
              zoto: [
                { t: 0, x: 716, y: 382 },
                { t: 0.72, x: 714, y: 378 }
              ],
              nova: [
                { t: 0, x: 645, y: 215 },
                { t: 1.45, x: 735, y: 255 },
                { t: 2.2, x: 760, y: 265 }
              ],
              nxzf: [
                { t: 0, x: 585, y: 198 },
                { t: 1.55, x: 675, y: 242 }
              ],
              // Franchuta drops back smartly to cover defense so 107th isn't exposed!
              franchuta: [
                { t: 0, x: 792, y: 315 },
                { t: 1.3, x: 660, y: 335 },
                { t: 2.5, x: 535, y: 315 }
              ],
              maquina: [
                { t: 0, x: 896, y: 295 },
                { t: 2.15, x: 896, y: 278 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 850, y: 455 },
              { t: 0.74, type: 'kick', x: 716, y: 382 },
              { t: 0.78, type: 'bubble', actorId: 'zoto', text: '¡Toma Nova!', duration: 1.1 },
              { t: 1.35, type: 'bubble', actorId: 'franchuta', text: 'Bajo a cubrir atrás 🐐🛡️', duration: 1.6 },
              { t: 1.46, type: 'shot', x: 735, y: 255 },
              { t: 1.52, type: 'bubble', actorId: 'nova', text: '¡Fantasmeado Nxzf! 👻🔥', duration: 1.5 },
              { t: 2.15, type: 'goal', x: 948, y: 272 },
              { t: 2.15, type: 'banner', text: '¡TRIANGULACIÓN + ROTACIÓN PRO!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Meterte por la línea de fondo gambeteando hacia el arco',
          sub: 'Intentar pasarle por abajo de las piernas a Maquina Agricola.',
          verdict: 'bad',
          badgeTag: { id: 'zero-angle-ego', label: '📐 Enamorado de la Línea', type: 'bad' },
          preview: [{ type: 'zigzag', from: [850, 455], to: [905, 325] }],
          feedbackTitle: 'Sin ángulo y te la manoteó el arquero',
          banter: 'Quisiste hacer la personal pegado a la pared del fondo teniendo pase al pie y descarga atrás. Maquina Agricola se te tiró a los pies.',
          lesson: 'Nunca fuerces una jugada individual sin ángulo cuando tenés opciones claras de pase en el área y en segunda línea.',
          animation: {
            duration: 2.5,
            tracks: {
              neo: [
                { t: 0, x: 840, y: 470 },
                { t: 1.0, x: 892, y: 340 }
              ],
              ball: [
                { t: 0, x: 850, y: 455, z: 0 },
                { t: 1.0, x: 898, y: 325, z: 0 },
                { t: 1.8, x: 880, y: 295, z: 0 }
              ],
              maquina: [
                { t: 0, x: 896, y: 295 },
                { t: 1.0, x: 898, y: 322 }
              ]
            },
            events: [
              { t: 1.0, type: 'block', x: 898, y: 325 },
              { t: 1.05, type: 'bubble', actorId: 'maquina', text: 'Mía papá 🚜🧤', duration: 1.4 },
              { t: 1.4, type: 'bubble', actorId: 'franchuta', text: '¡Estábamos libres!', duration: 1.4 },
              { t: 1.9, type: 'fail' },
              { t: 1.9, type: 'banner', text: 'ROBO DEL ARQUERO', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ATAQUE 3 — INTERACTIVE DRAG-TO-PASS (Saque Inicial real de Rematch!)
       En Rematch el del círculo central hace automáticamente el pase atrás
       y recién el de atrás (Zoto) puede jugar cuando recibe la pelota.
       ===================================================================== */
    {
      id: 'atk-3-kickoff-drag',
      number: 3,
      mode: 'drag',
      role: 'MEDIOCAMPO · SAQUE INICIAL',
      roleCategory: 'Visión y Salida',
      validCount: 3,
      title: 'Saque inicial',
      prompt: '<strong>Octa</strong> acaba de hacer el pase automático del saque inicial hacia atrás y recién arranca el partido. Sos <strong>Zoto</strong> con la primera pelota mientras <strong>Nxzf</strong> y <strong>BL_Isagi</strong> salen a presionar. <strong>Arrastrá la pelota</strong> para empezar la jugada.',
      dragHint: 'Elegí Raso/Pared o Elevado/Volea y arrastrá la bocha desde Zoto.',
      actorId: 'zoto',
      players: [
        // 107th
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 355, y: 310, isActor: true },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 500, y: 310 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 550, y: 505 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 565, y: 118 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Goku', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 562, y: 278 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 565, y: 348 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 705, y: 215 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 705, y: 405 }
      ],
      ball: { x: 374, y: 310 },
      intro: {
        // Real Rematch automatic kickoff: nobody moves until Octa automatically passes back to Zoto!
        duration: 1.35,
        tracks: {
          ball: [
            { t: 0, x: 500, y: 310, z: 0 },
            { t: 0.45, x: 500, y: 310, z: 0 },
            { t: 1.25, x: 374, y: 310, z: 0 },
            { t: 1.35, x: 374, y: 310, z: 0 }
          ],
          nova: [{ t: 0, x: 112, y: 310 }, { t: 1.35, x: 112, y: 310 }],
          zoto: [{ t: 0, x: 355, y: 310 }, { t: 1.35, x: 355, y: 310 }],
          octa: [{ t: 0, x: 500, y: 310 }, { t: 1.35, x: 500, y: 310 }],
          cacatua: [{ t: 0, x: 550, y: 505 }, { t: 1.35, x: 550, y: 505 }],
          franchuta: [{ t: 0, x: 565, y: 118 }, { t: 1.35, x: 565, y: 118 }],
          bad_gk: [{ t: 0, x: 892, y: 310 }, { t: 1.35, x: 892, y: 310 }],
          nxzf: [{ t: 0, x: 562, y: 278 }, { t: 1.35, x: 562, y: 278 }],
          bl_isagi: [{ t: 0, x: 565, y: 348 }, { t: 1.35, x: 565, y: 348 }],
          nanzissmo: [{ t: 0, x: 705, y: 215 }, { t: 1.35, x: 705, y: 215 }],
          elnene: [{ t: 0, x: 705, y: 405 }, { t: 1.35, x: 705, y: 405 }]
        },
        events: [
          { t: 0.12, type: 'whistle' },
          { t: 0.45, type: 'kick', x: 500, y: 310 }
        ]
      },
      zones: [],
      guides: [],
      evaluateDrop(drop) {
        const bx = 374;
        const by = 310;
        const isLob = drop.passType === 'lob';

        // 0. Own goal kickoff disaster!
        if (!drop.isWallBounce && drop.finalX <= 165 && drop.finalY >= 195 && drop.finalY <= 425) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'kickoff-owngoal', label: '🤦‍♂️ Autogol en 2 Segundos', type: 'bad' },
            feedbackTitle: '¡Récord mundial de autogol desde el saque!',
            banter: 'Recién te llegó el pase automático del saque y la clavaste en el arco de Nova. Ni 2 segundos duró el empate.',
            lesson: 'Al recibir el pase automático del saque inicial tenés tiempo y bandas abiertas: jugá siempre hacia afuera o adelante con criterio.',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: 200, y: 310, z: isLob ? 0.95 : 0.1 },
                  { t: 1.25, x: 48, y: 310, z: 0.1 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                { t: 0.72, type: 'bubble', actorId: 'nova', text: '¿¡RECIÉN EMPIEZA Y ME HICISTE GOL?! 👻', duration: 1.6 },
                { t: 1.25, type: 'fail', x: 48, y: 310 },
                { t: 1.25, type: 'banner', text: '¡AUTOGOL EN 2 SEGUNDOS!', style: 'bad' }
              ]
            }
          };
        }

        // 0b. Passing further back into own defense with zero immediate pressure ("todo cagón")
        if (drop.finalX < 310) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'kickoff-chicken', label: '🐔 Saque Todo Cagón', type: 'bad' },
            feedbackTitle: 'Recién arranca sin marca encima y la tirás para atrás',
            banter: 'Nadie te estaba tocando todavía y tenías a Franchuta y Cacatua solos por afuera, pero te asustaste y la mandaste para atrás.',
            lesson: 'Tras recibir el saque automático tenés 2 segundos limpios antes de que llegue la presión: aprovechá para abrir a las bandas o lanzar un pase limpio.',
            animation: {
              duration: 2.3,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.95, x: drop.finalX, y: drop.finalY, z: isLob ? 0.7 : 0 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.85, type: 'bubble', actorId: 'franchuta', text: 'Recién empieza cagón, abrí a la banda 🐔', duration: 1.5 },
                { t: 1.6, type: 'fail' },
                { t: 1.6, type: 'banner', text: 'SAQUE DESPERDICIADO ATRÁS', style: 'bad' }
              ]
            }
          };
        }

        // 1. Open wing pass to Cacatua (bottom) or Franchuta (top) — ground, lob, or wall bounce!
        const hitCacatua =
          (drop.finalX >= 455 && drop.finalX <= 740 && drop.finalY >= 430 && drop.finalY <= 565) ||
          (drop.isWallBounce && drop.wallSide === 'bottom' && drop.finalX >= 460);

        const hitFranchuta =
          (drop.finalX >= 465 && drop.finalX <= 750 && drop.finalY >= 55 && drop.finalY <= 195) ||
          (drop.isWallBounce && drop.wallSide === 'top' && drop.finalX >= 460);

        if (hitCacatua || hitFranchuta) {
          const targetId = hitCacatua ? 'cacatua' : 'franchuta';
          const rx = hitCacatua ? Math.max(545, Math.min(675, drop.finalX)) : Math.max(560, Math.min(685, drop.finalX));
          const ry = hitCacatua ? 500 : 122;
          return {
            verdict: 'good',
            badgeTag: { id: 'wing-kickoff', label: '⚡ Apertura Rápida de Saque', type: 'good' },
            feedbackTitle: `¡Apertura limpia a ${hitCacatua ? 'Cacatua' : 'Franchuta'} por banda!`,
            banter: 'Mientras Nxzf y BL_Isagi salieron corriendo al medio, abriste la bocha a la banda desmarcada y 107th arrancó el partido atacando con ventaja.',
            lesson: 'Tras el pase automático de saque, abrir rápido hacia una banda libre (raso, elevado o con pared) rompe de entrada la presión rival.',
            animation: {
              duration: 2.8,
              tracks: {
                ball: drop.isWallBounce
                  ? [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.55, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                      { t: 1.15, x: rx, y: ry, z: 0 },
                      { t: 2.05, x: rx + 135, y: ry + (hitCacatua ? -55 : 55), z: 0 }
                    ]
                  : [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.48, x: (bx + rx) / 2, y: (by + ry) / 2, z: isLob ? 0.9 : 0 },
                      { t: 1.0, x: rx, y: ry, z: 0 },
                      { t: 1.95, x: rx + 135, y: ry + (hitCacatua ? -55 : 55), z: 0 }
                    ],
                [targetId]: [
                  { t: 0, x: hitCacatua ? 550 : 565, y: hitCacatua ? 505 : 118 },
                  { t: 1.05, x: rx, y: ry },
                  { t: 2.0, x: rx + 130, y: ry + (hitCacatua ? -55 : 55) }
                ],
                nxzf: [
                  { t: 0, x: 562, y: 278 },
                  { t: 1.1, x: 455, y: 295 }
                ],
                bl_isagi: [
                  { t: 0, x: 565, y: 348 },
                  { t: 1.1, x: 460, y: 330 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                ...(drop.isWallBounce ? [{ t: 0.55, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
                { t: 1.05, type: 'bubble', actorId: targetId, text: '¡Hermosa apertura! 🔥', duration: 1.4 },
                { t: 2.05, type: 'success' },
                { t: 2.05, type: 'banner', text: '¡SALIDA LIMPIA DE SAQUE!', style: 'good' }
              ]
            }
          };
        }

        // 2. Clean short lay-off back to Octa (who moves slightly away from center press) if player specifically passes near Octa
        if (!drop.isWallBounce && dist(drop.finalX, drop.finalY, 500, 310) <= 58) {
          return {
            verdict: 'good',
            badgeTag: { id: 'kickoff-wallpass', label: '🧠 Pared de Saque', type: 'good' },
            feedbackTitle: '¡Devolución rápida a Octa y apertura!',
            banter: 'Se la devolviste de primera a Octa antes de que cierren Nxzf y BL_Isagi, y Octa abrió cómodo a la banda.',
            lesson: 'Un toque rápido de devolución sirve para atraer al rival y liberar las bandas, siempre que no la estrelles en los que salen a presionar.',
            animation: {
              duration: 2.7,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: 500, y: 305, z: isLob ? 0.35 : 0 },
                  { t: 1.5, x: 645, y: 132, z: 0 }
                ],
                franchuta: [
                  { t: 0, x: 565, y: 118 },
                  { t: 1.5, x: 645, y: 132 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.68, type: 'kick', x: 500, y: 305 },
                { t: 0.72, type: 'bubble', actorId: 'octa', text: '¡Abro arriba!', duration: 1.3 },
                { t: 1.65, type: 'success' },
                { t: 1.65, type: 'banner', text: '¡COMBINACIÓN LIMPIA!', style: 'good' }
              ]
            }
          };
        }

        // 3. Smashing straight forward into Nxzf / BL_Isagi or booting blindly to rival GK!
        const hitFrontPress =
          !isLob &&
          (pointToSegDist(562, 278, bx, by, drop.finalX, drop.finalY) < 42 ||
            pointToSegDist(565, 348, bx, by, drop.finalX, drop.finalY) < 42);

        if (hitFrontPress || drop.finalX >= 720) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'kickoff-gift', label: '🎁 Regalador de Saques', type: 'bad' },
            feedbackTitle: hitFrontPress ? 'Se la estrellaste a la presión rival' : 'Pelotazo ciego al arquero rival',
            banter: hitFrontPress
              ? 'Tiraste derecho por el medio donde venían Nxzf y BL_Isagi corriendo. La cortaron al instante y te clavaron contra.'
              : 'Reventaste el primer toque directo a las manos de BAD_Goku. Regalaste la posesión gratis.',
            lesson: 'Nunca regales la primera posesión pateando al bulto del medio. Abrí por afuera hacia Franchuta o Cacatua (por el piso, de volea o con pared).',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: hitFrontPress ? 556 : 875, y: 300, z: isLob ? 0.9 : 0.1 },
                  { t: 1.75, x: hitFrontPress ? 290 : 750, y: 295, z: 0 }
                ],
                nxzf: [
                  { t: 0, x: 562, y: 278 },
                  { t: 0.65, x: 556, y: 298 },
                  { t: 1.75, x: 305, y: 295 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                { t: 0.65, type: 'block', x: hitFrontPress ? 556 : 875, y: 300 },
                { t: 0.72, type: 'bubble', actorId: hitFrontPress ? 'nxzf' : 'bad_gk', text: 'Gracias por el saque 😂', duration: 1.5 },
                { t: 1.85, type: 'fail' },
                { t: 1.85, type: 'banner', text: 'SAQUE REGALADO', style: 'bad' }
              ]
            }
          };
        }

        return {
          verdict: 'bad',
          badgeTag: { id: 'messy-kickoff', label: '🤷 Saque Desordenado', type: 'bad' },
          feedbackTitle: 'Pase impreciso a zona vacía',
          banter: 'Tiraste el primer pase a tierra de nadie y llegaron primero los rivales.',
          lesson: 'Desde el saque inicial buscá siempre una apertura limpia hacia Franchuta o Cacatua por las bandas.',
          animation: {
            duration: 2.2,
            tracks: {
              ball: [
                { t: 0, x: bx, y: by, z: 0 },
                { t: 1.0, x: drop.finalX, y: drop.finalY, z: isLob ? 0.7 : 0 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: bx, y: by },
              { t: 1.5, type: 'fail' },
              { t: 1.5, type: 'banner', text: 'POSESIÓN PERDIDA', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ATAQUE 4 — MOVE PLAYER (Desmarque en el área — no te pegues al 9!)
       ===================================================================== */
    {
      id: 'atk-4-box-spacing',
      number: 4,
      mode: 'position',
      role: 'DELANTERO · SIN PELOTA',
      roleCategory: 'Desmarque y Triángulos',
      validCount: 2,
      title: 'Espaciado en el área',
      prompt: '<strong>Neo</strong> desborda por banda izquierda listo para meter el pase al área. Sos <strong>Franchuta</strong> y estás parado pegado encima de <strong>Cacatua</strong> (un solo defensor los marca a los dos). <strong>Arrastrá tu personaje</strong> al lugar correcto para recibir.',
      positionHint: 'Arrastrá tu ícono para separarte de Cacatua y ofrecer una opción clara de gol.',
      actorId: 'franchuta',
      players: [
        // 107th
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 465, y: 310 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 830, y: 120 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 822, y: 270 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 808, y: 235, isActor: true },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Lucas', avatar: 'bad', team: 'enemy', x: 896, y: 278, isGK: true },
        { id: 'bad_marcos', name: 'BAD_Marcos', avatar: 'bad', team: 'enemy', x: 836, y: 255 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 780, y: 148 },
        { id: 'bl_bachira', name: 'BL_Bachira', avatar: 'bluelock', team: 'enemy', x: 640, y: 225 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 475, y: 280 }
      ],
      ball: { x: 840, y: 130 },
      zones: [],
      guides: [],
      evaluatePosition(pos) {
        const sx = 808;
        const sy = 235;
        const px = pos.x;
        const py = pos.y;

        // Good 1: Back post (segundo palo abajo del área!) -> Volley goal!
        const atBackPost = px >= 775 && px <= 895 && py >= 345 && py <= 465;
        // Good 2: Medialuna / edge of box cutback! -> One-timer goal!
        const atMedialuna = px >= 685 && px <= 780 && py >= 285 && py <= 415;

        if (atBackPost) {
          return {
            verdict: 'good',
            badgeTag: { id: 'backpost-hunter', label: '🏐 Cazador del Segundo Palo', type: 'good' },
            feedbackTitle: '¡Desmarque al segundo palo y golazo de volea!',
            banter: 'Cacatua fijó a BAD_Marcos en el primer palo mientras vos caíste solo atrás. Neo cruzó la pelota por arriba y la clavaste de volea.',
            lesson: 'En el área nunca ocupes el mismo espacio que otro delantero: si uno ataca el primer palo, el otro debe abrirse al segundo palo o a la medialuna.',
            animation: {
              duration: 3.0,
              tracks: {
                franchuta: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.95, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: 840, y: 130, z: 0 },
                  { t: 0.85, x: 840, y: 130, z: 0 },
                  { t: 1.3, x: 875, y: (130 + py) / 2, z: 0.95 },
                  { t: 1.75, x: px, y: py, z: 0.3 },
                  { t: 2.35, x: 948, y: 350, z: 0.15 }
                ],
                bad_gk: [
                  { t: 0, x: 896, y: 278 },
                  { t: 2.35, x: 896, y: 318 }
                ]
              },
              events: [
                { t: 0.86, type: 'kick', x: 840, y: 130 },
                { t: 1.76, type: 'shot', x: px, y: py },
                { t: 1.8, type: 'bubble', actorId: 'franchuta', text: '¡Solo en el 2° palo! 🐐', duration: 1.5 },
                { t: 2.35, type: 'goal', x: 948, y: 350 },
                { t: 2.35, type: 'banner', text: '¡ESPACIADO PRO + GOL DE VOLEA!', style: 'good' }
              ]
            }
          };
        }

        if (atMedialuna) {
          return {
            verdict: 'good',
            badgeTag: { id: 'medialuna-arrival', label: '🎯 Llegada a Medialuna', type: 'good' },
            feedbackTitle: '¡Te abriste a la medialuna y definiste de primera!',
            banter: 'Al salir del amontonamiento, dejaste a BAD_Marcos clavado con Cacatua. Neo te tiró el pase atrás y rompiste el arco.',
            lesson: 'Cuando tu compañero fija al defensor cerca del arco, abrirte hacia la medialuna genera un tiro de frente con todo el arco abierto.',
            animation: {
              duration: 3.0,
              tracks: {
                franchuta: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.9, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: 840, y: 130, z: 0 },
                  { t: 0.85, x: 840, y: 130, z: 0 },
                  { t: 1.55, x: px, y: py, z: 0 },
                  { t: 2.25, x: 948, y: 345, z: 0.1 }
                ]
              },
              events: [
                { t: 0.86, type: 'kick', x: 840, y: 130 },
                { t: 1.56, type: 'shot', x: px, y: py },
                { t: 1.6, type: 'bubble', actorId: 'neo', text: '¡Qué bien te abriste!', duration: 1.4 },
                { t: 2.25, type: 'goal', x: 948, y: 345 },
                { t: 2.25, type: 'banner', text: '¡MEDIALUNA ABIERTA + GOL!', style: 'good' }
              ]
            }
          };
        }

        // Crowded Neo or stayed on top of Cacatua / BAD_Marcos
        const crowded = dist(px, py, 822, 270) < 75 || dist(px, py, 830, 120) < 85;
        return {
          verdict: 'bad',
          badgeTag: { id: 'bad-box-spacing', label: '📦 Estorbando en el Área', type: 'bad' },
          feedbackTitle: crowded ? 'Seguiste amontonado y se estorbaron' : 'Te fuiste fuera de zona de remate',
          banter: crowded
            ? 'Un solo defensor (BAD_Marcos) alcanzó para marcarlos a los dos juntos. Desperdiciaron un centro regalado.'
            : 'Te alejaste tanto del área que Neo no tuvo a quién tirarle el segundo palo ni la medialuna.',
          lesson: 'En ataque hay que ocupar espacios distintos: si Cacatua ya está en el primer palo, tu lugar es el segundo palo (abajo) o la medialuna libre.',
          animation: {
            duration: 2.4,
            tracks: {
              franchuta: [
                { t: 0, x: sx, y: sy },
                { t: 0.9, x: px, y: py }
              ],
              ball: [
                { t: 0, x: 840, y: 130, z: 0 },
                { t: 0.9, x: 840, y: 130, z: 0 },
                { t: 1.45, x: 836, y: 255, z: 0.3 },
                { t: 2.1, x: 650, y: 295, z: 0.2 }
              ]
            },
            events: [
              { t: 0.9, type: 'kick', x: 840, y: 130 },
              { t: 1.45, type: 'block', x: 836, y: 255 },
              { t: 1.5, type: 'bubble', actorId: 'cacatua', text: '¡Abrite al 2° palo o medialuna!', duration: 1.5 },
              { t: 2.0, type: 'fail' },
              { t: 2.0, type: 'banner', text: 'DESPEJADA POR MAL ESPACIADO', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ATAQUE 5 — DECISION (1 pro / 3 malas)
       Gestión de Stamina / Extra Effort en ataque (+ regla no pase atrás cagón)
       ===================================================================== */
    {
      id: 'atk-5-stamina-attack',
      number: 5,
      mode: 'choice',
      role: 'EXTREMO · STAMINA AL 20%',
      roleCategory: 'Gestión de Stamina',
      validCount: 1,
      title: 'Ataque con stamina al 20%',
      prompt: 'Sos <strong>Cacatua</strong> en campo rival con solo <strong>20% de stamina</strong>. <strong>Nanzissmo</strong> te sale de frente, <strong>Zoto</strong> pica libre por arriba y <strong>Neo</strong> espera en el área.',
      actorId: 'cacatua',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 430, y: 320 },
        { id: 'cacatua', name: 'Cacatua (20% ⚡)', avatar: 'cacatua', team: 'ally', x: 610, y: 335, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 660, y: 155 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 780, y: 390 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 675, y: 330 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 565, y: 365 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 765, y: 350 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 525, y: 235 }
      ],
      ball: { x: 632, y: 335 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Quemar tu último Extra Effort intentando gambetear a Nanzissmo',
          sub: 'Meter dos firuletes y tratar de pasarlo en velocidad.',
          verdict: 'bad',
          badgeTag: { id: 'zero-stamina', label: '🪫 Fundido a 0% Stamina', type: 'bad' },
          preview: [{ type: 'zigzag', from: [632, 335], to: [725, 330] }],
          feedbackTitle: 'Te quedaste en 0% stamina y te comió ElNene',
          banter: 'Quemaste el último aire en un amague, quedaste trotando en cámara lenta y entre Nanzissmo y ElNene te la sacaron caminando.',
          lesson: 'Con poca stamina, gambetear es suicidio: te vaciás por completo y ni siquiera podés volver a defender la contra.',
          animation: {
            duration: 2.7,
            tracks: {
              cacatua: [
                { t: 0, x: 610, y: 335 },
                { t: 0.6, x: 652, y: 305 },
                { t: 1.2, x: 668, y: 338 }
              ],
              ball: [
                { t: 0, x: 632, y: 335, z: 0 },
                { t: 0.6, x: 665, y: 305, z: 0.3 },
                { t: 1.2, x: 676, y: 332, z: 0 },
                { t: 2.2, x: 430, y: 310, z: 0 }
              ],
              nanzissmo: [
                { t: 0, x: 675, y: 330 },
                { t: 1.2, x: 676, y: 332 },
                { t: 2.2, x: 445, y: 310 }
              ]
            },
            events: [
              { t: 0.45, type: 'dribble', x: 655, y: 308 },
              { t: 1.2, type: 'block', x: 676, y: 332 },
              { t: 1.25, type: 'bubble', actorId: 'cacatua', text: 'Me quedé sin stamina 🪫', duration: 1.4 },
              { t: 2.1, type: 'fail' },
              { t: 2.1, type: 'banner', text: 'SIN AIRE · CONTRAGOLPE', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Soltar rápido a Zoto libre y recuperar stamina para entrar al área',
          sub: 'La pelota corre por vos: tocás, tomás aire y guardás el pique para el final.',
          verdict: 'good',
          badgeTag: { id: 'stamina-pro', label: '🔋 Economista de Stamina', type: 'good' },
          preview: [{ type: 'line', from: [632, 335], to: [675, 160] }],
          feedbackTitle: '¡Pase inteligente! Recuperaste aire y cerraste la jugada',
          banter: 'Mientras Zoto avanzó por banda y centró para Neo, vos recuperaste stamina sin desgastarte contra Nanzissmo. Golazo de equipo.',
          lesson: 'En Rematch la pelota siempre corre más rápido que vos: cuando te queda poca stamina, soltala rápido para recuperar barra y usar el Extra Effort en el momento decisivo.',
          animation: {
            duration: 3.1,
            tracks: {
              ball: [
                { t: 0, x: 632, y: 335, z: 0 },
                { t: 0.75, x: 678, y: 158, z: 0 },
                { t: 1.5, x: 785, y: 175, z: 0 },
                { t: 2.15, x: 795, y: 382, z: 0.65 },
                { t: 2.68, x: 948, y: 350, z: 0.15 }
              ],
              zoto: [
                { t: 0, x: 660, y: 155 },
                { t: 0.75, x: 678, y: 158 },
                { t: 1.5, x: 785, y: 175 }
              ],
              neo: [
                { t: 0, x: 780, y: 390 },
                { t: 2.15, x: 795, y: 382 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 632, y: 335 },
              { t: 0.78, type: 'bubble', actorId: 'zoto', text: '¡Buena pausa Cacatua!', duration: 1.2 },
              { t: 1.52, type: 'kick', x: 785, y: 175 },
              { t: 2.16, type: 'shot', x: 795, y: 382 },
              { t: 2.2, type: 'bubble', actorId: 'neo', text: '¡Adentro! 🔥', duration: 1.3 },
              { t: 2.68, type: 'goal', x: 948, y: 350 },
              { t: 2.68, type: 'banner', text: '¡STAMINA PRO + GOLAZO!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Tirarla atrás hasta tu arquero Octa desde campo rival',
          sub: 'Volver 50 metros atrás para "asegurar la posesión".',
          verdict: 'bad',
          badgeTag: { id: 'midfield-chicken', label: '🐔 Pase Atrás desde Campo Rival', type: 'bad' },
          preview: [{ type: 'line', from: [632, 335], to: [130, 310] }],
          feedbackTitle: 'Desde campo rival volver al arquero es de cagón',
          banter: 'Tenías a Zoto completamente solo arriba y mandaste la pelota 50 metros atrás hasta Octa. Mataste todo el ataque.',
          lesson: 'Pasarla atrás al arquero SOLO sirve en tu primer tercio cuando estás asfixiado. Si ya pasaste mitad de cancha y tenés opciones adelante, ¡jugá para adelante!',
          animation: {
            duration: 2.5,
            tracks: {
              ball: [
                { t: 0, x: 632, y: 335, z: 0 },
                { t: 1.3, x: 132, y: 310, z: 0 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 632, y: 335 },
              { t: 0.9, type: 'bubble', actorId: 'zoto', text: '¿¡Para atrás estando en ataque cagón?! 🐔', duration: 1.6 },
              { t: 1.35, type: 'bubble', actorId: 'octa', text: '¿Por qué me la tirás desde ahí?', duration: 1.4 },
              { t: 1.9, type: 'fail' },
              { t: 1.9, type: 'banner', text: 'ATAQUE MATADO AL PEDO', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Patear sin aire desde 35 metros',
          sub: '"Le pego así nomás antes de quedarme sin piernas."',
          verdict: 'bad',
          badgeTag: { id: 'weak-shot', label: '🪶 Tiro Masita', type: 'bad' },
          preview: [{ type: 'line', from: [632, 335], to: [890, 310] }],
          feedbackTitle: 'Salió una masita a las manos del arquero',
          banter: 'Sin ángulo ni potencia le regalaste un pase suave a BAD_Portero mientras Zoto te pedía la bocha solo.',
          lesson: 'Si no tenés piernas para encarar, un pase simple a un compañero con stamina vale diez veces más que un tiro forzado de lejos.',
          animation: {
            duration: 2.4,
            tracks: {
              ball: [
                { t: 0, x: 632, y: 335, z: 0 },
                { t: 1.25, x: 885, y: 310, z: 0.1 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 632, y: 335 },
              { t: 1.25, type: 'block', x: 885, y: 310 },
              { t: 1.3, type: 'bubble', actorId: 'bad_gk', text: 'Gracias por la masita 🧤', duration: 1.4 },
              { t: 1.85, type: 'fail' },
              { t: 1.85, type: 'banner', text: 'REGALO AL ARQUERO', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ATAQUE 6 — INTERACTIVE DRAG-TO-PASS (Distribución rápida del Arquero)
       ===================================================================== */
    {
      id: 'atk-6-gk-distribution',
      number: 6,
      mode: 'drag',
      role: 'ARQUERO · CONTRAATAQUE',
      roleCategory: 'Distribución Rápida',
      validCount: 3,
      title: 'Salida del arquero tras atajar',
      prompt: 'Sos <strong>Octa</strong> (Arquero) y acabás de atajar un tiro. Los rivales quedaron mal parados: <strong>Arrastrá la pelota</strong> para sacar la contra limpia (Raso/Pared o Elevado/Volea).',
      dragHint: 'Elegí Raso/Pared o Elevado/Volea y arrastrá la bocha para iniciar el contraataque.',
      actorId: 'octa',
      players: [
        // 107th
        { id: 'octa', name: 'Octa (GK)', avatar: 'octa', team: 'ally', x: 130, y: 310, isGK: true, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 385, y: 505 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 620, y: 495 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 645, y: 125 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 465, y: 315 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 310, y: 295 },
        { id: 'bl_rin', name: 'BL_Rin', avatar: 'bluelock', team: 'enemy', x: 350, y: 205 },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 490, y: 290 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 525, y: 355 }
      ],
      ball: { x: 152, y: 310 },
      intro: {
        duration: 1.8,
        tracks: {
          nxzf: [
            { t: 0, x: 365, y: 280 },
            { t: 0.65, x: 310, y: 295 },
            { t: 1.8, x: 310, y: 295 }
          ],
          ball: [
            { t: 0, x: 350, y: 285, z: 0 },
            { t: 0.62, x: 296, y: 296, z: 0 },
            { t: 1.25, x: 148, y: 308, z: 0.15 },
            { t: 1.8, x: 152, y: 310, z: 0 }
          ],
          octa: [
            { t: 0, x: 112, y: 332 },
            { t: 1.25, x: 130, y: 310 },
            { t: 1.8, x: 130, y: 310 }
          ],
          neo: [
            { t: 0, x: 475, y: 470 },
            { t: 1.8, x: 620, y: 495 }
          ],
          franchuta: [
            { t: 0, x: 495, y: 155 },
            { t: 1.8, x: 645, y: 125 }
          ]
        },
        events: [
          { t: 0.62, type: 'shot', x: 296, y: 296 },
          { t: 1.25, type: 'block', x: 148, y: 308 },
          { t: 1.3, type: 'bubble', actorId: 'octa', text: '¡Atajadón! 🧤', duration: 0.9 }
        ]
      },
      zones: [],
      guides: [],
      evaluateDrop(drop) {
        const bx = 152;
        const by = 310;
        const isLob = drop.passType === 'lob';

        // 0. Own goal drop!
        if (!drop.isWallBounce && drop.finalX <= 88 && drop.finalY >= 230 && drop.finalY <= 390) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'gk-owngoal', label: '🧤 Autogol de Arquero', type: 'bad' },
            feedbackTitle: '¡La metiste adentro de tu propio arco!',
            banter: 'Atajaste un tirazo y acto seguido la tiraste para atrás adentro de tu arco. Nxzf no puede parar de reírse.',
            lesson: 'Sacá siempre hacia adelante por las bandas libres, ¡nunca hacia tu propia red!',
            animation: {
              duration: 2.2,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.75, x: 48, y: 310, z: 0 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.75, type: 'fail', x: 48, y: 310 },
                { t: 0.8, type: 'bubble', actorId: 'nxzf', text: '¡Buen trabajo! 😂😂😂', duration: 1.5 },
                { t: 0.8, type: 'banner', text: '¡BLOOPER HISTÓRICO!', style: 'bad' }
              ]
            }
          };
        }

        // 1. Clean outlet to Zoto (bottom-left) or Neo (bottom-right) — ground, lob, or bottom wall!
        const hitBottomWing =
          (drop.finalX >= 310 && drop.finalX <= 730 && drop.finalY >= 435 && drop.finalY <= 565) ||
          (drop.isWallBounce && drop.wallSide === 'bottom' && drop.finalX >= 310);

        if (hitBottomWing) {
          const toNeo = drop.finalX >= 500;
          const rx = toNeo ? Math.max(585, Math.min(710, drop.finalX)) : Math.max(365, Math.min(450, drop.finalX));
          const ry = 495;
          const receiver = toNeo ? 'neo' : 'zoto';
          return {
            verdict: 'good',
            badgeTag: { id: 'gk-playmaker', label: '🧤 Arquero Armador', type: 'good' },
            feedbackTitle: `¡Saquecito quirúrgico para ${toNeo ? 'Neo' : 'Zoto'} y contra letal!`,
            banter: 'Mientras los rivales estaban amontonados por el medio, saliste limpio por la banda libre y 107th armó la contra perfecta.',
            lesson: 'Después de atajar, mirar las bandas libres antes de sacar transforma una atajada en medio gol a favor.',
            animation: {
              duration: 3.0,
              tracks: {
                ball: drop.isWallBounce
                  ? [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.55, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                      { t: 1.15, x: rx, y: ry, z: 0 },
                      { t: 2.0, x: 790, y: 410, z: 0 },
                      { t: 2.55, x: 948, y: 342, z: 0.1 }
                    ]
                  : [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.55, x: (bx + rx) / 2, y: (by + ry) / 2, z: isLob ? 0.95 : 0.15 },
                      { t: 1.1, x: rx, y: ry, z: 0 },
                      { t: 1.95, x: 790, y: 410, z: 0 },
                      { t: 2.52, x: 948, y: 342, z: 0.1 }
                    ],
                [receiver]: [
                  { t: 0, x: toNeo ? 620 : 385, y: toNeo ? 495 : 505 },
                  { t: 1.1, x: rx, y: ry },
                  { t: 1.95, x: toNeo ? 785 : 560, y: toNeo ? 410 : 475 }
                ],
                neo: toNeo
                  ? [
                      { t: 0, x: 620, y: 495 },
                      { t: 1.1, x: rx, y: ry },
                      { t: 1.95, x: 785, y: 410 }
                    ]
                  : [
                      { t: 0, x: 620, y: 495 },
                      { t: 1.95, x: 785, y: 410 }
                    ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                ...(drop.isWallBounce ? [{ t: 0.55, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
                { t: 1.12, type: 'bubble', actorId: receiver, text: '¡Tremendo saque Octa! ⚡', duration: 1.3 },
                { t: 1.96, type: 'shot', x: 790, y: 410 },
                { t: 2.52, type: 'goal', x: 948, y: 342 },
                { t: 2.52, type: 'banner', text: '¡CONTRA LETAL DESDE EL ARCO!', style: 'good' }
              ]
            }
          };
        }

        // 2. Lob/Volley or top-wall bounce to Franchuta wide open on top wing!
        const hitTopLob =
          isLob &&
          !drop.isWallBounce &&
          drop.finalX >= 520 &&
          drop.finalX <= 795 &&
          drop.finalY >= 60 &&
          drop.finalY <= 200;

        const hitTopWall =
          drop.isWallBounce &&
          drop.wallSide === 'top' &&
          drop.wallHit.x >= 240 &&
          drop.wallHit.x <= 560;

        if (hitTopLob || hitTopWall) {
          const rx = Math.max(620, Math.min(745, drop.finalX));
          const ry = 128;
          return {
            verdict: 'good',
            badgeTag: { id: 'sniper-gk', label: '🎯 Saque Largo Quirúrgico', type: 'good' },
            feedbackTitle: hitTopLob ? '¡Saque elevado al pie de Franchuta!' : '¡Pared superior del arquero y gol!',
            banter: 'Salteaste toda la presión del medio y pusiste a Franchuta mano a mano contra BAD_Juan.',
            lesson: 'Un saque largo del arquero SOLO es jugada pro cuando tenés un compañero claramente desmarcado y superás a los interceptores por aire o pared.',
            animation: {
              duration: 3.0,
              tracks: {
                ball: hitTopWall
                  ? [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.6, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                      { t: 1.3, x: rx, y: ry, z: 0 },
                      { t: 2.0, x: 795, y: 225, z: 0 },
                      { t: 2.55, x: 948, y: 280, z: 0.1 }
                    ]
                  : [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.65, x: (bx + rx) / 2, y: (by + ry) / 2, z: 1.05 },
                      { t: 1.3, x: rx, y: ry, z: 0.15 },
                      { t: 2.0, x: 795, y: 225, z: 0 },
                      { t: 2.55, x: 948, y: 280, z: 0.1 }
                    ],
                franchuta: [
                  { t: 0, x: 645, y: 125 },
                  { t: 1.3, x: rx, y: ry },
                  { t: 2.0, x: 790, y: 225 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                ...(hitTopWall ? [{ t: 0.6, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
                { t: 1.32, type: 'bubble', actorId: 'franchuta', text: '¡Qué pase largo Octa! 🐐', duration: 1.4 },
                { t: 2.02, type: 'shot', x: 795, y: 225 },
                { t: 2.55, type: 'goal', x: 948, y: 280 },
                { t: 2.55, type: 'banner', text: '¡ASISTENCIA DE ARQUERO!', style: 'good' }
              ]
            }
          };
        }

        // 3. Ground pass blocked by BL_Rin (trying ground straight to Franchuta)
        if (!isLob && !drop.isWallBounce && pointToSegDist(350, 205, bx, by, drop.finalX, drop.finalY) < 44) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'gk-turnover', label: '🎁 Regalo en Salida del Arco', type: 'bad' },
            feedbackTitle: 'BL_Rin te cortó el saque raso',
            banter: 'Quisiste sacarla raso por arriba atravesando a BL_Rin. Para llegar a Franchuta ahí tenías que usar Elevado/Volea o pared, o salir abajo con Zoto/Neo.',
            lesson: 'Nunca arriesgues un saque raso pasando al lado de un delantero rival: si la corta cerca de tu área es gol seguro.',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.6, x: 348, y: 208, z: 0 },
                  { t: 1.4, x: 225, y: 265, z: 0 },
                  { t: 1.95, x: 48, y: 275, z: 0.1 }
                ],
                bl_rin: [
                  { t: 0, x: 350, y: 205 },
                  { t: 1.4, x: 235, y: 265 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.6, type: 'block', x: 348, y: 208 },
                { t: 0.65, type: 'bubble', actorId: 'bl_rin', text: 'Gracias por la asistencia 👁️', duration: 1.4 },
                { t: 1.42, type: 'shot', x: 225, y: 265 },
                { t: 1.95, type: 'fail', x: 48, y: 275 },
                { t: 1.95, type: 'banner', text: 'SAQUE CORTADO · GOL RIVAL', style: 'bad' }
              ]
            }
          };
        }

        // 4. Booting straight down the middle into Nxzf / Maquina / Nanzissmo
        return {
          verdict: 'bad',
          badgeTag: { id: 'blind-gk-boot', label: '💨 Pelotazo Ciego al Medio', type: 'bad' },
          feedbackTitle: 'Regalaste el saque por el medio',
          banter: 'La mandaste derecho al embudo del medio donde estaban Nxzf, Maquina Agricola y Nanzissmo esperando el rebote.',
          lesson: 'El error más común de los arqueros en Rematch es reventarla al medio apenas atajan. Mirá 1 segundo: abajo tenías banda libre y arriba podías tirar elevado a Franchuta.',
          animation: {
            duration: 2.5,
            tracks: {
              ball: [
                { t: 0, x: bx, y: by, z: 0 },
                { t: 0.75, x: 485, y: 295, z: isLob ? 0.85 : 0.1 },
                { t: 1.75, x: 265, y: 300, z: 0 }
              ],
              maquina: [
                { t: 0, x: 490, y: 290 },
                { t: 0.75, x: 485, y: 295 },
                { t: 1.75, x: 280, y: 300 }
              ]
            },
            events: [
              { t: 0.04, type: 'shot', x: bx, y: by },
              { t: 0.75, type: 'block', x: 485, y: 295 },
              { t: 0.8, type: 'bubble', actorId: 'maquina', text: 'Siempre al medio la tiran 🚜', duration: 1.5 },
              { t: 1.85, type: 'fail' },
              { t: 1.85, type: 'banner', text: 'SAQUE REGALADO AL MEDIO', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ATAQUE 7 — DECISION (2 pro / 2 malas)
       El 2 vs 1 ofensivo (Fijar y soltar vs. aprovechar el pasillo!)
       ===================================================================== */
    {
      id: 'atk-7-two-v-one',
      number: 7,
      mode: 'choice',
      role: 'DELANTERO · 2 vs 1',
      roleCategory: 'Definición en Área',
      validCount: 2,
      title: 'Contraataque 2 vs 1',
      prompt: 'Contraataque letal de 107th. Sos <strong>Zoto</strong> encarando un <strong>2 vs 1</strong> junto a <strong>Lux (45ms)</strong> frente a un solo defensor (<strong>VerduraGamer</strong>) y el arquero.',
      actorId: 'zoto',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 390, y: 315 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 480, y: 420 },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 640, y: 235, isActor: true },
        { id: 'lux', name: 'Lux (45ms)', avatar: 'lux', team: 'ally', x: 650, y: 395 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Lucas', avatar: 'bad', team: 'enemy', x: 892, y: 300, isGK: true },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 745, y: 285 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 520, y: 220 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 510, y: 360 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 420, y: 280 }
      ],
      ball: { x: 658, y: 242 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Fijar a VerduraGamer y soltar el pase al espacio para Lux',
          sub: 'Atraés al único defensor y dejás a Lux solo frente al arco.',
          verdict: 'good',
          badgeTag: { id: 'unselfish-2v1', label: '🤝 Maestro del 2 vs 1', type: 'good' },
          preview: [{ type: 'line', from: [658, 242], to: [770, 380] }],
          feedbackTitle: '¡2 vs 1 de manual! Gol servido para Lux',
          banter: 'Condujiste dos pasos para obligar a VerduraGamer a salirte y tocaste justo a tiempo para Lux, que la empujó con el arco vacío.',
          lesson: 'En un 2v1, conducí hacia el defensor para fijarlo: en cuanto te encara, el pase lateral deja a tu compañero en un mano a mano casi imposible de errar.',
          animation: {
            duration: 2.9,
            tracks: {
              zoto: [
                { t: 0, x: 640, y: 235 },
                { t: 0.75, x: 705, y: 252 }
              ],
              verdura: [
                { t: 0, x: 745, y: 285 },
                { t: 0.85, x: 730, y: 258 }
              ],
              lux: [
                { t: 0, x: 650, y: 395 },
                { t: 1.4, x: 785, y: 375 }
              ],
              ball: [
                { t: 0, x: 658, y: 242, z: 0 },
                { t: 0.75, x: 718, y: 255, z: 0 },
                { t: 1.4, x: 790, y: 375, z: 0 },
                { t: 2.05, x: 948, y: 345, z: 0.1 }
              ],
              bad_gk: [
                { t: 0, x: 892, y: 300 },
                { t: 2.05, x: 892, y: 332 }
              ]
            },
            events: [
              { t: 0.76, type: 'kick', x: 718, y: 255 },
              { t: 1.42, type: 'shot', x: 790, y: 375 },
              { t: 1.45, type: 'bubble', actorId: 'lux', text: '¡Sin lag también la clavo! ⚡', duration: 1.4 },
              { t: 2.05, type: 'goal', x: 948, y: 345 },
              { t: 2.05, type: 'banner', text: '¡2 vs 1 PERFECTO + GOL!', style: 'good' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Leer si VerduraGamer tapa el pase y atacar el pasillo libre',
          sub: 'Si el rival se abre para cubrir a Lux, aprovechás el hueco y definís.',
          verdict: 'good',
          badgeTag: { id: 'clinical-reader', label: '👁️ Lector de Defensores', type: 'good' },
          preview: [{ type: 'line', from: [658, 242], to: [815, 225] }],
          feedbackTitle: '¡Lectura de crack! Castigaste el hueco que dejó',
          banter: 'VerduraGamer se regaló cubriendo el pase a Lux y te dejó toda la autopista libre hacia el arco. Definición cruzada impecable.',
          lesson: 'En un 2v1 siempre leés al defensor: si te sale, pasás; si retrocede cubriendo el pase, tomás el espacio libre y definís cruzado.',
          animation: {
            duration: 2.8,
            tracks: {
              zoto: [
                { t: 0, x: 640, y: 235 },
                { t: 1.25, x: 802, y: 225 }
              ],
              verdura: [
                { t: 0, x: 745, y: 285 },
                { t: 1.1, x: 755, y: 345 }
              ],
              lux: [
                { t: 0, x: 650, y: 395 },
                { t: 1.25, x: 760, y: 385 }
              ],
              ball: [
                { t: 0, x: 658, y: 242, z: 0 },
                { t: 1.25, x: 814, y: 228, z: 0 },
                { t: 1.9, x: 948, y: 342, z: 0.1 }
              ]
            },
            events: [
              { t: 1.26, type: 'shot', x: 814, y: 228 },
              { t: 1.3, type: 'bubble', actorId: 'zoto', text: 'Me regalaste el pasillo 😎', duration: 1.4 },
              { t: 1.9, type: 'goal', x: 948, y: 342 },
              { t: 1.9, type: 'banner', text: '¡DEFINICIÓN DE CRACK!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Frenar a tirar sombreritos para humillar a VerduraGamer',
          sub: 'Hacer tiempo para salir en el clip de TikTok.',
          verdict: 'bad',
          badgeTag: { id: 'tiktok-clip', label: '📱 Buscador de Clips', type: 'bad' },
          preview: [{ type: 'zigzag', from: [658, 242], to: [705, 255] }],
          feedbackTitle: 'Bajaron los otros 3 rivales y arruinaste el 2 vs 1',
          banter: 'Mientras hacías jueguitos en el lugar, volvieron Nxzf y BL_Isagi a toda velocidad y te comieron de atrás.',
          lesson: 'En una contra con superioridad numérica la velocidad de decisión lo es todo: cada segundo que frenás le devuelve el orden al rival.',
          animation: {
            duration: 2.7,
            tracks: {
              zoto: [
                { t: 0, x: 640, y: 235 },
                { t: 0.8, x: 678, y: 245 }
              ],
              ball: [
                { t: 0, x: 658, y: 242, z: 0 },
                { t: 0.5, x: 682, y: 245, z: 0.75 },
                { t: 1.0, x: 690, y: 248, z: 0 },
                { t: 2.0, x: 520, y: 255, z: 0 }
              ],
              nxzf: [
                { t: 0, x: 520, y: 220 },
                { t: 1.0, x: 688, y: 246 },
                { t: 2.0, x: 535, y: 255 }
              ]
            },
            events: [
              { t: 0.4, type: 'dribble', x: 680, y: 245 },
              { t: 1.0, type: 'block', x: 690, y: 248 },
              { t: 1.05, type: 'bubble', actorId: 'nxzf', text: 'Gracias por esperarme 😈', duration: 1.5 },
              { t: 1.5, type: 'bubble', actorId: 'lux', text: '¡ÉRAMOS 2 CONTRA 1!', duration: 1.5 },
              { t: 2.05, type: 'fail' },
              { t: 2.05, type: 'banner', text: '2 vs 1 DESPERDICIADO', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Patear apurado desde afuera con VerduraGamer adelante',
          sub: 'Tirar a ver si pasa entre las piernas del defensor.',
          verdict: 'bad',
          badgeTag: { id: 'blocked-rush', label: '🧱 Tiro Contra la Barrera', type: 'bad' },
          preview: [{ type: 'line', from: [658, 242], to: [745, 285] }],
          feedbackTitle: 'La estrellaste en el cuerpo de VerduraGamer',
          banter: 'Con Lux entrando solo y medio campo libre, pateaste apurado derecho a las rodillas del único defensor.',
          lesson: 'Nunca patees teniendo a un defensor pegado en tu línea de tiro cuando tenés superioridad numérica.',
          animation: {
            duration: 2.4,
            tracks: {
              ball: [
                { t: 0, x: 658, y: 242, z: 0 },
                { t: 0.55, x: 742, y: 282, z: 0.1 },
                { t: 1.6, x: 525, y: 245, z: 0 }
              ]
            },
            events: [
              { t: 0.04, type: 'shot', x: 658, y: 242 },
              { t: 0.55, type: 'block', x: 742, y: 282 },
              { t: 0.6, type: 'bubble', actorId: 'verdura', text: 'Bloqueado 🥦', duration: 1.4 },
              { t: 1.75, type: 'fail' },
              { t: 1.75, type: 'banner', text: 'TIRO BLOQUEADO', style: 'bad' }
            ]
          }
        }
      ]
    }
  ];

  window.RematchAttackScenarios = ATTACK_SCENARIOS;
})();
