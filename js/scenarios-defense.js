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

  const DEFENSE_SCENARIOS = [
    /* =====================================================================
       DEFENSA 1 — MOVE PLAYER (Efecto Imán / Magnet Ball)
       Dos compañeros ya presionan a ElNene arriba; vos sos Zoto y tenés que
       cubrir a BL_Isagi / la línea de cambio de frente, NO amontonarte.
       ===================================================================== */
    {
      id: 'def-1-magnet-ball',
      number: 1,
      mode: 'position',
      role: 'MEDIOCAMPO · DEFENSA',
      roleCategory: 'Cobertura y Zona',
      validCount: 1,
      title: 'Presión rival en banda',
      prompt: 'Sos <strong>Zoto</strong> defendiendo. <strong>Neo</strong> y <strong>Cacatua</strong> ya salieron los dos juntos a presionar a <strong>ElNene</strong> arriba, mientras <strong>BL_Isagi</strong> corre libre por abajo. <strong>Arrastrá tu personaje</strong> para defender bien la jugada.',
      positionHint: 'Arrastrá tu ícono hacia la zona defensiva que evita el gol rival.',
      actorId: 'zoto',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 465, y: 235, isActor: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 520, y: 145 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 565, y: 175 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 690, y: 310 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 545, y: 112 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 395, y: 455 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 640, y: 265 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 755, y: 365 }
      ],
      ball: { x: 534, y: 118 },
      intro: {
        duration: 1.9,
        tracks: {
          ball: [
            { t: 0, x: 632, y: 258, z: 0 },
            { t: 0.35, x: 632, y: 258, z: 0 },
            { t: 1.25, x: 534, y: 118, z: 0 },
            { t: 1.9, x: 534, y: 118, z: 0 }
          ],
          neo: [
            { t: 0, x: 450, y: 215 },
            { t: 1.9, x: 520, y: 145 }
          ],
          cacatua: [
            { t: 0, x: 510, y: 295 },
            { t: 1.9, x: 565, y: 175 }
          ],
          bl_isagi: [
            { t: 0, x: 540, y: 425 },
            { t: 1.9, x: 395, y: 455 }
          ],
          zoto: [
            { t: 0, x: 490, y: 260 },
            { t: 1.9, x: 465, y: 235 }
          ]
        },
        events: [
          { t: 0.36, type: 'kick', x: 632, y: 258 }
        ]
      },
      zones: [],
      guides: [],
      evaluatePosition(pos) {
        const sx = 465;
        const sy = 235;
        const px = pos.x;
        const py = pos.y;

        // 1. Joined the Magnet Ball swarm near ElNene!
        if (dist(px, py, 545, 112) < 125) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'magnet-ball', label: '🧲 Víctima del Efecto Imán', type: 'bad' },
            feedbackTitle: '¡3 jugadores de 107th sobre una sola pelota!',
            banter: 'Te sumaste al enjambre de abejas sobre ElNene. Con un solo cambio de frente dejó a BL_Isagi 1 vs 1 contra Octa y gol cantado.',
            lesson: 'El Efecto Imán es el error #1 en 5v5: si 2 compañeros ya presionan la pelota, TU deber es cerrar el pase peligroso hacia el lado débil.',
            animation: {
              duration: 3.1,
              tracks: {
                zoto: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.85, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: 534, y: 118, z: 0 },
                  { t: 0.75, x: 534, y: 118, z: 0 },
                  { t: 1.25, x: 430, y: 295, z: 0.8 },
                  { t: 1.75, x: 315, y: 430, z: 0 },
                  { t: 2.35, x: 225, y: 375, z: 0 },
                  { t: 2.75, x: 48, y: 350, z: 0.1 }
                ],
                bl_isagi: [
                  { t: 0, x: 395, y: 455 },
                  { t: 1.75, x: 315, y: 430 },
                  { t: 2.35, x: 230, y: 375 }
                ]
              },
              events: [
                { t: 0.76, type: 'kick', x: 534, y: 118 },
                { t: 1.0, type: 'bubble', actorId: 'octa', text: '¡ESTÁN LOS 3 ARRIBA DE UNO SOLO!', duration: 1.6 },
                { t: 1.8, type: 'bubble', actorId: 'bl_isagi', text: 'Pasto libre papá 👁️', duration: 1.4 },
                { t: 2.36, type: 'shot', x: 225, y: 375 },
                { t: 2.75, type: 'fail', x: 48, y: 350 },
                { t: 2.75, type: 'banner', text: 'EFECTO IMÁN · GOL RIVAL', style: 'bad' }
              ]
            }
          };
        }

        // 2. Good positioning: covering BL_Isagi OR cutting the passing lane between ElNene (534,118) and BL_Isagi's run (315,435) / medialuna!
        const marksIsagi = dist(px, py, 355, 435) <= 105 || (px >= 200 && px <= 445 && py >= 340 && py <= 525);
        const cutsPassLane = pointToSegDist(px, py, 534, 118, 330, 440) <= 68 && py >= 270 && px <= 475;

        if (marksIsagi || cutsPassLane) {
          return {
            verdict: 'good',
            badgeTag: { id: 'anti-magnet', label: '🧠 Anti-Efecto Imán', type: 'good' },
            feedbackTitle: '¡Cobertura inteligente! Cortaste el cambio de frente',
            banter: 'No caíste en la trampa de correr atrás de la pelota: cerraste el lado débil, interceptaste el pase para BL_Isagi y saliste jugando.',
            lesson: 'En Rematch no gana el que más corre atrás de la pelota, sino el que cubre la próxima opción de pase del rival.',
            animation: {
              duration: 2.8,
              tracks: {
                zoto: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.9, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: 534, y: 118, z: 0 },
                  { t: 0.85, x: 534, y: 118, z: 0 },
                  { t: 1.55, x: px, y: py, z: 0.2 },
                  { t: 2.35, x: 685, y: 310, z: 0 }
                ],
                bl_isagi: [
                  { t: 0, x: 395, y: 455 },
                  { t: 1.55, x: 325, y: 435 }
                ]
              },
              events: [
                { t: 0.86, type: 'kick', x: 534, y: 118 },
                { t: 1.55, type: 'block', x: px, y: py },
                { t: 1.6, type: 'bubble', actorId: 'zoto', text: '¡Leído de punta a punta!', duration: 1.5 },
                { t: 1.85, type: 'kick', x: px, y: py },
                { t: 2.35, type: 'success' },
                { t: 2.35, type: 'banner', text: '¡CAMBIO DE FRENTE CORTADO!', style: 'good' }
              ]
            }
          };
        }

        // 3. Ran into attacking half or inside own goal leaving Isagi wide open
        return {
          verdict: 'bad',
          badgeTag: { id: 'lost-zone', label: '🧭 Perdido en la Zona', type: 'bad' },
          feedbackTitle: 'Dejaste completamente solo a BL_Isagi abajo',
          banter: 'Te moviste a una zona sin peligro mientras BL_Isagi recibió solo en banda opuesta y fusiló a Octa.',
          lesson: 'Cuando tus compañeros ya presionan arriba, mirá qué rival está libre del lado contrario y parate entre él y la pelota.',
          animation: {
            duration: 2.9,
            tracks: {
              zoto: [
                { t: 0, x: sx, y: sy },
                { t: 0.9, x: px, y: py }
              ],
              ball: [
                { t: 0, x: 534, y: 118, z: 0 },
                { t: 0.85, x: 534, y: 118, z: 0 },
                { t: 1.65, x: 320, y: 435, z: 0.5 },
                { t: 2.25, x: 225, y: 375, z: 0 },
                { t: 2.65, x: 48, y: 345, z: 0.1 }
              ],
              bl_isagi: [
                { t: 0, x: 395, y: 455 },
                { t: 1.65, x: 320, y: 435 },
                { t: 2.25, x: 230, y: 375 }
              ]
            },
            events: [
              { t: 0.86, type: 'kick', x: 534, y: 118 },
              { t: 1.7, type: 'bubble', actorId: 'octa', text: '¡Marcá al de abajo Zoto!', duration: 1.5 },
              { t: 2.26, type: 'shot', x: 225, y: 375 },
              { t: 2.65, type: 'fail', x: 48, y: 345 },
              { t: 2.65, type: 'banner', text: 'LADO DÉBIL REGALADO', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       DEFENSA 2 — MOVE PLAYER (Rotación defensiva obligatoria)
       Octa (defensa) subió a presionar y quedó pagando; vos sos Cacatua
       (mediocampista) y tenés que bajar a cubrir el cierre.
       ===================================================================== */
    {
      id: 'def-2-defensive-rotation',
      number: 2,
      mode: 'position',
      role: 'MEDIOCAMPO · ROTACIÓN',
      roleCategory: 'Rotación y Cierre',
      validCount: 1,
      title: 'Defensor adelantado en campo rival',
      prompt: '<strong>Octa</strong> (tu último defensa) salió a presionar arriba a <strong>VerduraGamer</strong> y quedó pagando. Ahora <strong>Nxzf</strong> quedó libre frente a tu arquero <strong>Nova</strong>. Sos <strong>Cacatua</strong>: <strong>arrastrá tu jugador</strong> para salvar la rotación.',
      positionHint: 'Arrastrá tu ícono para cubrir el hueco que dejó tu defensor.',
      actorId: 'cacatua',
      players: [
        // 107th
        { id: 'nova', name: 'Nova (GK)', avatar: 'nova', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 640, y: 175 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 515, y: 335, isActor: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 755, y: 365 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 770, y: 215 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 610, y: 155 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 375, y: 315 },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 715, y: 270 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 675, y: 405 }
      ],
      ball: { x: 598, y: 162 },
      intro: {
        duration: 1.85,
        tracks: {
          octa: [
            { t: 0, x: 450, y: 245 },
            { t: 1.85, x: 640, y: 175 }
          ],
          verdura: [
            { t: 0, x: 685, y: 148 },
            { t: 1.85, x: 610, y: 155 }
          ],
          ball: [
            { t: 0, x: 672, y: 152, z: 0 },
            { t: 1.85, x: 598, y: 162, z: 0 }
          ],
          nxzf: [
            { t: 0, x: 470, y: 325 },
            { t: 1.85, x: 375, y: 315 }
          ]
        },
        events: [
          { t: 0.75, type: 'dribble', x: 638, y: 158 }
        ]
      },
      zones: [],
      guides: [],
      evaluatePosition(pos) {
        const sx = 515;
        const sy = 335;
        const px = pos.x;
        const py = pos.y;

        // Good: drops back to cover Nxzf / defensive axis (between goal and Nxzf, or tight on Nxzf / medialuna propia)
        const coversBackline =
          px >= 195 &&
          px <= 425 &&
          py >= 210 &&
          py <= 415;

        if (coversBackline) {
          return {
            verdict: 'good',
            badgeTag: { id: 'rotation-pro', label: '🔄 Maestro de la Rotación', type: 'good' },
            feedbackTitle: '¡Rotación de equipo serio! Tapaste el hueco de Octa',
            banter: 'Como en Rematch cada uno controla su personaje, bajaste rápido a tomar el puesto de cierre, anticipaste a Nxzf y evitaste el 1 vs 1.',
            lesson: 'Las posiciones en 5v5 son dinámicas: si tu defensor sale a presionar y queda atrás de la línea de la pelota, el mediocampista más cercano DEBE rotar atrás inmediatamente.',
            animation: {
              duration: 2.9,
              tracks: {
                cacatua: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.9, x: px, y: py }
                ],
                ball: [
                  { t: 0, x: 598, y: 162, z: 0 },
                  { t: 0.85, x: 598, y: 162, z: 0 },
                  { t: 1.55, x: px, y: py, z: 0.3 },
                  { t: 2.35, x: 560, y: 430, z: 0 }
                ],
                nxzf: [
                  { t: 0, x: 375, y: 315 },
                  { t: 1.55, x: Math.min(350, px + 32), y: py + 12 }
                ]
              },
              events: [
                { t: 0.86, type: 'shot', x: 598, y: 162 },
                { t: 1.55, type: 'block', x: px, y: py },
                { t: 1.6, type: 'bubble', actorId: 'nova', text: '¡Gracias por bajar Cacatua! 👻💙', duration: 1.5 },
                { t: 1.9, type: 'kick', x: px, y: py },
                { t: 2.4, type: 'success' },
                { t: 2.4, type: 'banner', text: '¡ROTACIÓN PERFECTA!', style: 'good' }
              ]
            }
          };
        }

        // Bad: stayed upfield or ran to press VerduraGamer too
        return {
          verdict: 'bad',
          badgeTag: { id: 'no-rotation', label: '🛑 Alérgico a Bajar', type: 'bad' },
          feedbackTitle: 'Nadie bajó a cubrir y Nxzf liquidó a Nova',
          banter: 'Dejaste a Nxzf paseando solo por tu mitad de cancha. VerduraGamer le tiró el bochazo largo y metió gol caminando.',
          lesson: 'Si sos mediocampista y ves que tu defensa se mandó arriba, no te quedes mirando: bajá al trote fuerte a cubrir el eje central.',
          animation: {
            duration: 3.0,
            tracks: {
              cacatua: [
                { t: 0, x: sx, y: sy },
                { t: 0.9, x: px, y: py }
              ],
              ball: [
                { t: 0, x: 598, y: 162, z: 0 },
                { t: 0.85, x: 598, y: 162, z: 0 },
                { t: 1.5, x: 345, y: 310, z: 0.85 },
                { t: 2.2, x: 215, y: 310, z: 0 },
                { t: 2.65, x: 48, y: 278, z: 0.1 }
              ],
              nxzf: [
                { t: 0, x: 375, y: 315 },
                { t: 1.5, x: 345, y: 310 },
                { t: 2.2, x: 222, y: 310 }
              ]
            },
            events: [
              { t: 0.86, type: 'shot', x: 598, y: 162 },
              { t: 1.55, type: 'bubble', actorId: 'nxzf', text: '¿Y la defensa? 😈', duration: 1.4 },
              { t: 2.0, type: 'bubble', actorId: 'nova', text: '¡BAJEN A ROTAR!', duration: 1.5 },
              { t: 2.22, type: 'shot', x: 215, y: 310 },
              { t: 2.65, type: 'fail', x: 48, y: 278 },
              { t: 2.65, type: 'banner', text: 'SIN ROTACIÓN · GOL RIVAL', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       DEFENSA 3 — MOVE PLAYER COMO ARQUERO (Regla de la Bisectriz en 2 vs 1)
       ===================================================================== */
    {
      id: 'def-3-gk-bisector-2v1',
      number: 3,
      mode: 'position',
      role: 'ARQUERO · 2 vs 1',
      roleCategory: 'Arquero-Volero',
      validCount: 1,
      title: 'Arquero en 2 vs 1',
      prompt: 'Sos <strong>Octa</strong> (Arquero) en un <strong>2 vs 1</strong> en contra. <strong>Nxzf</strong> entra con pelota por arriba y <strong>BL_Rin</strong> corre solo por abajo. <strong>Arrastrá tu arquero</strong> al punto donde creas mejor posicionarte.',
      positionHint: 'Arrastrá a Octa al lugar del área donde mejor defendés el 2 vs 1.',
      postDiagram: {
        type: 'bisector',
        vertex: [70, 310],
        rayA: [315, 215],
        rayB: [325, 405]
      },
      actorId: 'octa',
      players: [
        // 107th
        { id: 'octa', name: 'Octa (GK)', avatar: 'octa', team: 'ally', x: 94, y: 310, isGK: true, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 460, y: 270 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 530, y: 360 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 620, y: 240 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 675, y: 390 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Lucas', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 315, y: 215 },
        { id: 'bl_rin', name: 'BL_Rin', avatar: 'bluelock', team: 'enemy', x: 325, y: 405 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 540, y: 295 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 660, y: 300 }
      ],
      ball: { x: 300, y: 222 },
      intro: {
        duration: 1.75,
        tracks: {
          nxzf: [
            { t: 0, x: 475, y: 185 },
            { t: 1.75, x: 315, y: 215 }
          ],
          ball: [
            { t: 0, x: 458, y: 190, z: 0 },
            { t: 1.75, x: 300, y: 222, z: 0 }
          ],
          bl_rin: [
            { t: 0, x: 495, y: 425 },
            { t: 1.75, x: 325, y: 405 }
          ]
        },
        events: [
          { t: 0.6, type: 'dribble', x: 400, y: 204 }
        ]
      },
      zones: [],
      guides: [],
      evaluatePosition(pos) {
        const sx = 94;
        const sy = 310;
        const px = pos.x;
        const py = pos.y;

        // 1. Good sweet spot: The Bisector! Stepped slightly out (x: 120..205), centered slightly toward Nxzf but guarding the middle pass lane (y: 255..335)
        const inBisector = px >= 120 && px <= 215 && py >= 252 && py <= 340;

        if (inBisector) {
          return {
            verdict: 'good',
            badgeTag: { id: 'bisector-gk', label: '🧤 Arquero de Bisectriz Pro', type: 'good' },
            feedbackTitle: '¡Posicionamiento de arquero pro! Tapaste el 2 vs 1',
            banter: 'No te regalaste corriendo encima de Nxzf ni te pegaste a la línea: aguantaste en la bisectriz, leíste el pase a BL_Rin y la cortaste limpia.',
            lesson: 'Mirá el diagrama verde en la cancha: una BISECTRIZ es la línea que divide un ángulo exactamente por la mitad. Si trazás una línea desde el centro del arco a cada delantero, pararte sobre la bisectriz te deja a igual distancia del tiro y del pase cruzado.',
            animation: {
              duration: 2.9,
              tracks: {
                octa: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.75, x: px, y: py },
                  { t: 1.55, x: px + 18, y: py + 15 }
                ],
                nxzf: [
                  { t: 0, x: 315, y: 215 },
                  { t: 1.0, x: 248, y: 235 }
                ],
                bl_rin: [
                  { t: 0, x: 325, y: 405 },
                  { t: 1.55, x: 215, y: 365 }
                ],
                ball: [
                  { t: 0, x: 300, y: 222, z: 0 },
                  { t: 1.0, x: 238, y: 242, z: 0 },
                  { t: 1.55, x: px + 18, y: py + 15, z: 0 },
                  { t: 2.35, x: 450, y: 270, z: 0.3 }
                ]
              },
              events: [
                { t: 1.02, type: 'kick', x: 238, y: 242 },
                { t: 1.55, type: 'block', x: px + 18, y: py + 15 },
                { t: 1.6, type: 'bubble', actorId: 'octa', text: '¡A MÍ NO ME LA HACEN! 🧤🔥', duration: 1.5 },
                { t: 2.2, type: 'success' },
                { t: 2.2, type: 'banner', text: '¡ATAJADÓN EN 2 vs 1!', style: 'good' }
              ]
            }
          };
        }

        // 2. Over-committed straight at Nxzf (too high or too far out) -> Easy cross pass to BL_Rin into empty net!
        if (py < 252 || px > 215) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'baited-gk', label: '🎣 Arquero Regalado', type: 'bad' },
            feedbackTitle: 'Mordiste el anzuelo y dejaste el arco vacío para BL_Rin',
            banter: 'Saliste desesperado encima de Nxzf. Solo tuvo que tocarla al costado para que BL_Rin la empuje sin arquero.',
            lesson: 'Mirá el diagrama verde en la cancha: una BISECTRIZ divide el ángulo entre los 2 delanteros exactamente en dos mitades iguales. Si salís encima de uno, abandonás la bisectriz y dejás el arco regalado al pase.',
            animation: {
              duration: 2.9,
              tracks: {
                octa: [
                  { t: 0, x: sx, y: sy },
                  { t: 0.85, x: px, y: py }
                ],
                nxzf: [
                  { t: 0, x: 315, y: 215 },
                  { t: 0.9, x: 265, y: 235 }
                ],
                bl_rin: [
                  { t: 0, x: 325, y: 405 },
                  { t: 1.55, x: 210, y: 360 }
                ],
                ball: [
                  { t: 0, x: 300, y: 222, z: 0 },
                  { t: 0.9, x: 256, y: 242, z: 0 },
                  { t: 1.55, x: 205, y: 358, z: 0 },
                  { t: 2.2, x: 48, y: 345, z: 0.1 }
                ]
              },
              events: [
                { t: 0.92, type: 'kick', x: 256, y: 242 },
                { t: 1.0, type: 'bubble', actorId: 'nxzf', text: 'Re vendido 😂 toma Rin', duration: 1.4 },
                { t: 1.56, type: 'shot', x: 205, y: 358 },
                { t: 2.2, type: 'fail', x: 48, y: 345 },
                { t: 2.2, type: 'banner', text: 'ARCO VACÍO · GOL DE BL_RIN', style: 'bad' }
              ]
            }
          };
        }

        // 3. Stayed glued on goal line or drifted down toward BL_Rin -> Nxzf blasts near post!
        return {
          verdict: 'bad',
          badgeTag: { id: 'line-glued-gk', label: '🗿 Pegado a la Línea', type: 'bad' },
          feedbackTitle: 'Regalaste todo el arco superior a Nxzf',
          banter: 'Al quedarte pegado atrás o irte muy abajo, Nxzf ni necesitó pasarla: apuntó cómodo al primer palo y adentro.',
          lesson: 'Mirá el diagrama verde en la cancha: una BISECTRIZ parte el ángulo entre ambos rivales por la mitad. Dar 2 o 3 pasos adelante sobre esa línea verde achica el tiro sin regalar el pase.',
          animation: {
            duration: 2.7,
            tracks: {
              octa: [
                { t: 0, x: sx, y: sy },
                { t: 0.8, x: px, y: py }
              ],
              nxzf: [
                { t: 0, x: 315, y: 215 },
                { t: 1.15, x: 235, y: 242 }
              ],
              ball: [
                { t: 0, x: 300, y: 222, z: 0 },
                { t: 1.15, x: 228, y: 245, z: 0 },
                { t: 1.85, x: 48, y: 258, z: 0.1 }
              ]
            },
            events: [
              { t: 1.16, type: 'shot', x: 228, y: 245 },
              { t: 1.2, type: 'bubble', actorId: 'nxzf', text: 'Todo el palo libre 😈', duration: 1.4 },
              { t: 1.85, type: 'fail', x: 48, y: 258 },
              { t: 1.85, type: 'banner', text: 'FUSILADO AL PRIMER PALO', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       DEFENSA 4 — DECISION (1 pro / 3 malas)
       Reset al Arquero EN TU PRIMER TERCIO (¡solo aquí vale, NO en mitad!)
       ===================================================================== */
    {
      id: 'def-4-first-third-gk-reset',
      number: 4,
      mode: 'choice',
      role: 'DEFENSA · PRIMER TERCIO',
      roleCategory: 'Salida Bajo Presión',
      validCount: 2,
      title: 'Presión triple en tu primer tercio',
      prompt: 'Sos <strong>Neo</strong> atrapado en <strong>tu primer tercio</strong> (borde de tu área) rodeado por <strong>Nxzf</strong>, <strong>ElNene</strong> y <strong>BL_Isagi</strong>. Tu arquero-volero <strong>Zoto</strong> está solo a un costado y <strong>Franchuta</strong> espera libre en la banda contraria.',
      actorId: 'neo',
      players: [
        // 107th
        { id: 'zoto', name: 'Zoto (Volero)', avatar: 'zoto', team: 'ally', x: 130, y: 345, isGK: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 245, y: 175, isActor: true },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 445, y: 235 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 465, y: 500 },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 640, y: 315 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Goku', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 300, y: 155 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 295, y: 225 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 235, y: 250 },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 560, y: 295 }
      ],
      ball: { x: 252, y: 184 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Pase atrás suave y controlado al arquero-volero Zoto',
          sub: 'Estás en tu primer tercio bajo triple marca: usás al arquero para cambiar de banda.',
          verdict: 'good',
          badgeTag: { id: 'first-third-iq', label: '🧠 Reset de Primer Tercio', type: 'good' },
          preview: [{ type: 'line', from: [252, 184], to: [135, 345] }],
          feedbackTitle: '¡Salida de crack! Rompiste la presión de 3 rivales',
          banter: 'Al tocar suave atrás con Zoto (que tiene stamina infinita), los 3 que te encerraban pasaron de largo y Zoto abrió limpio para Franchuta libre abajo.',
          lesson: 'Pasarla suave al arquero ES jugada pro únicamente cuando estás presionado en tu primer tercio. (Una vez que pasás a mitad de cancha, volver atrás al arquero es de cagón).',
          animation: {
            duration: 3.1,
            tracks: {
              ball: [
                { t: 0, x: 252, y: 184, z: 0 },
                { t: 0.78, x: 138, y: 345, z: 0 },
                { t: 1.65, x: 470, y: 495, z: 0.25 },
                { t: 2.5, x: 670, y: 460, z: 0 }
              ],
              nxzf: [
                { t: 0, x: 300, y: 155 },
                { t: 0.9, x: 255, y: 180 }
              ],
              elnene: [
                { t: 0, x: 295, y: 225 },
                { t: 0.9, x: 262, y: 205 }
              ],
              franchuta: [
                { t: 0, x: 465, y: 500 },
                { t: 1.65, x: 470, y: 495 },
                { t: 2.5, x: 665, y: 460 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 252, y: 184 },
              { t: 0.8, type: 'kick', x: 138, y: 345 },
              { t: 0.85, type: 'bubble', actorId: 'zoto', text: '¡Buen reset! Abro abajo 🧤', duration: 1.3 },
              { t: 1.7, type: 'bubble', actorId: 'franchuta', text: 'Salimos los 3 solos 🔥', duration: 1.4 },
              { t: 2.5, type: 'success' },
              { t: 2.5, type: 'banner', text: '¡PRESIÓN ROTA CON EL VOLERO!', style: 'good' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Fusilarle un misil fuerte a quemarropa a tu arquero',
          sub: 'Mandarle un ladrillazo al pie de Zoto desde 10 metros.',
          verdict: 'bad',
          badgeTag: { id: 'brick-backpass', label: '🧱 Ladrillazo al Arquero', type: 'bad' },
          preview: [{ type: 'line', from: [252, 184], to: [120, 325] }],
          feedbackTitle: 'El misil le rebotó a Zoto y terminó adentro',
          banter: 'Le tiraste una piedra a 150 km/h a tu propio arquero. La física de Rematch hizo el resto: rebote rarísimo y gol de BL_Isagi.',
          lesson: 'Cuando descargás atrás al arquero en tu primer tercio, hacelo con un pase controlado y suave, nunca con un zapatazo fuerte hacia tu propio arco.',
          animation: {
            duration: 2.7,
            tracks: {
              ball: [
                { t: 0, x: 252, y: 184, z: 0 },
                { t: 0.45, x: 132, y: 335, z: 0.1 },
                { t: 0.95, x: 195, y: 270, z: 0.2 },
                { t: 1.5, x: 48, y: 295, z: 0.1 }
              ],
              bl_isagi: [
                { t: 0, x: 235, y: 250 },
                { t: 0.95, x: 202, y: 270 }
              ]
            },
            events: [
              { t: 0.04, type: 'shot', x: 252, y: 184 },
              { t: 0.45, type: 'block', x: 132, y: 335 },
              { t: 0.5, type: 'bubble', actorId: 'zoto', text: '¡MÁS DESPACIO ANIMAL!', duration: 1.4 },
              { t: 0.96, type: 'shot', x: 195, y: 270 },
              { t: 1.5, type: 'fail', x: 48, y: 295 },
              { t: 1.5, type: 'banner', text: 'REBOTE MORTAL · GOL RIVAL', style: 'bad' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Gambetear entre Nxzf, ElNene y BL_Isagi en el borde del área',
          sub: 'Salir tirando firuletes contra los tres como hace Neo a veces.',
          verdict: 'good',
          badgeTag: { id: 'neo-1v3-god', label: '🕺 Neo Prime 1 vs 3', type: 'good' },
          preview: [{ type: 'zigzag', from: [252, 184], to: [410, 215] }],
          feedbackTitle: '¡NEO SE GAMBETEÓ A LOS 3! (Inexplicable pero real)',
          banter: 'Les tiró un sombrerito a Nxzf, caño a ElNene, amague a BL_Isagi y salió trotando con la pelota dominada mientras los tres chocaban entre sí.',
          lesson: 'A veces Neo entra en modo prime y se gambetea a 3 en el área propia (¡y vale!). Igual, para no infartar al arquero en partidos serios, la opción confiable de libro en tu primer tercio siempre es el pase suave a Zoto (Opción A).',
          animation: {
            duration: 3.1,
            tracks: {
              neo: [
                { t: 0, x: 245, y: 175 },
                { t: 0.55, x: 285, y: 135 },
                { t: 1.15, x: 332, y: 215 },
                { t: 1.75, x: 398, y: 165 },
                { t: 2.5, x: 525, y: 205 }
              ],
              ball: [
                { t: 0, x: 252, y: 184, z: 0 },
                { t: 0.55, x: 295, y: 132, z: 0.65 },
                { t: 1.15, x: 342, y: 218, z: 0.1 },
                { t: 1.75, x: 408, y: 165, z: 0.35 },
                { t: 2.5, x: 538, y: 205, z: 0 }
              ],
              nxzf: [
                { t: 0, x: 300, y: 155 },
                { t: 0.7, x: 268, y: 188 },
                { t: 1.4, x: 278, y: 210 }
              ],
              elnene: [
                { t: 0, x: 295, y: 225 },
                { t: 1.1, x: 325, y: 175 },
                { t: 1.7, x: 295, y: 190 }
              ],
              bl_isagi: [
                { t: 0, x: 235, y: 250 },
                { t: 1.3, x: 295, y: 225 }
              ]
            },
            events: [
              { t: 0.45, type: 'dribble', x: 285, y: 138 },
              { t: 1.1, type: 'dribble', x: 335, y: 212 },
              { t: 1.2, type: 'bubble', actorId: 'nxzf', text: '¿¡QUÉ HIZO NEO?! 💀', duration: 1.4 },
              { t: 1.72, type: 'dribble', x: 398, y: 165 },
              { t: 1.8, type: 'bubble', actorId: 'neo', text: '¡A comprar pan los 3! 🕺🔥', duration: 1.5 },
              { t: 2.45, type: 'success' },
              { t: 2.45, type: 'banner', text: '¡NEO SE GAMBETEÓ A LOS 3!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Reventarla fuerte contra la pared de arriba hacia el medio',
          sub: 'Tirar un rebote fuerte a ver si rebota para adelante.',
          verdict: 'bad',
          badgeTag: { id: 'wall-assist-rival', label: '💣 Rebote Regalo', type: 'bad' },
          preview: [{ type: 'line', from: [252, 184], to: [252, 52] }],
          feedbackTitle: 'El rebote volvió servido al medio de tu área',
          banter: 'La pared lateral devolvió la bocha justo a los pies de BL_Isagi frente al arco.',
          lesson: 'Cuidado con reventar contra paredes cerca de tu área: un rebote malo le sirve la pelota al delantero rival en el punto penal.',
          animation: {
            duration: 2.5,
            tracks: {
              ball: [
                { t: 0, x: 252, y: 184, z: 0 },
                { t: 0.45, x: 252, y: 52, z: 0 },
                { t: 1.15, x: 235, y: 250, z: 0 },
                { t: 1.75, x: 48, y: 285, z: 0.1 }
              ]
            },
            events: [
              { t: 0.04, type: 'shot', x: 252, y: 184 },
              { t: 0.45, type: 'wall', x: 252, y: 52 },
              { t: 1.16, type: 'shot', x: 235, y: 250 },
              { t: 1.2, type: 'bubble', actorId: 'bl_isagi', text: 'Hermosa pared en contra 👁️', duration: 1.4 },
              { t: 1.75, type: 'fail', x: 48, y: 285 },
              { t: 1.75, type: 'banner', text: 'AUTOREBOTE · GOL RIVAL', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       DEFENSA 5 — DECISION (1 pro / 3 malas)
       Arquero en 1 vs 1: aguantar parado, no regalarse al primer amague!
       ===================================================================== */
    {
      id: 'def-5-gk-1v1-patience',
      number: 5,
      mode: 'choice',
      role: 'ARQUERO · 1 vs 1',
      roleCategory: 'Arquero-Volero',
      validCount: 1,
      title: 'Arquero mano a mano (1 vs 1)',
      prompt: 'Sos <strong>Nova</strong> (Arquero) mano a mano contra <strong>Nxzf</strong>, que entra al área amagando un remate para hacerte volar antes de tiempo.',
      actorId: 'nova',
      players: [
        // 107th
        { id: 'nova', name: 'Nova (GK)', avatar: 'nova', team: 'ally', x: 120, y: 310, isGK: true, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 370, y: 255 },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 420, y: 385 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 560, y: 300 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 640, y: 195 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 265, y: 305 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 480, y: 245 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 510, y: 395 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 650, y: 325 }
      ],
      ball: { x: 250, y: 305 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Tirarte de cabeza (dive) apenas amaga a patear',
          sub: 'Adivinar un palo y volar antes de que toque la pelota.',
          verdict: 'bad',
          badgeTag: { id: 'early-diver', label: '🏊 Clavadista Prematuro', type: 'bad' },
          preview: [{ type: 'line', from: [120, 310], to: [115, 225] }],
          feedbackTitle: 'Volaste hacia el aire y Nxzf entró caminando',
          banter: 'Nxzf solo hizo un amague, te vio volar al palo de arriba y la empujó despacito al medio riéndose.',
          lesson: 'En Rematch el dive tiene recuperación lenta: nunca te tires primero en un 1v1 porque los delanteros viven de baitear el salto.',
          animation: {
            duration: 2.8,
            tracks: {
              nova: [
                { t: 0, x: 120, y: 310 },
                { t: 0.75, x: 112, y: 222 }
              ],
              nxzf: [
                { t: 0, x: 265, y: 305 },
                { t: 0.9, x: 205, y: 315 },
                { t: 1.7, x: 135, y: 335 }
              ],
              ball: [
                { t: 0, x: 250, y: 305, z: 0 },
                { t: 0.9, x: 196, y: 315, z: 0 },
                { t: 1.7, x: 125, y: 335, z: 0 },
                { t: 2.25, x: 48, y: 342, z: 0 }
              ]
            },
            events: [
              { t: 0.45, type: 'dribble', x: 225, y: 312 },
              { t: 0.95, type: 'bubble', actorId: 'nxzf', text: '¡Buen clavado a la pileta! 🏊😂', duration: 1.5 },
              { t: 1.72, type: 'kick', x: 125, y: 335 },
              { t: 2.25, type: 'fail', x: 48, y: 342 },
              { t: 2.25, type: 'banner', text: 'BAITEADO · GOL CAMINANDO', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Aguantar parado en postura defensiva achicando el ángulo',
          sub: 'Esperás a que realmente toque/patee sin morder el amague.',
          verdict: 'good',
          badgeTag: { id: 'ice-cold-gk', label: '🧊 Arquero Sangre Fría', type: 'good' },
          preview: [{ type: 'line', from: [120, 310], to: [162, 308] }],
          feedbackTitle: '¡Paciencia de hielo! Atajada limpia sin despeinarte',
          banter: 'Nxzf tiró dos amagues y vos ni pestañeaste. Cuando se quedó sin espacio tuvo que patear incómodo y la agarraste con las manos.',
          lesson: 'La postura defensiva de pie del arquero atrapa automáticamente remates cercanos y te permite reaccionar a cualquier recorte. El dive es SIEMPRE el último recurso.',
          animation: {
            duration: 2.8,
            tracks: {
              nova: [
                { t: 0, x: 120, y: 310 },
                { t: 0.85, x: 162, y: 308 }
              ],
              nxzf: [
                { t: 0, x: 265, y: 305 },
                { t: 1.1, x: 205, y: 308 }
              ],
              ball: [
                { t: 0, x: 250, y: 305, z: 0 },
                { t: 1.1, x: 196, y: 308, z: 0 },
                { t: 1.55, x: 162, y: 308, z: 0 }
              ]
            },
            events: [
              { t: 0.65, type: 'dribble', x: 228, y: 306 },
              { t: 1.12, type: 'shot', x: 196, y: 308 },
              { t: 1.55, type: 'block', x: 162, y: 308 },
              { t: 1.6, type: 'bubble', actorId: 'nova', text: 'Ni me moví fantasma 👻🧤', duration: 1.5 },
              { t: 2.15, type: 'success' },
              { t: 2.15, type: 'banner', text: '¡ATAJADA DE SANGRE FRÍA!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Saltar en el aire a ciegas por si intenta picártela',
          sub: 'Prevenir un globito saltando alto en el lugar.',
          verdict: 'bad',
          badgeTag: { id: 'air-jumper', label: '🦘 Arquero Canguro', type: 'bad' },
          preview: [{ type: 'arc', from: [120, 310], to: [120, 310] }],
          feedbackTitle: 'Te la pasó rasante por abajo de los pies',
          banter: 'Saltaste al techo sin que la pelota se elevara y Nxzf la tocó suavecito por el piso.',
          lesson: 'Incluso si el rival intenta picarla, en Rematch no conviene saltar a ciegas: quedate en el piso leyendo el punto de caída.',
          animation: {
            duration: 2.5,
            tracks: {
              nova: [
                { t: 0, x: 120, y: 310 },
                { t: 0.6, x: 120, y: 290 },
                { t: 1.2, x: 120, y: 310 }
              ],
              ball: [
                { t: 0, x: 250, y: 305, z: 0 },
                { t: 0.85, x: 210, y: 310, z: 0 },
                { t: 1.65, x: 48, y: 315, z: 0 }
              ]
            },
            events: [
              { t: 0.86, type: 'kick', x: 210, y: 310 },
              { t: 0.95, type: 'bubble', actorId: 'nxzf', text: 'Por abajo rey 😎', duration: 1.4 },
              { t: 1.65, type: 'fail', x: 48, y: 315 },
              { t: 1.65, type: 'banner', text: 'GOL POR ABAJO', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Salir corriendo a meterle barrida afuera del área',
          sub: 'Ir al todo o nada con barrida frontal.',
          verdict: 'bad',
          badgeTag: { id: 'kamikaze-gk', label: '💥 Arquero Kamikaze', type: 'bad' },
          preview: [{ type: 'line', from: [120, 310], to: [255, 305] }],
          feedbackTitle: 'Te gambeteó con un paso al costado y arco vacío',
          banter: 'Saliste como kamikaze, Nxzf te esquivó con un toque al costado y metió gol mirando para atrás.',
          lesson: 'Tu fuerza como arquero está dentro del área con los guantes y la postura defensiva. Regalar el arco con una barrida frontal es casi siempre gol rival.',
          animation: {
            duration: 2.7,
            tracks: {
              nova: [
                { t: 0, x: 120, y: 310 },
                { t: 0.95, x: 278, y: 295 }
              ],
              nxzf: [
                { t: 0, x: 265, y: 305 },
                { t: 0.85, x: 225, y: 355 },
                { t: 1.6, x: 175, y: 335 }
              ],
              ball: [
                { t: 0, x: 250, y: 305, z: 0 },
                { t: 0.85, x: 215, y: 355, z: 0 },
                { t: 1.6, x: 165, y: 335, z: 0 },
                { t: 2.15, x: 48, y: 325, z: 0.1 }
              ]
            },
            events: [
              { t: 0.7, type: 'dribble', x: 225, y: 350 },
              { t: 1.62, type: 'shot', x: 165, y: 335 },
              { t: 1.7, type: 'bubble', actorId: 'nxzf', text: 'Nos vemos allá 😈', duration: 1.3 },
              { t: 2.15, type: 'fail', x: 48, y: 325 },
              { t: 2.15, type: 'banner', text: 'BARRIDA ERRADA · ARCO VACÍO', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       DEFENSA 6 — DECISION (1 pro / 3 malas)
       Pelota aérea dividida: leer la caída en el piso vs. saltar a lo loco
       ===================================================================== */
    {
      id: 'def-6-aerial-drop',
      number: 6,
      mode: 'choice',
      role: 'DEFENSA · ÁREA PROPIA',
      roleCategory: 'Juego Aéreo',
      validCount: 1,
      title: 'Centro alto al segundo palo',
      prompt: 'Sos <strong>Franchuta</strong> defendiendo el segundo palo. <strong>Maquina Agricola</strong> tiró un centro altísimo que viene cayendo lento hacia <strong>BL_Bachira</strong>.',
      actorId: 'franchuta',
      players: [
        // 107th
        { id: 'octa', name: 'Octa (GK)', avatar: 'octa', team: 'ally', x: 112, y: 278, isGK: true },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 195, y: 355, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 265, y: 265 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 425, y: 345 },
        { id: 'lux', name: 'Lux (999ms)', avatar: 'lux', team: 'ally', x: 645, y: 310, laggy: true },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Lucas', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 245, y: 120 },
        { id: 'bl_bachira', name: 'BL_Bachira', avatar: 'bluelock', team: 'enemy', x: 215, y: 395 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 325, y: 285 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 515, y: 265 }
      ],
      ball: { x: 225, y: 245 },
      intro: {
        duration: 1.75,
        tracks: {
          maquina: [
            { t: 0, x: 330, y: 112 },
            { t: 0.75, x: 245, y: 120 },
            { t: 1.75, x: 245, y: 120 }
          ],
          ball: [
            { t: 0, x: 316, y: 118, z: 0 },
            { t: 0.72, x: 238, y: 126, z: 0 },
            { t: 1.75, x: 225, y: 245, z: 1.0 }
          ],
          bl_bachira: [
            { t: 0, x: 315, y: 420 },
            { t: 1.75, x: 215, y: 395 }
          ],
          franchuta: [
            { t: 0, x: 275, y: 365 },
            { t: 1.75, x: 195, y: 355 }
          ]
        },
        events: [
          { t: 0.72, type: 'kick', x: 238, y: 126 }
        ]
      },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Saltar desesperado en medio del aire 2 segundos antes',
          sub: 'Tratar de ganarla en el aire apenas ves el centro.',
          verdict: 'bad',
          badgeTag: { id: 'whiff-jump', label: '🎈 Salto al Vacío', type: 'bad' },
          preview: [{ type: 'arc', from: [195, 355], to: [215, 330] }],
          feedbackTitle: 'Quedaste colgado en el aire y BL_Bachira te fusiló abajo',
          banter: 'Saltaste demasiado temprano por ansiedad, caíste fuera de posición y BL_Bachira recibió la pelota mansa para meter gol.',
          lesson: 'En Rematch disputar pelotas muy altas en el aire suele fallar por timing/hitbox y te deja vendido. Leé el punto de caída en el piso.',
          animation: {
            duration: 2.8,
            tracks: {
              franchuta: [
                { t: 0, x: 195, y: 355 },
                { t: 0.65, x: 215, y: 315 },
                { t: 1.3, x: 235, y: 325 }
              ],
              ball: [
                { t: 0, x: 225, y: 245, z: 1.0 },
                { t: 1.15, x: 205, y: 388, z: 0.25 },
                { t: 1.8, x: 48, y: 352, z: 0.1 }
              ],
              bl_bachira: [
                { t: 0, x: 215, y: 395 },
                { t: 1.15, x: 205, y: 388 }
              ]
            },
            events: [
              { t: 0.65, type: 'dribble', x: 215, y: 315 },
              { t: 1.16, type: 'shot', x: 205, y: 388 },
              { t: 1.2, type: 'bubble', actorId: 'bl_bachira', text: '¿A qué saltaste? 🐝⚽', duration: 1.4 },
              { t: 1.8, type: 'fail', x: 48, y: 352 },
              { t: 1.8, type: 'banner', text: 'MAL TIMING AÉREO · GOL', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Leer el punto de caída, ganar posición con el cuerpo y despejar por banda',
          sub: 'Te plantás firme en la marca de caída delante de BL_Bachira y salís por afuera.',
          verdict: 'good',
          badgeTag: { id: 'drop-reader', label: '🎯 Lector de Caídas', type: 'good' },
          preview: [
            { type: 'line', from: [195, 355], to: [200, 385] },
            { type: 'line', from: [200, 385], to: [425, 495] }
          ],
          feedbackTitle: '¡Ganaste la posición y limpiaste el peligro por banda!',
          banter: 'No saltaste a lo loco: te paraste firme en el punto de caída delante de BL_Bachira y apenas bajó la sacaste limpia hacia Neo.',
          lesson: 'Mirar el indicador azul de caída en el piso y ganar el espacio con tu cuerpo es mucho más confiable que tirarte a cabecear a ciegas.',
          animation: {
            duration: 2.9,
            tracks: {
              franchuta: [
                { t: 0, x: 195, y: 355 },
                { t: 0.85, x: 196, y: 385 }
              ],
              ball: [
                { t: 0, x: 225, y: 245, z: 1.0 },
                { t: 1.15, x: 198, y: 385, z: 0.1 },
                { t: 2.15, x: 430, y: 355, z: 0.25 }
              ],
              bl_bachira: [
                { t: 0, x: 215, y: 395 },
                { t: 1.15, x: 222, y: 405 }
              ]
            },
            events: [
              { t: 1.15, type: 'kick', x: 198, y: 385 },
              { t: 1.2, type: 'bubble', actorId: 'franchuta', text: '¡Mía la caída! Salimos 🐐', duration: 1.5 },
              { t: 2.15, type: 'success' },
              { t: 2.15, type: 'banner', text: '¡DESPEJE PRO POR BANDA!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Correr al primer palo donde ya está Octa',
          sub: 'Abandonar el segundo palo para reforzar el arco.',
          verdict: 'bad',
          badgeTag: { id: 'post-hugger', label: '🥅 Abrazapalos', type: 'bad' },
          preview: [{ type: 'line', from: [195, 355], to: [130, 275] }],
          feedbackTitle: 'Dejaste a BL_Bachira solo en el segundo palo',
          banter: 'Te fuiste a estorbar a Octa en el primer palo y BL_Bachira la bajó de pecho con tiempo para tomarse un café antes de definir.',
          lesson: 'No abandones tu marca en el segundo palo para tapar un sector que el arquero ya cubre.',
          animation: {
            duration: 2.7,
            tracks: {
              franchuta: [
                { t: 0, x: 195, y: 355 },
                { t: 0.9, x: 132, y: 280 }
              ],
              ball: [
                { t: 0, x: 225, y: 245, z: 1.0 },
                { t: 1.15, x: 212, y: 392, z: 0.15 },
                { t: 1.85, x: 48, y: 355, z: 0.1 }
              ]
            },
            events: [
              { t: 1.16, type: 'shot', x: 212, y: 392 },
              { t: 1.2, type: 'bubble', actorId: 'octa', text: '¡Estaba solo atrás mío!', duration: 1.5 },
              { t: 1.85, type: 'fail', x: 48, y: 355 },
              { t: 1.85, type: 'banner', text: 'SEGUNDO PALO REGALADO', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Quedarte quieto esperando que Lux baje desde mitad de cancha',
          sub: 'Confiar en que Lux llegue a defender a 999ms.',
          verdict: 'bad',
          badgeTag: { id: 'waiting-for-lux', label: '⏳ Esperando a Lux 999ms', type: 'bad' },
          preview: [{ type: 'line', from: [645, 310], to: [215, 395] }],
          feedbackTitle: 'Lux seguía cargando el mapa arriba y te clavaron gol',
          banter: 'Lux se teletransportó contra el banderín rival mientras BL_Bachira metía el gol solo en tu área.',
          lesson: 'Cada jugador defiende su zona inmediata: nunca delegues tu marca en alguien que está a 40 metros (¡y menos en 999ms!).',
          animation: {
            duration: 2.6,
            tracks: {
              ball: [
                { t: 0, x: 225, y: 245, z: 1.0 },
                { t: 1.15, x: 215, y: 392, z: 0.1 },
                { t: 1.8, x: 48, y: 348, z: 0.1 }
              ],
              lux: [
                { t: 0, x: 645, y: 310 },
                { t: 1.2, x: 645, y: 310 },
                { t: 1.28, x: 720, y: 120 }
              ]
            },
            events: [
              { t: 1.16, type: 'shot', x: 215, y: 392 },
              { t: 1.32, type: 'bubble', actorId: 'lux', text: 'Ya bajo esperen 📶', duration: 1.4 },
              { t: 1.8, type: 'fail', x: 48, y: 348 },
              { t: 1.8, type: 'banner', text: 'SIN MARCA · GOL RIVAL', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       DEFENSA 7 — DECISION (2 pro / 2 malas)
       Stamina al 15% en defensa: cerrar el medio vs. gastar EE en la esquina
       ===================================================================== */
    {
      id: 'def-7-stamina-defense',
      number: 7,
      mode: 'choice',
      role: 'DEFENSA · STAMINA AL 15%',
      roleCategory: 'Gestión de Stamina',
      validCount: 2,
      title: 'Defensa con stamina al 15%',
      prompt: 'Sos <strong>Neo</strong> bajando a defender con solo <strong>15% de stamina</strong>. <strong>VerduraGamer</strong> está encerrado sin ángulo en la esquina superior izquierda, mientras <strong>Nanzissmo</strong> entra solo por tu medialuna.',
      actorId: 'neo',
      players: [
        // 107th
        { id: 'zoto', name: 'Zoto (GK)', avatar: 'zoto', team: 'ally', x: 108, y: 272, isGK: true },
        { id: 'neo', name: 'Neo (15% ⚡)', avatar: 'neo', team: 'ally', x: 265, y: 245, isActor: true },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 445, y: 280 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 525, y: 410 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 640, y: 245 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 145, y: 112 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 315, y: 345 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 470, y: 355 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 560, y: 205 }
      ],
      ball: { x: 140, y: 122 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Gastar tu último Extra Effort corriendo a chocar a VerduraGamer en la esquina',
          sub: 'Ir con todo a quitarle la pelota en el córner.',
          verdict: 'bad',
          badgeTag: { id: 'corner-chaser', label: '🪫 Perseguidor de Esquinas', type: 'bad' },
          preview: [{ type: 'line', from: [265, 245], to: [152, 122] }],
          feedbackTitle: 'Llegaste fundido y regalaste el pase gol a la medialuna',
          banter: 'Desde la esquina VerduraGamer no podía meter gol, pero al correrlo le dejaste toda la medialuna libre para que Nanzissmo fusile a Zoto.',
          lesson: 'Un rival encerrado en la esquina NO es peligro directo de gol. Gastar tu última stamina en perseguirlo regala el centro del área.',
          animation: {
            duration: 2.9,
            tracks: {
              neo: [
                { t: 0, x: 265, y: 245 },
                { t: 1.0, x: 162, y: 128 }
              ],
              ball: [
                { t: 0, x: 140, y: 122, z: 0 },
                { t: 0.8, x: 140, y: 122, z: 0 },
                { t: 1.5, x: 265, y: 320, z: 0 },
                { t: 2.15, x: 48, y: 342, z: 0.1 }
              ],
              nanzissmo: [
                { t: 0, x: 315, y: 345 },
                { t: 1.5, x: 268, y: 320 }
              ]
            },
            events: [
              { t: 0.82, type: 'kick', x: 140, y: 122 },
              { t: 1.52, type: 'shot', x: 265, y: 320 },
              { t: 1.55, type: 'bubble', actorId: 'nanzissmo', text: 'Gracias por abrirme el medio 😎', duration: 1.5 },
              { t: 2.15, type: 'fail', x: 48, y: 342 },
              { t: 2.15, type: 'banner', text: 'MEDIALUNA REGALADA · GOL', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Trotar recuperando stamina para pegarte a Nanzissmo en tu medialuna',
          sub: 'Cubrís al verdadero definidor y recuperás aire para despejar.',
          verdict: 'good',
          badgeTag: { id: 'zone-guardian', label: '🛡️ Guardián de la Medialuna', type: 'good' },
          preview: [{ type: 'line', from: [265, 245], to: [270, 320] }],
          feedbackTitle: '¡Defensa con cabeza! Anulaste el peligro real',
          banter: 'Recuperaste stamina cerrando el medio, le ganaste la anticipación a Nanzissmo y saliste limpio con Octa.',
          lesson: 'Con poca stamina, defendé siempre la zona central (el eje de gol) y dejá que el rival sin ángulo se aburra en la esquina.',
          animation: {
            duration: 2.8,
            tracks: {
              neo: [
                { t: 0, x: 265, y: 245 },
                { t: 0.85, x: 262, y: 318 }
              ],
              nanzissmo: [
                { t: 0, x: 315, y: 345 },
                { t: 1.35, x: 282, y: 325 }
              ],
              ball: [
                { t: 0, x: 140, y: 122, z: 0 },
                { t: 0.75, x: 140, y: 122, z: 0 },
                { t: 1.4, x: 260, y: 315, z: 0 },
                { t: 2.2, x: 445, y: 280, z: 0 }
              ]
            },
            events: [
              { t: 0.76, type: 'kick', x: 140, y: 122 },
              { t: 1.4, type: 'block', x: 260, y: 315 },
              { t: 1.45, type: 'bubble', actorId: 'neo', text: '¡Cerrado el medio papá! 🔋', duration: 1.5 },
              { t: 1.65, type: 'kick', x: 260, y: 315 },
              { t: 2.2, type: 'success' },
              { t: 2.2, type: 'banner', text: '¡PASE A MEDIALUNA ANULADO!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Pararte en la línea de pase entre la esquina y la medialuna',
          sub: 'Sin gastar sprint, cortás el ángulo del pase atrás y obligás al rival a dudar.',
          verdict: 'good',
          badgeTag: { id: 'lane-cutter', label: '✂️ Cortador de Líneas', type: 'good' },
          preview: [{ type: 'line', from: [265, 245], to: [215, 235] }],
          feedbackTitle: '¡Línea de pase cerrada! Robo limpio sin gastar aire',
          banter: 'Te plantaste justo en el medio de la diagonal hacia Nanzissmo. VerduraGamer tiró el pase igual y te cayó mansita en los pies.',
          lesson: 'Posicionarte en la línea de pase te ahorra toda la stamina y ahoga las opciones del rival en la esquina.',
          animation: {
            duration: 2.7,
            tracks: {
              neo: [
                { t: 0, x: 265, y: 245 },
                { t: 0.75, x: 212, y: 235 }
              ],
              ball: [
                { t: 0, x: 140, y: 122, z: 0 },
                { t: 0.75, x: 140, y: 122, z: 0 },
                { t: 1.25, x: 212, y: 235, z: 0 },
                { t: 2.1, x: 445, y: 280, z: 0 }
              ]
            },
            events: [
              { t: 0.76, type: 'kick', x: 140, y: 122 },
              { t: 1.25, type: 'block', x: 212, y: 235 },
              { t: 1.3, type: 'bubble', actorId: 'verdura', text: 'Uh me tapó todo 🥦😤', duration: 1.4 },
              { t: 1.55, type: 'kick', x: 212, y: 235 },
              { t: 2.15, type: 'success' },
              { t: 2.15, type: 'banner', text: '¡LÍNEA DE PASE CORTADA!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Meterte adentro de tu arco al lado de Zoto',
          sub: 'Hacer bulto en la línea y dejar que pateen desde afuera.',
          verdict: 'bad',
          badgeTag: { id: 'goal-camper', label: '⛺ Acampando en el Arco', type: 'bad' },
          preview: [{ type: 'line', from: [265, 245], to: [105, 330] }],
          feedbackTitle: 'Nanzissmo recibió solo en la medialuna y te fusiló',
          banter: 'Al meterte debajo del arco le regalaste 15 metros de pasto libre a Nanzissmo para elegir el ángulo.',
          lesson: 'Tu arquero ya cubre la línea de gol: vos defendés la medialuna y las líneas de pase afuera del área chica.',
          animation: {
            duration: 2.8,
            tracks: {
              neo: [
                { t: 0, x: 265, y: 245 },
                { t: 0.9, x: 108, y: 332 }
              ],
              ball: [
                { t: 0, x: 140, y: 122, z: 0 },
                { t: 0.8, x: 140, y: 122, z: 0 },
                { t: 1.45, x: 268, y: 320, z: 0 },
                { t: 2.05, x: 48, y: 260, z: 0.15 }
              ],
              nanzissmo: [
                { t: 0, x: 315, y: 345 },
                { t: 1.45, x: 268, y: 320 }
              ]
            },
            events: [
              { t: 0.82, type: 'kick', x: 140, y: 122 },
              { t: 1.46, type: 'shot', x: 268, y: 320 },
              { t: 1.5, type: 'bubble', actorId: 'zoto', text: '¡Salí de mi arco Neo!', duration: 1.4 },
              { t: 2.05, type: 'fail', x: 48, y: 260 },
              { t: 2.05, type: 'banner', text: 'FUSILADO DESDE MEDIALUNA', style: 'bad' }
            ]
          }
        }
      ]
    }
  ];

  window.RematchDefenseScenarios = DEFENSE_SCENARIOS;
})();
