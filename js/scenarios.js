(function () {
  'use strict';

  // Pitch constants shared with engine.js
  // ViewBox: 1000 x 620
  // Walled Arena: x in [70, 930], y in [50, 570]
  // Goals: y in [240, 380], Left goal x: 34..70 (107th), Right goal x: 930..966 (Rivals)
  // Right penalty box: x in [775, 930], y in [145, 475]; Medialuna arc: x in [707..775], y in [245..375]
  // Left penalty box:  x in [70, 225],  y in [145, 475]; Medialuna arc: x in [225..293], y in [245..375]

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

  const SCENARIOS = [
    /* =====================================================================
       ESCENA 1 — DECISION (2 correctas / 2 incorrectas)
       Trolleada: Pase largo apurado a la medialuna cuando hay alguien libre
       en la otra banda O Cacatua libre en tu mitad de cancha.
       ===================================================================== */
    {
      id: 'scene-1-medialuna-rush',
      number: 1,
      mode: 'choice',
      role: 'EXTREMO · SALIDA',
      roleCategory: 'Visión y Salida',
      validCount: 2,
      title: 'Salida desde banda izquierda',
      prompt: 'Sos <strong>Octa</strong> con la pelota en banda izquierda. <strong>Neo</strong> está en la medialuna rodeado por 3 rivales, <strong>Cacatua</strong> apoya en tu mitad y <strong>Franchuta</strong> espera abierto en la otra banda.',
      actorId: 'octa',
      players: [
        // Team 107th (left -> right)
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 310, y: 155, isActor: true },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 380, y: 350 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 640, y: 495 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 725, y: 295 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 405, y: 175 },
        { id: 'bad_carlos', name: 'BAD_Carlos', avatar: 'bad', team: 'enemy', x: 685, y: 255 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 755, y: 325 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 665, y: 340 }
      ],
      ball: { x: 332, y: 162 },
      intro: {
        duration: 1.85,
        tracks: {
          ball: [
            { t: 0, x: 132, y: 300, z: 0 },
            { t: 0.35, x: 132, y: 300, z: 0 },
            { t: 1.45, x: 332, y: 162, z: 0.2 },
            { t: 1.85, x: 332, y: 162, z: 0 }
          ],
          octa: [
            { t: 0, x: 225, y: 195 },
            { t: 1.85, x: 310, y: 155 }
          ],
          franchuta: [
            { t: 0, x: 480, y: 455 },
            { t: 1.85, x: 640, y: 495 }
          ],
          elnene: [
            { t: 0, x: 495, y: 210 },
            { t: 1.85, x: 405, y: 175 }
          ],
          neo: [
            { t: 0, x: 645, y: 290 },
            { t: 1.85, x: 725, y: 295 }
          ]
        },
        events: [
          { t: 0.36, type: 'kick', x: 132, y: 300 }
        ]
      },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Pelotazo largo directo a la medialuna',
          sub: 'Forzar rápido la jugada de volea para Neo aunque haya 3 marcas encima.',
          verdict: 'bad',
          badgeTag: { id: 'medialuna-addict', label: '🚀 Adicto al Pelotazo a Medialuna', type: 'bad' },
          preview: [{ type: 'arc', from: [332, 162], to: [720, 295] }],
          feedbackTitle: 'Regalaste la posesión y te comiste la contra',
          banter: 'Tiraste el clásico misil a la medialuna con tres tipos de BAD y Blue Lock esperando abajo. BAD_Carlos la bajó con el pecho y ElNene se fue solo.',
          lesson: 'En Rematch no hace falta forzar la medialuna en 1 segundo. Si hay 3 rivales amontonados en el centro, tocá simple a Cacatua o abrí hacia la banda libre.',
          animation: {
            duration: 3.1,
            tracks: {
              ball: [
                { t: 0, x: 332, y: 162, z: 0 },
                { t: 0.65, x: 520, y: 225, z: 1.0 },
                { t: 1.25, x: 688, y: 262, z: 0.05 },
                { t: 1.85, x: 465, y: 190, z: 0 },
                { t: 2.65, x: 185, y: 285, z: 0 }
              ],
              bad_carlos: [
                { t: 0, x: 685, y: 255 },
                { t: 1.25, x: 688, y: 265 },
                { t: 1.7, x: 635, y: 255 }
              ],
              elnene: [
                { t: 0, x: 405, y: 175 },
                { t: 1.85, x: 450, y: 190 },
                { t: 2.65, x: 205, y: 278 }
              ],
              neo: [
                { t: 0, x: 725, y: 295 },
                { t: 1.25, x: 718, y: 285 }
              ],
              franchuta: [
                { t: 0, x: 640, y: 495 },
                { t: 1.4, x: 700, y: 490 }
              ]
            },
            events: [
              { t: 0.05, type: 'shot', x: 332, y: 162 },
              { t: 0.35, type: 'bubble', actorId: 'franchuta', text: '¡ESTOY SOLO ACÁ ABAJO!', duration: 1.7 },
              { t: 1.25, type: 'block', x: 688, y: 262 },
              { t: 1.35, type: 'bubble', actorId: 'bad_carlos', text: 'Gracias por el regalo 😎', duration: 1.6 },
              { t: 2.1, type: 'bubble', actorId: 'zoto', text: 'Otra vez la contra solo...', duration: 1.6 },
              { t: 2.55, type: 'fail' },
              { t: 2.55, type: 'banner', text: 'INTERCEPTADA · CONTRA EN CONTRA', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Cambio de frente seguro a Franchuta libre',
          sub: 'Abrís la cancha hacia la banda derecha donde no tiene marca.',
          verdict: 'good',
          badgeTag: { id: 'vision-pro', label: '👁️ Visión de Cancha 107th', type: 'good' },
          preview: [{ type: 'line', from: [332, 162], to: [655, 488] }],
          feedbackTitle: '¡Pase de crack! Rompiste toda la defensa',
          banter: 'Franchuta recibió con 20 metros de pasto libre, arrastró la marca de Nanzissmo y dejó a Neo completamente solo en el área para el gol.',
          lesson: 'Cambiar de lado hacia el compañero libre obliga a los rivales a correr cruzados y desarma el bloque defensivo. Paciencia primero, medialuna después.',
          animation: {
            duration: 3.2,
            tracks: {
              ball: [
                { t: 0, x: 332, y: 162, z: 0 },
                { t: 0.55, x: 500, y: 330, z: 0.45 },
                { t: 1.05, x: 668, y: 488, z: 0 },
                { t: 1.75, x: 765, y: 455, z: 0 },
                { t: 2.25, x: 765, y: 295, z: 0.25 },
                { t: 2.75, x: 948, y: 298, z: 0.1 }
              ],
              franchuta: [
                { t: 0, x: 640, y: 495 },
                { t: 1.05, x: 668, y: 488 },
                { t: 1.75, x: 765, y: 455 }
              ],
              nanzissmo: [
                { t: 0, x: 755, y: 325 },
                { t: 1.85, x: 770, y: 418 }
              ],
              bl_isagi: [
                { t: 0, x: 665, y: 340 },
                { t: 1.85, x: 710, y: 415 }
              ],
              neo: [
                { t: 0, x: 725, y: 295 },
                { t: 2.25, x: 768, y: 292 }
              ],
              bad_gk: [
                { t: 0, x: 892, y: 310 },
                { t: 1.9, x: 892, y: 355 },
                { t: 2.75, x: 892, y: 335 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 332, y: 162 },
              { t: 1.05, type: 'bubble', actorId: 'franchuta', text: '¡Así sí Octa! Vamo', duration: 1.4 },
              { t: 1.78, type: 'kick', x: 765, y: 455 },
              { t: 2.26, type: 'shot', x: 765, y: 295 },
              { t: 2.32, type: 'bubble', actorId: 'neo', text: 'Adentro papá 🔥', duration: 1.5 },
              { t: 2.75, type: 'goal', x: 948, y: 298 },
              { t: 2.75, type: 'banner', text: '¡GOLAZO DE 107th!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Gambetear de frente contra ElNene y BAD_Carlos',
          sub: 'Meter 3 bicicletas hacia adelante sin mirar a nadie.',
          verdict: 'bad',
          badgeTag: { id: 'ego-dribbler', label: '🌀 Modo Blue Lock Activado', type: 'bad' },
          preview: [{ type: 'zigzag', from: [332, 162], to: [515, 210] }],
          feedbackTitle: 'Te comieron entre dos en 1 segundo',
          banter: 'Hiciste dos firuletes en la cara de ElNene, chocaste contra BAD_Carlos y te spammearon "Buen trabajo!" en el chat.',
          lesson: 'Gambetear en tu propia salida sin cobertura es regalar medio gol. Cuando tenés ventaja numérica por fuera o al medio, la pelota siempre corre más rápido que vos.',
          animation: {
            duration: 2.7,
            tracks: {
              octa: [
                { t: 0, x: 310, y: 155 },
                { t: 0.45, x: 365, y: 138 },
                { t: 0.85, x: 400, y: 182 },
                { t: 1.25, x: 430, y: 168 }
              ],
              ball: [
                { t: 0, x: 332, y: 162, z: 0 },
                { t: 0.45, x: 382, y: 142, z: 0.35 },
                { t: 0.85, x: 416, y: 178, z: 0 },
                { t: 1.25, x: 438, y: 172, z: 0 },
                { t: 2.15, x: 255, y: 245, z: 0 }
              ],
              elnene: [
                { t: 0, x: 405, y: 175 },
                { t: 1.25, x: 432, y: 175 },
                { t: 2.15, x: 270, y: 242 }
              ]
            },
            events: [
              { t: 0.35, type: 'dribble', x: 375, y: 142 },
              { t: 0.75, type: 'dribble', x: 410, y: 175 },
              { t: 1.25, type: 'block', x: 438, y: 172 },
              { t: 1.3, type: 'bubble', actorId: 'elnene', text: '¡Buen trabajo! 🤡', duration: 1.5 },
              { t: 1.75, type: 'bubble', actorId: 'cacatua', text: 'Pasala hermano...', duration: 1.4 },
              { t: 2.2, type: 'fail' },
              { t: 2.2, type: 'banner', text: 'PERDIDA EN SALIDA', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Pase corto seguro a Cacatua en tu mitad de la cancha',
          sub: 'Tocás simple con Cacatua libre para salir ordenado y abrir la jugada.',
          verdict: 'good',
          badgeTag: { id: 'safe-pivot', label: '🧠 Salida Segura con Pivot', type: 'good' },
          preview: [{ type: 'line', from: [332, 162], to: [380, 350] }],
          feedbackTitle: '¡Salida prolija! Tocaste seguro con Cacatua',
          banter: 'Saliste limpio de la presión de ElNene dándosela a Cacatua en tu campo. Cacatua giró cómodo, habilitó a Franchuta y armaron un golazo de equipo.',
          lesson: 'El pase corto y seguro al compañero libre en tu mitad es tan válido como el cambio de frente: mantenés la posesión, superás la presión y organizás el ataque sin regalar nada.',
          animation: {
            duration: 3.3,
            tracks: {
              ball: [
                { t: 0, x: 332, y: 162, z: 0 },
                { t: 0.65, x: 382, y: 348, z: 0 },
                { t: 1.35, x: 665, y: 488, z: 0 },
                { t: 2.15, x: 795, y: 430, z: 0 },
                { t: 2.75, x: 948, y: 340, z: 0.1 }
              ],
              cacatua: [
                { t: 0, x: 380, y: 350 },
                { t: 0.65, x: 382, y: 348 },
                { t: 1.35, x: 430, y: 360 }
              ],
              franchuta: [
                { t: 0, x: 640, y: 495 },
                { t: 1.35, x: 665, y: 488 },
                { t: 2.15, x: 795, y: 430 }
              ],
              elnene: [
                { t: 0, x: 405, y: 175 },
                { t: 1.1, x: 365, y: 245 }
              ],
              bad_gk: [
                { t: 0, x: 892, y: 310 },
                { t: 2.75, x: 892, y: 348 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 332, y: 162 },
              { t: 0.68, type: 'bubble', actorId: 'cacatua', text: '¡Bien tocada Octa!', duration: 1.2 },
              { t: 0.85, type: 'kick', x: 382, y: 348 },
              { t: 1.5, type: 'bubble', actorId: 'franchuta', text: '¡A cobrar! 🐐', duration: 1.4 },
              { t: 2.16, type: 'shot', x: 795, y: 430 },
              { t: 2.75, type: 'goal', x: 948, y: 340 },
              { t: 2.75, type: 'banner', text: '¡SALIDA LIMPIA + GOL!', style: 'good' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ESCENA 2 — INTERACTIVE DRAG-TO-PASS ("¿Dónde pasás la bocha?")
       Incluye: Pase Raso/Pared + Pase Elevado (Volea a Zoto!), reacción de
       AUTOGOL al patearse al propio arco y reacción de "todo cagón" atrás.
       ===================================================================== */
    {
      id: 'scene-2-drag-midfield',
      number: 2,
      mode: 'drag',
      role: 'MEDIOCAMPO · ARMADOR',
      roleCategory: 'Visión y Salida',
      validCount: 3,
      title: '¿Dónde pasás la bocha?',
      prompt: 'Sos <strong>Cacatua</strong> en el medio bajo presión. <strong>Arrastrá la pelota</strong> para resolver la jugada: abajo podés alternar entre <strong>Pase Raso / Pared</strong> y <strong>Pase Elevado / Volea</strong>.',
      dragHint: 'Elegí Raso/Pared o Elevado/Volea y arrastrá la pelota hacia tu destino.',
      actorId: 'cacatua',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 430, y: 310, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 695, y: 120 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 590, y: 500 },
        { id: 'lux', name: 'Lux (999ms)', avatar: 'lux', team: 'ally', x: 725, y: 310, laggy: true },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Lucas', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 545, y: 215 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 540, y: 335 },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 750, y: 270 },
        { id: 'bl_rin', name: 'BL_Rin', avatar: 'bluelock', team: 'enemy', x: 745, y: 355 }
      ],
      ball: { x: 452, y: 310 },
      zones: [],
      guides: [],
      evaluateDrop(drop) {
        const bx = 452;
        const by = 310;
        const isLob = drop.passType === 'lob';

        // 0. AUTOGOL: shooting/passing into own left goal!
        const ownGoalAim =
          !drop.isWallBounce &&
          drop.finalX <= 165 &&
          drop.finalY >= 195 &&
          drop.finalY <= 425;

        if (ownGoalAim) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'own-goal', label: '🤦‍♂️ Goleador en Contra', type: 'bad' },
            feedbackTitle: isLob ? '¡Emboquillaste a tu propio arquero!' : '¡LA CLAVASTE EN TU PROPIO ARCO!',
            banter: isLob
              ? 'Le tiraste un globo perfecto por arriba a Octa y metiste un golazo... ¡EN CONTRA! ElNene y VerduraGamer te aplauden en el chat.'
              : 'Te diste vuelta y fusilaste a Octa a quemarropa. Oficialmente estás jugando para Team BAD.',
            lesson: 'El arco rival es el de la DERECHA. Antes de patear, asegurate de mirar para qué lado ataca 107th.',
            animation: {
              duration: 2.8,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.7, x: 245, y: 300, z: isLob ? 1.0 : 0.1 },
                  { t: 1.35, x: 48, y: isLob ? 310 : 282, z: isLob ? 0.25 : 0.05 }
                ],
                octa: [
                  { t: 0, x: 112, y: 310 },
                  { t: 1.15, x: 120, y: 345 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                { t: 0.55, type: 'bubble', actorId: 'octa', text: '¿¡QUÉ HACÉS ANIMAL?!', duration: 1.7 },
                { t: 1.35, type: 'fail', x: 48, y: 305 },
                { t: 1.45, type: 'bubble', actorId: 'elnene', text: 'Gracias crack 😂🔥', duration: 1.5 },
                { t: 1.4, type: 'banner', text: '¡AUTOGOL DE 107th!', style: 'bad' }
              ]
            }
          };
        }

        // 0b. Jugar para atrás todo cagón (passing back into own half)
        if (drop.finalX < 365) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'chicken-backpass', label: '🐔 Pase Atrás Todo Cagón', type: 'bad' },
            feedbackTitle: 'Jugaste para atrás todo cagón',
            banter: 'Tenías a Franchuta solo abajo y a Zoto arriba para volea o pared, pero te agarró pánico escénico y la devolviste para atrás con toda la cancha libre adelante.',
            lesson: 'Descargar atrás sirve cuando estás encerrado sin ángulo (como en el córner), NO cuando tenés dos compañeros desmarcados para romper líneas.',
            animation: {
              duration: 2.6,
              tracks: {
                ball: drop.isWallBounce
                  ? [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.55, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                      { t: 1.25, x: drop.finalX, y: drop.finalY, z: 0 }
                    ]
                  : [
                      { t: 0, x: bx, y: by, z: 0 },
                      { t: 0.55, x: (bx + drop.finalX) / 2, y: (by + drop.finalY) / 2, z: isLob ? 0.85 : 0 },
                      { t: 1.15, x: drop.finalX, y: drop.finalY, z: 0 }
                    ],
                octa: [
                  { t: 0, x: 112, y: 310 },
                  { t: 1.25, x: Math.min(240, drop.finalX - 20), y: drop.finalY }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                ...(drop.isWallBounce ? [{ t: 0.55, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
                { t: 0.85, type: 'bubble', actorId: 'franchuta', text: 'Dale cagón, estamos solos arriba 🐔', duration: 1.7 },
                { t: 1.35, type: 'bubble', actorId: 'zoto', text: '¿¡Para atrás por qué?!', duration: 1.5 },
                { t: 1.85, type: 'fail' },
                { t: 1.85, type: 'banner', text: 'PASE ATRÁS TODO CAGÓN', style: 'bad' }
              ]
            }
          };
        }

        // 1. PASE POR VOLEA (Elevado) directo a Zoto por arriba de ElNene!
        if (isLob && !drop.isWallBounce && drop.finalX >= 565 && drop.finalY <= 235) {
          const rx = Math.max(665, Math.min(820, drop.finalX));
          const ry = Math.max(95, Math.min(185, drop.finalY));
          return {
            verdict: 'good',
            badgeTag: { id: 'volley-maestro', label: '🏐 Pase de Volea Quirúrgico', type: 'good' },
            feedbackTitle: '¡Pase bombeado por arriba y VOLEA de Zoto!',
            banter: 'ElNene saltó al pedo porque se la pasaste por arriba con altura perfecta. Zotito la agarró de volea sin dejarla caer y la clavó al ángulo.',
            lesson: 'Cuando un defensor tapa la línea rasante, el pase elevado (volea) lo saltea limpiamente y deja a tu compañero perfilado para definir de primera.',
            animation: {
              duration: 3.0,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.6, x: (bx + rx) / 2, y: (by + ry) / 2, z: 1.05 },
                  { t: 1.25, x: rx, y: ry, z: 0.32 },
                  { t: 1.9, x: 948, y: 274, z: 0.15 }
                ],
                zoto: [
                  { t: 0, x: 695, y: 120 },
                  { t: 1.25, x: rx, y: ry }
                ],
                elnene: [
                  { t: 0, x: 545, y: 215 },
                  { t: 0.75, x: 565, y: 205 }
                ],
                bad_gk: [
                  { t: 0, x: 892, y: 310 },
                  { t: 1.9, x: 892, y: 288 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.62, type: 'bubble', actorId: 'elnene', text: '¡Por arriba no llego!', duration: 1.3 },
                { t: 1.25, type: 'shot', x: rx, y: ry },
                { t: 1.3, type: 'bubble', actorId: 'zoto', text: '¡TOMÁ VOLEA! 🏐🔥', duration: 1.5 },
                { t: 1.9, type: 'goal', x: 948, y: 274 },
                { t: 1.9, type: 'banner', text: '¡PASE DE VOLEA + GOLAZO!', style: 'good' }
              ]
            }
          };
        }

        // 2. Wall bounce off TOP wall toward Zoto!
        if (drop.isWallBounce && drop.wallSide === 'top' && drop.wallHit.x >= 445 && drop.wallHit.x <= 720) {
          const hit = drop.wallHit;
          const landX = Math.max(660, Math.min(820, drop.finalX));
          const landY = Math.max(90, Math.min(200, drop.finalY));
          return {
            verdict: 'good',
            badgeTag: { id: 'wall-wizard', label: '🧱 Mago de las Paredes', type: 'good' },
            feedbackTitle: '¡Pase con pared de otro planeta!',
            banter: 'ElNene salió a cortar la línea directa y la pelota le pasó por detrás rebotando en la pared. Zoto quedó mano a mano y la clavó.',
            lesson: 'En Rematch las paredes son tu sexto jugador: cuando un rival tapa la línea recta de pase, un rebote en la banda lo deja pagando instantáneamente.',
            animation: {
              duration: 3.0,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: hit.x, y: hit.y, z: isLob ? 0.55 : 0 },
                  { t: 1.35, x: landX, y: landY, z: isLob ? 0.25 : 0 },
                  { t: 2.0, x: 815, y: 200, z: 0 },
                  { t: 2.55, x: 948, y: 280, z: 0.1 }
                ],
                zoto: [
                  { t: 0, x: 695, y: 120 },
                  { t: 1.35, x: landX, y: landY },
                  { t: 2.0, x: 810, y: 205 }
                ],
                elnene: [
                  { t: 0, x: 545, y: 215 },
                  { t: 0.9, x: 580, y: 180 },
                  { t: 1.8, x: 680, y: 195 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.65, type: 'wall', x: hit.x, y: hit.y },
                { t: 0.72, type: 'bubble', actorId: 'elnene', text: '¿¡Y ESA PARED?!', duration: 1.4 },
                { t: 1.4, type: 'bubble', actorId: 'zoto', text: '¡Qué pase Cacatua!', duration: 1.4 },
                { t: 2.02, type: 'shot', x: 815, y: 200 },
                { t: 2.55, type: 'goal', x: 948, y: 280 },
                { t: 2.55, type: 'banner', text: '¡PARED PERFECTA + GOL!', style: 'good' }
              ]
            }
          };
        }

        // 3. Pass to Franchuta / open bottom-right space! (works ground OR lob)
        const hitFranchuta =
          !drop.isWallBounce &&
          drop.targetX >= 530 &&
          drop.targetX <= 860 &&
          drop.targetY >= 415 &&
          drop.targetY <= 565;

        const bounceBottomToFranchuta =
          drop.isWallBounce &&
          drop.wallSide === 'bottom' &&
          drop.finalX >= 550 &&
          drop.finalY >= 400;

        if (hitFranchuta || bounceBottomToFranchuta) {
          const rx = Math.max(610, Math.min(785, drop.finalX));
          const ry = Math.max(445, Math.min(525, drop.finalY));
          const ballTrack = drop.isWallBounce
            ? [
                { t: 0, x: bx, y: by, z: 0 },
                { t: 0.6, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                { t: 1.25, x: rx, y: ry, z: 0 },
                { t: 1.9, x: 810, y: 425, z: 0 },
                { t: 2.5, x: 948, y: 342, z: 0.12 }
              ]
            : [
                { t: 0, x: bx, y: by, z: 0 },
                { t: 0.5, x: (bx + rx) / 2, y: (by + ry) / 2, z: isLob ? 0.9 : 0 },
                { t: 1.0, x: rx, y: ry, z: isLob ? 0.15 : 0 },
                { t: 1.8, x: 810, y: 420, z: 0 },
                { t: 2.45, x: 948, y: 342, z: 0.12 }
              ];
          const events = [
            { t: 0.04, type: 'kick', x: bx, y: by },
            ...(drop.isWallBounce ? [{ t: 0.6, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
            { t: 1.05, type: 'bubble', actorId: 'franchuta', text: isLob ? 'Bajadita estilo Messi 🐐' : 'Al vacío como Messi 🐐', duration: 1.5 },
            { t: 1.85, type: 'shot', x: 810, y: 420 },
            { t: 2.48, type: 'goal', x: 948, y: 342 },
            { t: 2.48, type: 'banner', text: '¡PASE AL ESPACIO + GOL!', style: 'good' }
          ];
          return {
            verdict: 'good',
            badgeTag: { id: 'space-passer', label: '🎯 Pase al Vacío Limpio', type: 'good' },
            feedbackTitle: '¡Habilitaste al compañero libre!',
            banter: 'Mientras todos miraban el medio, se la pusiste redonda al espacio a Franchuta. Encaró solo al área y la mandó a guardar.',
            lesson: 'Poner la pelota en el espacio libre de tu compañero desmarcado le permite correr sin frenar y generar mano a mano.',
            animation: {
              duration: 2.95,
              tracks: {
                ball: ballTrack,
                franchuta: [
                  { t: 0, x: 590, y: 500 },
                  { t: drop.isWallBounce ? 1.25 : 1.0, x: rx, y: ry },
                  { t: 1.85, x: 805, y: 420 }
                ],
                bl_rin: [
                  { t: 0, x: 745, y: 355 },
                  { t: 2.0, x: 790, y: 445 }
                ]
              },
              events
            }
          };
        }

        // 4. Ground direct pass to Zoto -> blocked by ElNene!
        if (!isLob && !drop.isWallBounce && drop.targetX >= 520 && drop.targetY <= 235) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'straight-intercept', label: '🚧 Pase Directo Telegrafiado', type: 'bad' },
            feedbackTitle: 'ElNene te leyó el pase raso',
            banter: 'Quisiste pasarla por abajo directo a Zoto atravesando a ElNene. ¡Ahí tenías que tirársela de VOLEA por arriba o rebotarla contra la pared superior!',
            lesson: 'Si un defensor está parado en tu línea recta, no fuerces el pase raso: usá pase elevado (volea), rebote en pared o cambiá hacia Franchuta.',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.72, x: 552, y: 222, z: 0 },
                  { t: 1.85, x: 325, y: 245, z: 0 }
                ],
                elnene: [
                  { t: 0, x: 545, y: 215 },
                  { t: 0.72, x: 552, y: 222 },
                  { t: 1.85, x: 340, y: 248 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.72, type: 'block', x: 552, y: 222 },
                { t: 0.8, type: 'bubble', actorId: 'elnene', text: 'Re obvio por abajo 😜', duration: 1.5 },
                { t: 1.35, type: 'bubble', actorId: 'zoto', text: '¡Tirala de volea o pared!', duration: 1.5 },
                { t: 2.0, type: 'fail' },
                { t: 2.0, type: 'banner', text: 'INTERCEPTADA POR ELNENE', style: 'bad' }
              ]
            }
          };
        }

        // 5. Pass to Lux / crowded medialuna
        if (drop.finalX >= 640 && drop.finalY >= 225 && drop.finalY <= 405) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'lag-pass', label: '📶 Le Pasó a Lux en 999ms', type: 'bad' },
            feedbackTitle: 'Pelotazo a la medialuna tapada (y Lux con 999ms)',
            banter: 'Se la tiraste a Lux rodeado por Maquina Agricola y BL_Rin. Encima a Lux le subió el ping, se teletransportó para atrás y la perdió.',
            lesson: 'No fuerces pases al medio cuando hay doble marca cerrada. Buscá siempre las bandas libres, pases elevados o paredes.',
            animation: {
              duration: 2.7,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.55, x: 590, y: 310, z: isLob ? 1.0 : 0.45 },
                  { t: 1.05, x: 735, y: 295, z: 0 },
                  { t: 2.05, x: 525, y: 260, z: 0 }
                ],
                lux: [
                  { t: 0, x: 725, y: 310 },
                  { t: 0.85, x: 725, y: 310 },
                  { t: 0.92, x: 660, y: 350 },
                  { t: 1.5, x: 660, y: 350 }
                ],
                maquina: [
                  { t: 0, x: 750, y: 270 },
                  { t: 1.05, x: 738, y: 292 },
                  { t: 2.05, x: 540, y: 262 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.95, type: 'bubble', actorId: 'lux', text: 'ME DIO LAG 999ms 📶', duration: 1.6 },
                { t: 1.05, type: 'block', x: 735, y: 295 },
                { t: 1.35, type: 'bubble', actorId: 'maquina', text: 'Pasa la cosechadora 🚜', duration: 1.5 },
                { t: 2.1, type: 'fail' },
                { t: 2.1, type: 'banner', text: 'MEDIALUNA TAPADA · PERDIDA', style: 'bad' }
              ]
            }
          };
        }

        // 6. Ground pass cut by VerduraGamer
        const cutByVerdura = !isLob && pointToSegDist(540, 335, bx, by, drop.finalX, drop.finalY) < 42;
        if (cutByVerdura) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'verdura-victim', label: '🥦 Robado por VerduraGamer', type: 'bad' },
            feedbackTitle: 'La regalaste directo a VerduraGamer',
            banter: 'Le tiraste un pase raso a los pies a VerduraGamer teniendo a Franchuta libre abajo y a Zoto arriba.',
            lesson: 'Antes de soltar el pase raso, revisá quién está parado en tu línea de tiro. Podés cambiar de ángulo, usar pared o pasar por arriba de volea.',
            animation: {
              duration: 2.4,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.55, x: 538, y: 335, z: 0 },
                  { t: 1.75, x: 315, y: 325, z: 0 }
                ],
                verdura: [
                  { t: 0, x: 540, y: 335 },
                  { t: 1.75, x: 330, y: 325 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.55, type: 'block', x: 538, y: 335 },
                { t: 0.65, type: 'bubble', actorId: 'verdura', text: 'Comé vegetales 🥦', duration: 1.5 },
                { t: 1.9, type: 'fail' },
                { t: 1.9, type: 'banner', text: 'INTERCEPTADA EN EL MEDIO', style: 'bad' }
              ]
            }
          };
        }

        // 7. Fallback miss
        return {
          verdict: 'bad',
          badgeTag: { id: 'no-man-pass', label: '🤷 Pase a Nadie', type: 'bad' },
          feedbackTitle: 'La tiraste a la nada misma',
          banter: 'Tiraste la pelota a un lugar donde no había nadie de 107th. Los rivales llegaron caminando.',
          lesson: 'Tenías tres buenas salidas: pase al espacio abajo a Franchuta, pared superior a Zoto o pase elevado de volea a Zoto.',
          animation: {
            duration: 2.3,
            tracks: {
              ball: drop.isWallBounce
                ? [
                    { t: 0, x: bx, y: by, z: 0 },
                    { t: 0.6, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                    { t: 1.35, x: drop.finalX, y: drop.finalY, z: 0 }
                  ]
                : [
                    { t: 0, x: bx, y: by, z: 0 },
                    { t: 0.55, x: (bx + drop.finalX) / 2, y: (by + drop.finalY) / 2, z: isLob ? 0.85 : 0 },
                    { t: 1.15, x: drop.finalX, y: drop.finalY, z: 0 }
                  ]
            },
            events: [
              { t: 0.04, type: 'kick', x: bx, y: by },
              ...(drop.isWallBounce ? [{ t: 0.6, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
              { t: 1.15, type: 'bubble', actorId: 'franchuta', text: '¿A quién se la diste? 😭', duration: 1.5 },
              { t: 1.8, type: 'fail' },
              { t: 1.8, type: 'banner', text: 'PASE SIN DESTINO', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ESCENA 3 — DECISION (1 correcta / 3 incorrectas)
       ===================================================================== */
    {
      id: 'scene-3-last-defender',
      number: 3,
      mode: 'choice',
      role: 'ÚLTIMO DEFENSA (CIERRE)',
      roleCategory: 'Defensa y Cierre',
      validCount: 1,
      title: 'Ataque masivo en campo rival',
      prompt: 'Sos <strong>Zoto</strong>, el último defensor de 107th. Tus 3 compañeros atacan en el área rival. <strong>Nxzf</strong> se quedó colgado arriba esperando el pelotazo para quedar 1 vs 1 contra tu arquero-volero <strong>Octa</strong>.',
      actorId: 'zoto',
      players: [
        // 107th
        { id: 'octa', name: 'Octa (Volero)', avatar: 'octa', team: 'ally', x: 165, y: 310, isGK: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 465, y: 295, isActor: true },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 765, y: 225 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 815, y: 325 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 750, y: 410 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 790, y: 265 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 775, y: 375 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 710, y: 300 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 430, y: 260 }
      ],
      ball: { x: 792, y: 320 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Subir corriendo al área rival a buscar el gol',
          sub: '"Total ya está el arquero atrás, me mando a cabecear."',
          verdict: 'bad',
          badgeTag: { id: 'suicidal-cb', label: '🏃‍♂️ Último Defensa Suicida', type: 'bad' },
          preview: [{ type: 'line', from: [465, 295], to: [720, 295] }],
          feedbackTitle: 'Vendiste al arquero en un 1v1 imposible',
          banter: 'Apenas subiste, Nanzissmo la robó y le tiró el bochazo a Nxzf. Quedó solo contra Octa, le tiró dos amagues y gol cantado.',
          lesson: 'Si sos el último defensor, NUNCA abandones tu zona cuando ya hay 3 compañeros atacando. Dejar al arquero 1v1 en Rematch es prácticamente regalar un gol.',
          animation: {
            duration: 3.3,
            tracks: {
              zoto: [
                { t: 0, x: 465, y: 295 },
                { t: 1.0, x: 695, y: 295 },
                { t: 2.3, x: 560, y: 295 }
              ],
              ball: [
                { t: 0, x: 792, y: 320, z: 0 },
                { t: 0.65, x: 782, y: 272, z: 0 },
                { t: 1.25, x: 560, y: 260, z: 0.95 },
                { t: 1.75, x: 355, y: 268, z: 0 },
                { t: 2.45, x: 230, y: 300, z: 0 },
                { t: 2.9, x: 50, y: 345, z: 0.1 }
              ],
              nanzissmo: [
                { t: 0, x: 790, y: 265 },
                { t: 0.65, x: 785, y: 275 }
              ],
              nxzf: [
                { t: 0, x: 430, y: 260 },
                { t: 1.75, x: 355, y: 268 },
                { t: 2.45, x: 235, y: 298 }
              ],
              octa: [
                { t: 0, x: 165, y: 310 },
                { t: 2.2, x: 145, y: 290 },
                { t: 2.85, x: 118, y: 275 }
              ]
            },
            events: [
              { t: 0.65, type: 'block', x: 782, y: 272 },
              { t: 0.72, type: 'shot', x: 782, y: 272 },
              { t: 1.25, type: 'bubble', actorId: 'octa', text: '¿¡ZOTO DÓNDE TE FUISTE?!', duration: 1.8 },
              { t: 2.05, type: 'bubble', actorId: 'nxzf', text: '1v1 gratis papá 😈', duration: 1.5 },
              { t: 2.46, type: 'shot', x: 230, y: 300 },
              { t: 2.9, type: 'fail', x: 50, y: 345 },
              { t: 2.9, type: 'banner', text: 'GOL DE NXZF · ARQUERO VENDIDO', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Quedarte perfilado de cierre cubriendo a Nxzf',
          sub: 'Entre el rival y tu arco, cortando la línea de pase largo.',
          verdict: 'good',
          badgeTag: { id: 'wall-defender', label: '🛡️ Cierre Inexpugnable', type: 'good' },
          preview: [{ type: 'line', from: [465, 295], to: [395, 275] }],
          feedbackTitle: '¡Defensa de manual! Cortaste la contra',
          banter: 'Nanzissmo quiso mandar el pelotazo para Nxzf, pero estabas perfectamente parado: la cortaste de aire y reiniciaste el ataque de 107th.',
          lesson: 'Tu trabajo como último defensa es anular al delantero colgado y ser apoyo seguro para reiniciar. En Rematch se ganan más partidos cortando contras que subiendo los 4.',
          animation: {
            duration: 3.0,
            tracks: {
              zoto: [
                { t: 0, x: 465, y: 295 },
                { t: 0.8, x: 405, y: 272 },
                { t: 1.65, x: 420, y: 270 },
                { t: 2.4, x: 470, y: 290 }
              ],
              ball: [
                { t: 0, x: 792, y: 320, z: 0 },
                { t: 0.65, x: 785, y: 275, z: 0 },
                { t: 1.15, x: 605, y: 268, z: 0.85 },
                { t: 1.65, x: 420, y: 270, z: 0.08 },
                { t: 2.55, x: 735, y: 405, z: 0 }
              ],
              nxzf: [
                { t: 0, x: 430, y: 260 },
                { t: 1.65, x: 375, y: 258 }
              ],
              neo: [
                { t: 0, x: 750, y: 410 },
                { t: 2.55, x: 738, y: 405 }
              ]
            },
            events: [
              { t: 0.65, type: 'shot', x: 785, y: 275 },
              { t: 1.65, type: 'block', x: 420, y: 270 },
              { t: 1.7, type: 'bubble', actorId: 'nxzf', text: 'Uh me re leyó 😤', duration: 1.4 },
              { t: 1.95, type: 'kick', x: 420, y: 270 },
              { t: 2.25, type: 'bubble', actorId: 'octa', text: '¡Grande Zotito! 💙', duration: 1.5 },
              { t: 2.6, type: 'success' },
              { t: 2.6, type: 'banner', text: '¡CONTRA ANULADA!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Tirarle una barrida a Nxzf antes de que llegue la pelota',
          sub: 'Como no hay árbitro, lo bajás preventivamente.',
          verdict: 'bad',
          badgeTag: { id: 'slide-whiff', label: '🛝 Barrida al Aire', type: 'bad' },
          preview: [{ type: 'line', from: [465, 295], to: [415, 245] }],
          feedbackTitle: 'Te pasaste de largo y quedó solo igual',
          banter: 'Es verdad que no hay árbitro, pero Nxzf esquivó tu barrida con un saltito y mientras te levantabas ya estaba festejando el gol.',
          lesson: 'No gastes la barrida sin necesidad siendo último hombre: si errás, quedás tirado en el piso y dejás la autopista libre hacia tu arquero.',
          animation: {
            duration: 3.0,
            tracks: {
              zoto: [
                { t: 0, x: 465, y: 295 },
                { t: 0.9, x: 375, y: 215 },
                { t: 2.4, x: 375, y: 215 }
              ],
              nxzf: [
                { t: 0, x: 430, y: 260 },
                { t: 0.75, x: 420, y: 315 },
                { t: 1.75, x: 255, y: 305 }
              ],
              ball: [
                { t: 0, x: 792, y: 320, z: 0 },
                { t: 0.7, x: 600, y: 310, z: 0.75 },
                { t: 1.35, x: 345, y: 310, z: 0 },
                { t: 1.9, x: 245, y: 305, z: 0 },
                { t: 2.55, x: 50, y: 280, z: 0.1 }
              ]
            },
            events: [
              { t: 0.55, type: 'dribble', x: 420, y: 290 },
              { t: 0.9, type: 'bubble', actorId: 'zoto', text: 'Me pasé de largo 💀', duration: 1.5 },
              { t: 1.5, type: 'bubble', actorId: 'nxzf', text: 'Nos vimoos 👋', duration: 1.4 },
              { t: 1.95, type: 'shot', x: 245, y: 305 },
              { t: 2.55, type: 'fail', x: 50, y: 280 },
              { t: 2.55, type: 'banner', text: 'BARRIDA ERRADA · GOL RIVAL', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Meterte adentro de tu arco al lado de Octa',
          sub: 'Hacer doble arquero y regalar 40 metros de cancha.',
          verdict: 'bad',
          badgeTag: { id: 'double-gk', label: '🧤 Doble Arquero Asustado', type: 'bad' },
          preview: [{ type: 'line', from: [465, 295], to: [120, 330] }],
          feedbackTitle: 'Le regalaste toda la cancha para acomodarse',
          banter: 'Te metiste en la línea del arco al lado de Octa. Nxzf bajó la pelota caminando, apuntó tranquilo al ángulo y se molestaron entre ustedes dos.',
          lesson: 'El arquero ya cubre el arco (y además puede salir de volero). Tu rol es presionar y achicar metros arriba para que el rival NO reciba cómodo.',
          animation: {
            duration: 3.0,
            tracks: {
              zoto: [
                { t: 0, x: 465, y: 295 },
                { t: 1.2, x: 120, y: 335 }
              ],
              nxzf: [
                { t: 0, x: 430, y: 260 },
                { t: 1.65, x: 285, y: 295 }
              ],
              ball: [
                { t: 0, x: 792, y: 320, z: 0 },
                { t: 0.75, x: 525, y: 275, z: 0.8 },
                { t: 1.35, x: 325, y: 290, z: 0 },
                { t: 1.9, x: 280, y: 295, z: 0 },
                { t: 2.5, x: 50, y: 258, z: 0.25 }
              ]
            },
            events: [
              { t: 1.15, type: 'bubble', actorId: 'octa', text: '¡Salí de acá que me tapás!', duration: 1.6 },
              { t: 1.9, type: 'shot', x: 280, y: 295 },
              { t: 2.5, type: 'fail', x: 50, y: 258 },
              { t: 2.5, type: 'banner', text: 'FUSILADO AL ÁNGULO', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ESCENA 4 — DECISION (2 correctas / 2 incorrectas)
       ===================================================================== */
    {
      id: 'scene-4-corner-trap',
      number: 4,
      mode: 'choice',
      role: 'EXTREMO · ESQUINA',
      roleCategory: 'Uso de Paredes',
      validCount: 2,
      title: 'Encerrado en el córner',
      prompt: 'Sos <strong>Neo</strong> llevando la pelota hacia la esquina superior derecha. <strong>BAD_Sniper</strong> y <strong>VerduraGamer</strong> te cierran contra la pared. <strong>Zoto</strong> apoya atrás y <strong>Cacatua</strong> entra al segundo palo.',
      actorId: 'neo',
      players: [
        // 107th
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 845, y: 108, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 645, y: 185 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 810, y: 395 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 690, y: 335 },
        // Rivals
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 896, y: 278, isGK: true },
        { id: 'bad_sniper', name: 'BAD_Sniper', avatar: 'bad', team: 'enemy', x: 790, y: 122 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 855, y: 175 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 755, y: 325 },
        { id: 'bl_bachira', name: 'BL_Bachira', avatar: 'bluelock', team: 'enemy', x: 615, y: 365 }
      ],
      ball: { x: 858, y: 100 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Seguir metiéndote más profundo en la esquina',
          sub: 'No pasarla y tratar de gambetear a los dos contra la pared.',
          verdict: 'bad',
          badgeTag: { id: 'corner-prisoner', label: '📐 Prisionero del Córner', type: 'bad' },
          preview: [{ type: 'zigzag', from: [858, 100], to: [915, 70] }],
          feedbackTitle: 'Emparedado contra el rincón sin salida',
          banter: 'Te metiste solito en el triángulo de las Bermudas. Como hay pared no pudiste salir para ningún lado, te hicieron sándwich y la perdiste.',
          lesson: 'En una cancha con paredes, la esquina es una trampa mortal si mantenés la pelota ahí. Si atraíste a 2 marcas, ¡soltala antes de quedarte sin espacio!',
          animation: {
            duration: 2.7,
            tracks: {
              neo: [
                { t: 0, x: 845, y: 108 },
                { t: 0.7, x: 896, y: 78 },
                { t: 1.4, x: 902, y: 76 }
              ],
              ball: [
                { t: 0, x: 858, y: 100, z: 0 },
                { t: 0.7, x: 912, y: 72, z: 0 },
                { t: 1.25, x: 878, y: 108, z: 0 },
                { t: 2.25, x: 640, y: 260, z: 0 }
              ],
              bad_sniper: [
                { t: 0, x: 790, y: 122 },
                { t: 1.05, x: 865, y: 95 },
                { t: 2.25, x: 660, y: 255 }
              ],
              verdura: [
                { t: 0, x: 855, y: 175 },
                { t: 1.05, x: 888, y: 118 }
              ]
            },
            events: [
              { t: 0.55, type: 'dribble', x: 898, y: 76 },
              { t: 1.05, type: 'block', x: 878, y: 108 },
              { t: 1.15, type: 'bubble', actorId: 'bad_sniper', text: 'Encerrado pa 🔒', duration: 1.4 },
              { t: 1.65, type: 'bubble', actorId: 'zoto', text: '¡Estaba solo atrás Neo!', duration: 1.5 },
              { t: 2.25, type: 'fail' },
              { t: 2.25, type: 'banner', text: 'SÁNDWICH EN LA ESQUINA', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Descargar atrás seguro con Zoto libre',
          sub: 'Atraíste a 2 rivales: soltás atrás para reiniciar con ventaja.',
          verdict: 'good',
          badgeTag: { id: 'calm-reset', label: '🧠 Reset Inteligente', type: 'good' },
          preview: [{ type: 'line', from: [858, 100], to: [648, 185] }],
          feedbackTitle: '¡Pausa de crack! Sacaste a 2 marcas de la jugada',
          banter: 'BAD_Sniper y VerduraGamer quedaron pegados a la esquina como conos mientras Zoto recibió solo y metió pase gol a Franchuta.',
          lesson: 'Pasar hacia atrás cuando te doblan la marca NO es ser cagón: atrajiste 2 rivales, así que atrás siempre sobra un compañero libre.',
          animation: {
            duration: 3.1,
            tracks: {
              ball: [
                { t: 0, x: 858, y: 100, z: 0 },
                { t: 0.85, x: 648, y: 185, z: 0 },
                { t: 1.65, x: 705, y: 315, z: 0 },
                { t: 2.15, x: 785, y: 320, z: 0 },
                { t: 2.68, x: 948, y: 348, z: 0.1 }
              ],
              bad_sniper: [
                { t: 0, x: 790, y: 122 },
                { t: 0.9, x: 830, y: 112 }
              ],
              verdura: [
                { t: 0, x: 855, y: 175 },
                { t: 0.9, x: 855, y: 132 }
              ],
              franchuta: [
                { t: 0, x: 690, y: 335 },
                { t: 1.65, x: 708, y: 318 },
                { t: 2.15, x: 785, y: 320 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 858, y: 100 },
              { t: 0.85, type: 'bubble', actorId: 'zoto', text: '¡Bien descargada Neo!', duration: 1.3 },
              { t: 1.15, type: 'kick', x: 648, y: 185 },
              { t: 2.16, type: 'shot', x: 785, y: 320 },
              { t: 2.68, type: 'goal', x: 948, y: 348 },
              { t: 2.68, type: 'banner', text: '¡RESET + GOL LIMPIO!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Pase bombeado / rebote en pared al 2° palo para Cacatua',
          sub: 'Saltás la doble marca por aire y buscás la volea en el área.',
          verdict: 'good',
          badgeTag: { id: 'volley-provider', label: '⚡ Asistidor de Voleas', type: 'good' },
          preview: [{ type: 'arc', from: [858, 100], to: [820, 390] }],
          feedbackTitle: '¡Centro quirúrgico y volea de Cacatua!',
          banter: 'Pasaste la pelota por arriba de los dos encerradores directo a Cacatua, que la agarró de volea antes de que Maquina Agricola pudiera cruzar.',
          lesson: 'Desde la esquina, los pases elevados o contra la pared del fondo superan la presión baja y generan voleas imparables en el segundo palo.',
          animation: {
            duration: 3.0,
            tracks: {
              ball: [
                { t: 0, x: 858, y: 100, z: 0 },
                { t: 0.65, x: 895, y: 235, z: 1.0 },
                { t: 1.35, x: 825, y: 388, z: 0.3 },
                { t: 1.95, x: 948, y: 355, z: 0.15 }
              ],
              cacatua: [
                { t: 0, x: 810, y: 395 },
                { t: 1.35, x: 825, y: 388 }
              ],
              maquina: [
                { t: 0, x: 896, y: 278 },
                { t: 1.95, x: 896, y: 325 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 858, y: 100 },
              { t: 1.35, type: 'shot', x: 825, y: 388 },
              { t: 1.4, type: 'bubble', actorId: 'cacatua', text: '¡TOMÁ VOLEA! 🔥', duration: 1.5 },
              { t: 1.95, type: 'goal', x: 948, y: 355 },
              { t: 1.95, type: 'banner', text: '¡GOLAZO DE VOLEA!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Patear al arco sin ángulo desde el córner',
          sub: 'Rezar para que pase por un milímetro imposible.',
          verdict: 'bad',
          badgeTag: { id: 'zero-angle', label: '📐 Tirador de Ángulo Cero', type: 'bad' },
          preview: [{ type: 'line', from: [858, 100], to: [926, 255] }],
          feedbackTitle: 'La estrellaste contra el palo y las manos del arquero',
          banter: 'Sin nada de ángulo le pegaste un misil al primer palo. Maquina Agricola la atajó sin moverse.',
          lesson: 'Patear desde la esquina con ángulo cerrado tiene casi 0% de éxito. En esa zona sos asistidor (centro/pared) o pivot (descarga atrás), no definidor.',
          animation: {
            duration: 2.5,
            tracks: {
              ball: [
                { t: 0, x: 858, y: 100, z: 0 },
                { t: 0.75, x: 924, y: 245, z: 0.1 },
                { t: 1.25, x: 892, y: 278, z: 0 }
              ]
            },
            events: [
              { t: 0.05, type: 'shot', x: 858, y: 100 },
              { t: 0.75, type: 'wall', x: 924, y: 245 },
              { t: 1.25, type: 'block', x: 892, y: 278 },
              { t: 1.3, type: 'bubble', actorId: 'maquina', text: '¿Qué fue eso? 😂', duration: 1.4 },
              { t: 1.65, type: 'bubble', actorId: 'cacatua', text: '¡Estaba solo en el área!', duration: 1.4 },
              { t: 2.0, type: 'fail' },
              { t: 2.0, type: 'banner', text: 'SIN ÁNGULO · ATAJADA FÁCIL', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ESCENA 5 — DECISION (2 correctas / 2 incorrectas)
       ===================================================================== */
    {
      id: 'scene-5-gk-chest-x3',
      number: 5,
      mode: 'choice',
      role: 'DELANTERO · ÁREA',
      roleCategory: 'Definición en Área',
      validCount: 2,
      title: 'Definición al primer palo',
      prompt: 'Sos <strong>Franchuta</strong> en el rincón derecho del área chica. <strong>Maquina Agricola</strong> te achicó el primer palo. <strong>Cacatua</strong> entra al segundo palo y <strong>Octa</strong> llega libre en la medialuna.',
      actorId: 'franchuta',
      players: [
        // 107th
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 465, y: 300 },
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 742, y: 315 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 858, y: 428, isActor: true },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 830, y: 218 },
        // Rivals
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 888, y: 365, isGK: true },
        { id: 'bad_marcos', name: 'BAD_Marcos', avatar: 'bad', team: 'enemy', x: 795, y: 465 },
        { id: 'bl_bachira', name: 'BL_Bachira', avatar: 'bluelock', team: 'enemy', x: 775, y: 255 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 640, y: 365 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 455, y: 265 }
      ],
      ball: { x: 868, y: 414 },
      intro: {
        duration: 1.7,
        tracks: {
          franchuta: [
            { t: 0, x: 735, y: 495 },
            { t: 1.7, x: 858, y: 428 }
          ],
          ball: [
            { t: 0, x: 750, y: 486, z: 0 },
            { t: 1.7, x: 868, y: 414, z: 0 }
          ],
          maquina: [
            { t: 0, x: 902, y: 312 },
            { t: 1.7, x: 888, y: 365 }
          ],
          octa: [
            { t: 0, x: 615, y: 318 },
            { t: 1.7, x: 742, y: 315 }
          ],
          cacatua: [
            { t: 0, x: 715, y: 210 },
            { t: 1.7, x: 830, y: 218 }
          ]
        },
        events: [
          { t: 0.55, type: 'dribble', x: 795, y: 456 }
        ]
      },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Patearle al cuerpo al arquero (¡y en el rebote 2 veces más!)',
          sub: '"A la tercera capaz le atraviesa el pecho."',
          verdict: 'bad',
          badgeTag: { id: 'chest-shooter', label: '🧱 Fusilador del Pecho x3', type: 'bad' },
          preview: [{ type: 'line', from: [868, 414], to: [888, 365] }],
          feedbackTitle: '¡PUM! ¡PUM! ¡PUM! Tres tiros seguidos al pecho',
          banter: 'Le pateaste 3 veces seguidas al escudo de Maquina Agricola como si estuvieras entrenando reflejos, mientras Octa y Cacatua gritaban solos.',
          lesson: 'Cuando el arquero achica tan cerca tuyo, cubre el 95% de tu ángulo de tiro. Un pase corto a la medialuna o una pared/volea al segundo palo lo deja completamente vencido.',
          animation: {
            duration: 3.3,
            tracks: {
              ball: [
                { t: 0, x: 868, y: 414, z: 0 },
                { t: 0.35, x: 886, y: 372, z: 0.1 },
                { t: 0.7, x: 864, y: 412, z: 0 },
                { t: 1.05, x: 886, y: 370, z: 0.12 },
                { t: 1.4, x: 862, y: 416, z: 0 },
                { t: 1.75, x: 888, y: 368, z: 0.1 },
                { t: 2.55, x: 892, y: 345, z: 0 }
              ],
              maquina: [
                { t: 0, x: 888, y: 365 },
                { t: 0.35, x: 888, y: 370 },
                { t: 1.05, x: 888, y: 368 },
                { t: 1.75, x: 888, y: 365 },
                { t: 2.55, x: 892, y: 345 }
              ]
            },
            events: [
              { t: 0.05, type: 'shot', x: 868, y: 414 },
              { t: 0.35, type: 'block', x: 886, y: 372 },
              { t: 0.4, type: 'bubble', actorId: 'maquina', text: '¡PUM! (1)', duration: 0.65 },
              { t: 0.72, type: 'shot', x: 864, y: 412 },
              { t: 1.05, type: 'block', x: 886, y: 370 },
              { t: 1.1, type: 'bubble', actorId: 'maquina', text: '¡PUM! (2)', duration: 0.65 },
              { t: 1.42, type: 'shot', x: 862, y: 416 },
              { t: 1.75, type: 'block', x: 888, y: 368 },
              { t: 1.82, type: 'bubble', actorId: 'maquina', text: '¡PUM! (3) Gracias 🧤', duration: 1.4 },
              { t: 2.1, type: 'bubble', actorId: 'octa', text: '¡3 VECES AL PECHO HERMANO!', duration: 1.5 },
              { t: 2.6, type: 'fail' },
              { t: 2.6, type: 'banner', text: 'TRIPLE ATAJADA AL PECHO', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Pase elevado / rebote de pared para volea de Cacatua',
          sub: 'La cruzás por arriba del arquero al segundo palo.',
          verdict: 'good',
          badgeTag: { id: 'backboard-pro', label: '🏐 Rey del Pase por Volea', type: 'good' },
          preview: [{ type: 'arc', from: [868, 414], to: [835, 222] }],
          feedbackTitle: '¡Volea letal al segundo palo!',
          banter: 'Maquina Agricola quedó clavado en el primer palo mirando la pelota volar por arriba hacia Cacatua. Volea fulminante y a sacar del medio.',
          lesson: 'Si el arquero se regala al primer palo, el pase aéreo o contra el tablero al segundo palo rompe su posicionamiento y deja un remate de volea imparable.',
          animation: {
            duration: 2.9,
            tracks: {
              ball: [
                { t: 0, x: 868, y: 414, z: 0 },
                { t: 0.55, x: 926, y: 315, z: 0.85 },
                { t: 1.15, x: 836, y: 222, z: 0.35 },
                { t: 1.75, x: 948, y: 265, z: 0.15 }
              ],
              cacatua: [
                { t: 0, x: 830, y: 218 },
                { t: 1.15, x: 836, y: 222 }
              ],
              maquina: [
                { t: 0, x: 888, y: 365 },
                { t: 1.75, x: 892, y: 315 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 868, y: 414 },
              { t: 0.55, type: 'wall', x: 926, y: 315 },
              { t: 1.15, type: 'shot', x: 836, y: 222 },
              { t: 1.2, type: 'bubble', actorId: 'cacatua', text: '¡QUE PASEEE! 🏐🔥', duration: 1.5 },
              { t: 1.75, type: 'goal', x: 948, y: 265 },
              { t: 1.75, type: 'banner', text: '¡GOLAZO DE VOLEA!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Pase raso atrás a la medialuna para Octa',
          sub: 'Octa entra de frente con todo el arco abierto para definir.',
          verdict: 'good',
          badgeTag: { id: 'cutback-master', label: '🎯 Rey del Pase Atrás', type: 'good' },
          preview: [{ type: 'line', from: [868, 414], to: [744, 315] }],
          feedbackTitle: '¡Pase atrás de manual y gol con arco libre!',
          banter: 'Con un toquecito suave dejaste pagando al arquero y a BAD_Marcos. Octa la clavó al palo libre de primera.',
          lesson: 'El pase atrás a la medialuna ("pase de la muerte") es de las armas más letales de Rematch: el definidor llega de frente mientras el arquero está fuera de posición.',
          animation: {
            duration: 2.9,
            tracks: {
              ball: [
                { t: 0, x: 868, y: 414, z: 0 },
                { t: 0.85, x: 746, y: 315, z: 0 },
                { t: 1.55, x: 948, y: 268, z: 0.1 }
              ],
              octa: [
                { t: 0, x: 742, y: 315 },
                { t: 0.85, x: 746, y: 315 }
              ],
              maquina: [
                { t: 0, x: 888, y: 365 },
                { t: 1.55, x: 892, y: 328 }
              ]
            },
            events: [
              { t: 0.05, type: 'kick', x: 868, y: 414 },
              { t: 0.85, type: 'shot', x: 746, y: 315 },
              { t: 0.9, type: 'bubble', actorId: 'octa', text: 'Adentro papá ⚽', duration: 1.5 },
              { t: 1.55, type: 'goal', x: 948, y: 268 },
              { t: 1.55, type: 'banner', text: '¡PASE A MEDIALUNA + GOL!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Frenar y empezar a hacer sombreritos en el lugar',
          sub: 'Lucirte un poquito antes de definir.',
          verdict: 'bad',
          badgeTag: { id: 'showboat-fail', label: '🎩 Sombrerito Innecesario', type: 'bad' },
          preview: [{ type: 'zigzag', from: [868, 414], to: [848, 438] }],
          feedbackTitle: 'Te barrieron de atrás mientras hacías malabares',
          banter: 'Metiste dos jueguitos en el lugar y BAD_Marcos llegó desde atrás como un tren a sacártela limpia.',
          lesson: 'En el área rival tenés menos de un segundo antes de que cierre la defensa. Decidí rápido: pase atrás o volea antes de que te encimen.',
          animation: {
            duration: 2.5,
            tracks: {
              ball: [
                { t: 0, x: 868, y: 414, z: 0 },
                { t: 0.45, x: 864, y: 422, z: 0.7 },
                { t: 0.9, x: 860, y: 426, z: 0 },
                { t: 1.85, x: 645, y: 470, z: 0 }
              ],
              bad_marcos: [
                { t: 0, x: 795, y: 465 },
                { t: 0.9, x: 856, y: 428 },
                { t: 1.85, x: 660, y: 468 }
              ]
            },
            events: [
              { t: 0.3, type: 'dribble', x: 864, y: 422 },
              { t: 0.9, type: 'block', x: 860, y: 426 },
              { t: 0.95, type: 'bubble', actorId: 'bad_marcos', text: 'Al circo con eso 🤡', duration: 1.4 },
              { t: 1.9, type: 'fail' },
              { t: 1.9, type: 'banner', text: 'TE BARRIERON POR CANCHERO', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ESCENA 6 — INTERACTIVE DRAG-TO-PASS
       Título limpio sin paréntesis; sin círculos; medialuna recalibrada:
       - Pase a la medialuna -> Franchuta pica y PATEA DE UNA
       - Pase más lejos/atrás hacia Franchuta desmarcado -> controla y define!
       - Pared de fondo o pase elevado sobre Nova -> Volea de Neo!
       ===================================================================== */
    {
      id: 'scene-6-drag-backboard',
      number: 6,
      mode: 'drag',
      role: 'EXTREMO · ATAQUE',
      roleCategory: 'Uso de Paredes',
      validCount: 3,
      title: 'Ataque por banda izquierda',
      prompt: 'Sos <strong>Lux</strong> (¡milagro: hoy tenés 40ms!) atacando por banda izquierda. <strong>Arrastrá la pelota</strong> para resolver la jugada (podés elegir entre pase raso/pared o pase elevado de volea).',
      dragHint: 'Elegí Raso/Pared o Elevado/Volea y arrastrá la pelota hacia tu jugada.',
      actorId: 'lux',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 460, y: 325 },
        { id: 'lux', name: 'Lux (40ms!)', avatar: 'lux', team: 'ally', x: 770, y: 120, isActor: true },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 818, y: 292 },
        // Franchuta desmarcado ligeramente atrás de la medialuna (medialuna está en x=707..775, y=245..375)
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 655, y: 325 },
        // Rivals (¡Nova cameo on enemy team!)
        { id: 'bad_gk', name: 'BAD_Portero', avatar: 'bad', team: 'enemy', x: 896, y: 278, isGK: true },
        { id: 'nova_enemy', name: 'Nova (Traidor?)', avatar: 'nova', team: 'enemy', x: 808, y: 210 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 765, y: 415 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 565, y: 185 },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 470, y: 385 }
      ],
      ball: { x: 784, y: 132 },
      zones: [],
      guides: [],
      evaluateDrop(drop) {
        const bx = 784;
        const by = 132;
        const isLob = drop.passType === 'lob';

        // 0. Own goal troll
        if (!drop.isWallBounce && drop.finalX <= 165 && drop.finalY >= 195 && drop.finalY <= 425) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'own-goal', label: '🤦‍♂️ Goleador en Contra', type: 'bad' },
            feedbackTitle: '¿Pateaste 80 metros a tu propio arco?',
            banter: 'Estabas en el área rival para definir el partido y la mandaste de vuelta al arco de Octa. Casi metés el gol en contra del siglo.',
            lesson: 'En ataque mirá siempre el arco rival a tu derecha, la pared de fondo o tus compañeros llegando de frente.',
            animation: {
              duration: 2.8,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.9, x: 420, y: 220, z: 0.95 },
                  { t: 1.7, x: 48, y: 310, z: 0.1 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                { t: 1.1, type: 'bubble', actorId: 'octa', text: '¿¡LUX TE VOLVIÓ EL LAG?!', duration: 1.6 },
                { t: 1.7, type: 'fail', x: 48, y: 310 },
                { t: 1.7, type: 'banner', text: '¡AUTOGOL DE ARCO A ARCO!', style: 'bad' }
              ]
            }
          };
        }

        // 0b. Backpass too far back ("cagón")
        if (drop.finalX < 490) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'chicken-backpass', label: '🐔 Cagón en el Área', type: 'bad' },
            feedbackTitle: 'La tiraste para atrás desperdiciando todo el ataque',
            banter: 'Estabas al lado del área rival con Franchuta libre y Neo esperando volea, pero te achicaste y la mandaste a mitad de cancha.',
            lesson: 'Cuando ya rompiste hasta el área rival, buscá la definición: pared de fondo, centro de volea o pase a la medialuna.',
            animation: {
              duration: 2.4,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 1.1, x: drop.finalX, y: drop.finalY, z: isLob ? 0.6 : 0 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 1.0, type: 'bubble', actorId: 'neo', text: '¡Estábamos para hacer el gol cagón! 🐔', duration: 1.5 },
                { t: 1.7, type: 'fail' },
                { t: 1.7, type: 'banner', text: 'ATAQUE DESPERDICIADO', style: 'bad' }
              ]
            }
          };
        }

        // 1. Backboard / Right wall rebound above goal -> Volley to Neo!
        const goodRightBackboard =
          drop.isWallBounce &&
          drop.wallSide === 'right' &&
          drop.wallHit.y >= 115 &&
          drop.wallHit.y <= 245;

        if (goodRightBackboard) {
          const hit = drop.wallHit;
          return {
            verdict: 'good',
            badgeTag: { id: 'backboard-god', label: '🧱 Backboard Volley Pro', type: 'good' },
            feedbackTitle: '¡Rebote contra la pared del fondo y GOL de volea!',
            banter: 'Tiraste el rebote perfecto en la pared derecha pasando por arriba del fantasma de Nova. Neo la enganchó de volea y la clavó al ángulo.',
            lesson: 'El rebote en la pared al costado del arco saltea a los defensores que tapan pases rasos y deja un remate de volea imparable.',
            animation: {
              duration: 3.0,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: hit.x, y: hit.y, z: 0.65 },
                  { t: 1.32, x: 806, y: 270, z: 0.32 },
                  { t: 1.92, x: 948, y: 335, z: 0.15 }
                ],
                neo: [
                  { t: 0, x: 818, y: 292 },
                  { t: 1.32, x: 806, y: 270 }
                ],
                bad_gk: [
                  { t: 0, x: 896, y: 278 },
                  { t: 1.9, x: 896, y: 315 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.65, type: 'wall', x: hit.x, y: hit.y },
                { t: 0.72, type: 'bubble', actorId: 'nova_enemy', text: 'Me re fantasmearon 👻', duration: 1.4 },
                { t: 1.32, type: 'shot', x: 806, y: 270 },
                { t: 1.36, type: 'bubble', actorId: 'neo', text: '¡LUX SIN LAG ES PRIME!', duration: 1.5 },
                { t: 1.92, type: 'goal', x: 948, y: 335 },
                { t: 1.92, type: 'banner', text: '¡PARED + VOLEA LETAL!', style: 'good' }
              ]
            }
          };
        }

        // 2. Aerial Lob/Volley pass OVER Nova directly to Neo!
        if (isLob && !drop.isWallBounce && dist(drop.finalX, drop.finalY, 818, 292) <= 78) {
          return {
            verdict: 'good',
            badgeTag: { id: 'lob-volley-pro', label: '🏐 Centro de Volea Letal', type: 'good' },
            feedbackTitle: '¡Pase elevado por arriba de Nova y volea de Neo!',
            banter: 'Nova esperaba el pase raso, pero se la picaste por arriba de la cabeza directo a Neo, que la rompió de volea.',
            lesson: 'El pase elevado (volea) te permite cruzar la pelota por encima del marcador central directo al definidor en el área.',
            animation: {
              duration: 2.9,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.55, x: 804, y: 210, z: 1.0 },
                  { t: 1.15, x: 818, y: 292, z: 0.35 },
                  { t: 1.78, x: 948, y: 342, z: 0.15 }
                ],
                bad_gk: [
                  { t: 0, x: 896, y: 278 },
                  { t: 1.78, x: 896, y: 320 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.58, type: 'bubble', actorId: 'nova_enemy', text: '¡Muy alta! 👻', duration: 1.3 },
                { t: 1.15, type: 'shot', x: 818, y: 292 },
                { t: 1.2, type: 'bubble', actorId: 'neo', text: '¡ADENTRO DE VOLEA! 🏐', duration: 1.5 },
                { t: 1.78, type: 'goal', x: 948, y: 342 },
                { t: 1.78, type: 'banner', text: '¡CENTRO + VOLEA GOL!', style: 'good' }
              ]
            }
          };
        }

        // 3A. Recalibrated MEDIALUNA pass -> Franchuta sprints in & ONE-TIMES IT immediately!
        const inMedialuna =
          !drop.isWallBounce &&
          drop.finalX >= 707 &&
          drop.finalX <= 785 &&
          drop.finalY >= 242 &&
          drop.finalY <= 380;

        if (inMedialuna) {
          const hitX = Math.max(722, Math.min(768, drop.finalX));
          const hitY = Math.max(262, Math.min(358, drop.finalY));
          return {
            verdict: 'good',
            badgeTag: { id: 'medialuna-onetimer', label: '🎯 Medialuna de Primera', type: 'good' },
            feedbackTitle: '¡Pase exacto a la medialuna y remate de una!',
            banter: 'La pusiste justo en la medialuna para que Franchuta llegue a la carrera y la empalme de primera al palo más lejano sin darle chance al arquero.',
            lesson: 'Pasar al espacio de la medialuna permite que el compañero que viene de atrás llegue perfilado para patear de primera con máxima potencia.',
            animation: {
              duration: 2.8,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.45, x: (bx + hitX) / 2, y: (by + hitY) / 2, z: isLob ? 0.75 : 0 },
                  { t: 0.9, x: hitX, y: hitY, z: isLob ? 0.2 : 0 },
                  { t: 1.62, x: 948, y: 345, z: 0.12 }
                ],
                franchuta: [
                  { t: 0, x: 655, y: 325 },
                  { t: 0.9, x: hitX - 8, y: hitY }
                ],
                bad_gk: [
                  { t: 0, x: 896, y: 278 },
                  { t: 1.62, x: 896, y: 318 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.9, type: 'shot', x: hitX, y: hitY },
                { t: 0.95, type: 'bubble', actorId: 'franchuta', text: '¡De una al ángulo! 🐐', duration: 1.5 },
                { t: 1.25, type: 'bubble', actorId: 'lux', text: 'Con 40ms juego desnudo', duration: 1.4 },
                { t: 1.62, type: 'goal', x: 948, y: 345 },
                { t: 1.62, type: 'banner', text: '¡MEDIALUNA + REMATE DE UNA!', style: 'good' }
              ]
            }
          };
        }

        // 3B. Pass behind/outside medialuna to unmarked Franchuta -> controls it cleanly & scores!
        const toUnmarkedFranchuta =
          !drop.isWallBounce &&
          drop.finalX >= 530 &&
          drop.finalX < 707 &&
          drop.finalY >= 230 &&
          drop.finalY <= 435;

        if (toUnmarkedFranchuta) {
          const ctrlX = Math.max(570, Math.min(698, drop.finalX));
          const ctrlY = Math.max(250, Math.min(410, drop.finalY));
          return {
            verdict: 'good',
            badgeTag: { id: 'unmarked-pass', label: '🧠 Pase Perfecto al Desmarcado', type: 'good' },
            feedbackTitle: '¡Pase perfecto al desmarcado! Franchuta controla y define',
            banter: 'Aunque no cayó pegada a la medialuna, Franchuta estaba totalmente solo: llegó a controlarla cómodo, encaró dos pasos hacia el arco y la mandó a guardar.',
            lesson: 'No siempre el pase tiene que ir milimétrico a la medialuna: buscar al compañero completamente desmarcado le da tiempo para controlar, perfilarse y definir sin presión.',
            animation: {
              duration: 3.2,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.45, x: (bx + ctrlX) / 2, y: (by + ctrlY) / 2, z: isLob ? 0.75 : 0 },
                  { t: 0.9, x: ctrlX, y: ctrlY, z: 0 },
                  { t: 1.75, x: 752, y: 320, z: 0 },
                  { t: 2.45, x: 948, y: 342, z: 0.12 }
                ],
                franchuta: [
                  { t: 0, x: 655, y: 325 },
                  { t: 0.9, x: ctrlX, y: ctrlY },
                  { t: 1.75, x: 746, y: 320 }
                ],
                bad_gk: [
                  { t: 0, x: 896, y: 278 },
                  { t: 2.45, x: 896, y: 318 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.92, type: 'bubble', actorId: 'franchuta', text: 'La controlo tranquilo 🐐', duration: 1.3 },
                { t: 1.76, type: 'shot', x: 752, y: 320 },
                { t: 2.45, type: 'goal', x: 948, y: 342 },
                { t: 2.45, type: 'banner', text: '¡PASE AL DESMARCADO + GOL!', style: 'good' }
              ]
            }
          };
        }

        // 4. Direct shot at goal -> GK blocks easily
        if (!drop.isWallBounce && drop.targetX >= 868 && drop.targetY >= 242 && drop.targetY <= 385) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'ego-corner-shot', label: '🧤 Cliente del Arquero', type: 'bad' },
            feedbackTitle: 'Pateaste sin ángulo directo al cuerpo del arquero',
            banter: 'BAD_Portero estaba cubriendo ese primer palo perfecto. Tenías la pared de fondo, el pase elevado a Neo o a Franchuta llegando libre.',
            lesson: 'No le regales tiros fáciles al arquero desde los costados del área. Buscá siempre descolocarlo con pared, volea o pase atrás.',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.65, x: 894, y: 278, z: 0.08 },
                  { t: 1.35, x: 882, y: 282, z: 0 }
                ]
              },
              events: [
                { t: 0.04, type: 'shot', x: bx, y: by },
                { t: 0.65, type: 'block', x: 894, y: 278 },
                { t: 0.72, type: 'bubble', actorId: 'bad_gk', text: 'Otra vez al cuerpo 😂', duration: 1.5 },
                { t: 1.4, type: 'bubble', actorId: 'neo', text: '¡Tirala a la pared Lux!', duration: 1.4 },
                { t: 1.9, type: 'fail' },
                { t: 1.9, type: 'banner', text: 'ATAJADA FÁCIL', style: 'bad' }
              ]
            }
          };
        }

        // 5. Direct ground pass straight into Nova (interceptor!)
        const hitNova = !isLob && pointToSegDist(808, 210, bx, by, drop.finalX, drop.finalY) < 42;
        if (hitNova) {
          return {
            verdict: 'bad',
            badgeTag: { id: 'ghosted-by-nova', label: '👻 Fantasmeado por Nova', type: 'bad' },
            feedbackTitle: '¡Nova te cortó el pase raso!',
            banter: '¿Qué hace Nova en el otro equipo? Nadie sabe, pero se paró justo en tu línea recta y te robó la bocha como un fantasma.',
            lesson: 'Si un rival tapa el pase raso al área, superalo usando la pared del fondo, pasándola de volea por arriba o tocando hacia Franchuta libre.',
            animation: {
              duration: 2.5,
              tracks: {
                ball: [
                  { t: 0, x: bx, y: by, z: 0 },
                  { t: 0.52, x: 808, y: 210, z: 0 },
                  { t: 1.75, x: 595, y: 255, z: 0 }
                ],
                nova_enemy: [
                  { t: 0, x: 808, y: 210 },
                  { t: 1.75, x: 610, y: 255 }
                ]
              },
              events: [
                { t: 0.04, type: 'kick', x: bx, y: by },
                { t: 0.52, type: 'block', x: 808, y: 210 },
                { t: 0.58, type: 'bubble', actorId: 'nova_enemy', text: 'Booo 👻 mía!', duration: 1.4 },
                { t: 1.2, type: 'bubble', actorId: 'franchuta', text: '¿Por qué jugás contra nosotros Nova?!', duration: 1.6 },
                { t: 1.95, type: 'fail' },
                { t: 1.95, type: 'banner', text: 'INTERCEPTADA POR NOVA', style: 'bad' }
              ]
            }
          };
        }

        // 6. Fallback miss
        return {
          verdict: 'bad',
          badgeTag: { id: 'bad-aim', label: '🎯 Puntería en Mantenimiento', type: 'bad' },
          feedbackTitle: 'El pase no llegó a ningún compañero libre',
          banter: 'La pelota terminó en zona rival sin generar peligro. Tenías el pase a Franchuta, la pared de fondo o el centro de volea para Neo.',
          lesson: 'Buscá siempre un objetivo claro: la pared derecha para volea, el pase elevado por arriba de Nova, o Franchuta libre llegando hacia la medialuna.',
          animation: {
            duration: 2.3,
            tracks: {
              ball: drop.isWallBounce
                ? [
                    { t: 0, x: bx, y: by, z: 0 },
                    { t: 0.6, x: drop.wallHit.x, y: drop.wallHit.y, z: 0 },
                    { t: 1.35, x: drop.finalX, y: drop.finalY, z: 0 }
                  ]
                : [
                    { t: 0, x: bx, y: by, z: 0 },
                    { t: 0.55, x: (bx + drop.finalX) / 2, y: (by + drop.finalY) / 2, z: isLob ? 0.8 : 0 },
                    { t: 1.1, x: drop.finalX, y: drop.finalY, z: 0 }
                  ]
            },
            events: [
              { t: 0.04, type: 'kick', x: bx, y: by },
              ...(drop.isWallBounce ? [{ t: 0.6, type: 'wall', x: drop.wallHit.x, y: drop.wallHit.y }] : []),
              { t: 1.15, type: 'bubble', actorId: 'franchuta', text: '¡Acá atrás Lux!', duration: 1.4 },
              { t: 1.8, type: 'fail' },
              { t: 1.8, type: 'banner', text: 'POSESIÓN PERDIDA', style: 'bad' }
            ]
          }
        };
      }
    },

    /* =====================================================================
       ESCENA 7 — DECISION (2 correctas / 2 incorrectas)
       Opción B = Pared y desmarque (jugada táctica real)
       Opción C = ¡Pase a Lux (999ms) y mágicamente mete gol dando sobres!
       ===================================================================== */
    {
      id: 'scene-7-ego-dribble',
      number: 7,
      mode: 'choice',
      role: 'MEDIOCAMPO · TRANSICIÓN',
      roleCategory: 'Juego en Equipo',
      validCount: 2,
      title: 'Presión triple en mitad de cancha',
      prompt: 'Sos <strong>Cacatua</strong> en mitad de cancha. Adelante te cierran el paso <strong>Nxzf</strong>, <strong>ElNene</strong> y <strong>BL_Isagi</strong>. <strong>Zoto</strong> está abierto abajo y <strong>Lux</strong> aparece arriba con 999ms.',
      actorId: 'cacatua',
      players: [
        // 107th
        { id: 'octa', name: 'Octa', avatar: 'octa', team: 'ally', x: 112, y: 310, isGK: true },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 295, y: 310 },
        { id: 'cacatua', name: 'Cacatua', avatar: 'cacatua', team: 'ally', x: 460, y: 295, isActor: true },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 565, y: 455 },
        { id: 'lux', name: 'Lux (999ms)', avatar: 'lux', team: 'ally', x: 660, y: 155, laggy: true },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Goku', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'nxzf', name: 'Nxzf', avatar: 'nxzf', team: 'enemy', x: 540, y: 270 },
        { id: 'elnene', name: 'ElNene', avatar: 'elnene', team: 'enemy', x: 555, y: 335 },
        { id: 'bl_isagi', name: 'BL_Isagi', avatar: 'bluelock', team: 'enemy', x: 615, y: 295 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 750, y: 215 }
      ],
      ball: { x: 482, y: 295 },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Activar modo Blue Lock y gambetear derecho contra los 3',
          sub: 'Bicicleta + arcoíris + fe en el corazón de las cartas.',
          verdict: 'bad',
          badgeTag: { id: 'bluelock-syndrome', label: '🔵 Síndrome Blue Lock', type: 'bad' },
          preview: [{ type: 'zigzag', from: [482, 295], to: [635, 295] }],
          feedbackTitle: 'Te quedaste sin stamina y te la sacaron fácil',
          banter: 'Pasaste a uno con suerte, pero te quedaste sin stamina y BL_Isagi te devoró el ego en vivo y en directo.',
          lesson: 'En Rematch gambetear contra 3 rivales juntos te vacía la barra de stamina y casi siempre termina en contra. Una pared de 2 toques rompe a los 3 sin gastar nada.',
          animation: {
            duration: 2.9,
            tracks: {
              cacatua: [
                { t: 0, x: 460, y: 295 },
                { t: 0.45, x: 515, y: 260 },
                { t: 0.9, x: 560, y: 318 },
                { t: 1.35, x: 602, y: 295 }
              ],
              ball: [
                { t: 0, x: 482, y: 295, z: 0 },
                { t: 0.45, x: 530, y: 258, z: 0.45 },
                { t: 0.9, x: 575, y: 315, z: 0.1 },
                { t: 1.35, x: 615, y: 295, z: 0 },
                { t: 2.3, x: 380, y: 270, z: 0 }
              ],
              bl_isagi: [
                { t: 0, x: 615, y: 295 },
                { t: 1.35, x: 612, y: 295 },
                { t: 2.3, x: 395, y: 270 }
              ]
            },
            events: [
              { t: 0.35, type: 'dribble', x: 525, y: 260 },
              { t: 0.85, type: 'dribble', x: 570, y: 315 },
              { t: 1.35, type: 'block', x: 615, y: 295 },
              { t: 1.4, type: 'bubble', actorId: 'bl_isagi', text: 'Devorado. Ego insuficiente 👁️', duration: 1.6 },
              { t: 1.9, type: 'bubble', actorId: 'zoto', text: '¡Tirá la pared amigo!', duration: 1.4 },
              { t: 2.35, type: 'fail' },
              { t: 2.35, type: 'banner', text: 'SIN STAMINA · PERDIDA', style: 'bad' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Tocar simple con Zoto y desmarcarte al espacio vacío',
          sub: 'Pared clásica (tocar y picar) para dejar pagando a los 3.',
          verdict: 'good',
          badgeTag: { id: 'tiki-taka', label: '⚡ Maestro del Tocar y Picar', type: 'good' },
          preview: [
            { type: 'line', from: [482, 295], to: [565, 455] },
            { type: 'line', from: [565, 455], to: [715, 385] }
          ],
          feedbackTitle: '¡Tiki-taka de 107th! Dejaste parados a los 3',
          banter: 'Tocaste con Zotito, picaste al espacio libre a espaldas de ElNene, recibiste la devolución limpia y definiste solo contra BAD_Goku.',
          lesson: 'El "tocar y moverse" (pared + desmarque) es el truco más roto de Rematch. Te saca de la presión, conserva tu stamina y desordena por completo a los rivales.',
          animation: {
            duration: 3.2,
            tracks: {
              cacatua: [
                { t: 0, x: 460, y: 295 },
                { t: 0.75, x: 585, y: 365 },
                { t: 1.65, x: 725, y: 382 },
                { t: 2.25, x: 785, y: 365 }
              ],
              ball: [
                { t: 0, x: 482, y: 295, z: 0 },
                { t: 0.75, x: 565, y: 452, z: 0 },
                { t: 1.65, x: 730, y: 382, z: 0 },
                { t: 2.25, x: 790, y: 365, z: 0 },
                { t: 2.75, x: 948, y: 345, z: 0.1 }
              ],
              nxzf: [
                { t: 0, x: 540, y: 270 },
                { t: 1.2, x: 560, y: 340 }
              ],
              elnene: [
                { t: 0, x: 555, y: 335 },
                { t: 1.2, x: 568, y: 405 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 482, y: 295 },
              { t: 0.78, type: 'kick', x: 565, y: 452 },
              { t: 0.82, type: 'bubble', actorId: 'zoto', text: '¡Toma devolución!', duration: 1.3 },
              { t: 1.65, type: 'bubble', actorId: 'cacatua', text: '¡Nos vemos en el arco! ⚡', duration: 1.4 },
              { t: 2.26, type: 'shot', x: 790, y: 365 },
              { t: 2.75, type: 'goal', x: 948, y: 345 },
              { t: 2.75, type: 'banner', text: '¡PARED + DESMARQUE + GOL!', style: 'good' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Dársela a Lux (999ms) y confiar en los sobres del lag',
          sub: 'Le tirás el pase a Lux... a ver si rompe la matriz como siempre.',
          verdict: 'good',
          badgeTag: { id: 'lux-lag-magic', label: '📶 Bendecido por el 999ms de Lux', type: 'good' },
          preview: [{ type: 'arc', from: [482, 295], to: [660, 155] }],
          feedbackTitle: '¡GOL MÁGICO DE LUX A 999ms! (Basado en hechos reales)',
          banter: 'Lux se congeló 1 segundo, se teletransportó atravesando a Nanzissmo con un sobre imposible, apareció atrás de BAD_Goku y la metió caminando. Nadie entiende cómo pero siempre funciona.',
          lesson: 'Con Lux a 999ms las leyes de la física no aplican y pasa en serio, pero para partidos normales recordá que la jugada confiable de libro es la pared + desmarque con Zoto (Opción B).',
          animation: {
            duration: 3.35,
            tracks: {
              ball: [
                { t: 0, x: 482, y: 295, z: 0 },
                { t: 0.4, x: 572, y: 225, z: 0.65 },
                { t: 0.8, x: 660, y: 155, z: 0 },
                { t: 1.25, x: 660, y: 155, z: 0 },
                // Glitch teleport 1 past Nanzissmo!
                { t: 1.32, x: 792, y: 228, z: 0.35 },
                { t: 1.78, x: 792, y: 228, z: 0 },
                // Glitch teleport 2 right behind GK!
                { t: 1.85, x: 868, y: 325, z: 0.25 },
                { t: 2.25, x: 868, y: 325, z: 0 },
                { t: 2.7, x: 948, y: 310, z: 0.1 }
              ],
              lux: [
                { t: 0, x: 660, y: 155 },
                { t: 1.25, x: 660, y: 155 },
                { t: 1.32, x: 785, y: 225 },
                { t: 1.78, x: 785, y: 225 },
                { t: 1.85, x: 856, y: 325 },
                { t: 2.8, x: 856, y: 325 }
              ],
              nanzissmo: [
                { t: 0, x: 750, y: 215 },
                { t: 1.15, x: 678, y: 168 },
                { t: 1.75, x: 650, y: 150 }
              ],
              bad_gk: [
                { t: 0, x: 892, y: 310 },
                { t: 1.75, x: 888, y: 268 },
                { t: 2.5, x: 888, y: 268 }
              ]
            },
            events: [
              { t: 0.04, type: 'kick', x: 482, y: 295 },
              { t: 0.88, type: 'bubble', actorId: 'lux', text: '999ms cargando... 📶', duration: 0.9 },
              { t: 1.32, type: 'dribble', x: 785, y: 225 },
              { t: 1.38, type: 'bubble', actorId: 'nanzissmo', text: '¿¡DÓNDE SE TELETRANSPORTÓ?!', duration: 1.4 },
              { t: 1.85, type: 'dribble', x: 856, y: 325 },
              { t: 1.92, type: 'bubble', actorId: 'lux', text: 'Tomá sobre con lag 😎📶', duration: 1.5 },
              { t: 2.26, type: 'shot', x: 868, y: 325 },
              { t: 2.7, type: 'goal', x: 948, y: 310 },
              { t: 2.7, type: 'banner', text: '¡GOL MÁGICO DE LUX (999ms)!', style: 'good' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Reventarla para atrás contra tu propia pared de fondo',
          sub: '"Que la agarre el arquero si llega."',
          verdict: 'bad',
          badgeTag: { id: 'own-wall-chaos', label: '💣 Autorebote Peligroso', type: 'bad' },
          preview: [{ type: 'line', from: [482, 295], to: [72, 185] }],
          feedbackTitle: 'Armaste un pase gol... ¡para el rival!',
          banter: 'El pelotazo atrás rebotó fuerte en tu propia pared de fondo y le cayó servida a Nxzf que corrió al rebote.',
          lesson: 'Usar las paredes defensivas a ciegas con demasiada fuerza devuelve la pelota al medio de tu propia área. Si descargás atrás, que sea controlado al pie.',
          animation: {
            duration: 2.8,
            tracks: {
              ball: [
                { t: 0, x: 482, y: 295, z: 0 },
                { t: 0.95, x: 74, y: 185, z: 0 },
                { t: 1.65, x: 225, y: 275, z: 0 },
                { t: 2.25, x: 50, y: 315, z: 0.1 }
              ],
              nxzf: [
                { t: 0, x: 540, y: 270 },
                { t: 1.65, x: 235, y: 275 }
              ]
            },
            events: [
              { t: 0.05, type: 'shot', x: 482, y: 295 },
              { t: 0.95, type: 'wall', x: 74, y: 185 },
              { t: 1.66, type: 'shot', x: 225, y: 275 },
              { t: 1.7, type: 'bubble', actorId: 'octa', text: '¿¡ME TIRÁS UN CENTRO EN CONTRA?!', duration: 1.6 },
              { t: 2.25, type: 'fail', x: 50, y: 315 },
              { t: 2.25, type: 'banner', text: 'ASISTENCIA AL RIVAL', style: 'bad' }
            ]
          }
        }
      ]
    },

    /* =====================================================================
       ESCENA 8 — DECISION (1 correcta / 3 incorrectas)
       ===================================================================== */
    {
      id: 'scene-8-sweeper-gk',
      number: 8,
      mode: 'choice',
      role: 'ARQUERO-VOLERO',
      roleCategory: 'Arquero-Volero',
      validCount: 1,
      title: 'Pelota suelta afuera del área',
      prompt: 'Sos <strong>Octa</strong> (arquero-volero de 107th). <strong>Maquina Agricola</strong> mandó un pelotazo largo: la pelota queda libre afuera de tu área, <strong>BL_Rin</strong> viene corriendo detrás y <strong>Nova</strong> espera por banda izquierda.',
      actorId: 'octa',
      players: [
        // 107th
        { id: 'octa', name: 'Octa (Volero)', avatar: 'octa', team: 'ally', x: 138, y: 310, isGK: true, isActor: true },
        { id: 'nova', name: 'Nova', avatar: 'nova', team: 'ally', x: 350, y: 120 },
        { id: 'zoto', name: 'Zoto', avatar: 'zoto', team: 'ally', x: 425, y: 360 },
        { id: 'franchuta', name: 'Franchuta', avatar: 'franchuta', team: 'ally', x: 585, y: 465 },
        { id: 'neo', name: 'Neo', avatar: 'neo', team: 'ally', x: 640, y: 220 },
        // Rivals
        { id: 'bad_gk', name: 'BAD_Juan', avatar: 'bad', team: 'enemy', x: 892, y: 310, isGK: true },
        { id: 'bl_rin', name: 'BL_Rin', avatar: 'bluelock', team: 'enemy', x: 415, y: 270 },
        { id: 'nanzissmo', name: 'Nanzissmo', avatar: 'nanzissmo', team: 'enemy', x: 505, y: 320 },
        { id: 'maquina', name: 'Maquina Agricola', avatar: 'maquina', team: 'enemy', x: 675, y: 355 },
        { id: 'verdura', name: 'VerduraGamer', avatar: 'verdura', team: 'enemy', x: 650, y: 170 }
      ],
      ball: { x: 268, y: 290 },
      intro: {
        duration: 1.9,
        tracks: {
          maquina: [
            { t: 0, x: 705, y: 365 },
            { t: 0.5, x: 675, y: 355 },
            { t: 1.9, x: 675, y: 355 }
          ],
          ball: [
            { t: 0, x: 685, y: 360, z: 0 },
            { t: 0.35, x: 665, y: 352, z: 0 },
            { t: 1.15, x: 465, y: 315, z: 1.05 },
            { t: 1.9, x: 268, y: 290, z: 0.25 }
          ],
          bl_rin: [
            { t: 0, x: 545, y: 265 },
            { t: 1.9, x: 415, y: 270 }
          ],
          octa: [
            { t: 0, x: 112, y: 310 },
            { t: 1.9, x: 138, y: 310 }
          ]
        },
        events: [
          { t: 0.36, type: 'shot', x: 665, y: 352 }
        ]
      },
      zones: [],
      guides: [],
      options: [
        {
          key: 'A',
          title: 'Salir rápido como volero, tocar de primera a Nova y volver al arco',
          sub: 'Anticipás a BL_Rin, salís limpio por banda y recuperás tu arco.',
          verdict: 'good',
          badgeTag: { id: 'neuer-prime', label: '🧤 Arquero-Volero Prime', type: 'good' },
          preview: [
            { type: 'line', from: [138, 310], to: [268, 290] },
            { type: 'line', from: [268, 290], to: [355, 125] }
          ],
          feedbackTitle: '¡Neuer versión 107th! Salida limpia y segura',
          banter: 'Llegaste dos tiempos antes que BL_Rin, tocaste de primera para Nova libre y en 2 segundos ya estabas de vuelta en tu arco.',
          lesson: 'Un buen arquero-volero en Rematch corta los pelotazos largos cuando llega primero, descarga rápido al compañero seguro y VUELVE INMEDIATAMENTE bajo los palos.',
          animation: {
            duration: 3.1,
            tracks: {
              octa: [
                { t: 0, x: 138, y: 310 },
                { t: 0.78, x: 264, y: 292 },
                { t: 1.85, x: 125, y: 310 }
              ],
              ball: [
                { t: 0, x: 268, y: 290, z: 0.25 },
                { t: 0.78, x: 268, y: 290, z: 0 },
                { t: 1.55, x: 365, y: 122, z: 0 },
                { t: 2.35, x: 560, y: 145, z: 0 }
              ],
              bl_rin: [
                { t: 0, x: 415, y: 270 },
                { t: 1.15, x: 305, y: 285 }
              ],
              nova: [
                { t: 0, x: 350, y: 120 },
                { t: 1.55, x: 365, y: 122 },
                { t: 2.35, x: 555, y: 145 }
              ]
            },
            events: [
              { t: 0.78, type: 'kick', x: 268, y: 290 },
              { t: 0.85, type: 'bubble', actorId: 'bl_rin', text: '¡No llegué! 😤', duration: 1.4 },
              { t: 1.55, type: 'bubble', actorId: 'nova', text: 'Salidón Octa 👻🔥', duration: 1.5 },
              { t: 2.35, type: 'success' },
              { t: 2.35, type: 'banner', text: '¡CORTE DE VOLERO PERFECTO!', style: 'good' }
            ]
          }
        },
        {
          key: 'B',
          title: 'Quedarte clavado en la línea del arco esperando',
          sub: 'Dejar que BL_Rin la baje tranquilo en la medialuna.',
          verdict: 'bad',
          badgeTag: { id: 'glued-gk', label: '🗿 Arquero Estatua', type: 'bad' },
          preview: [{ type: 'line', from: [138, 310], to: [92, 310] }],
          feedbackTitle: 'Le regalaste un penal en movimiento a BL_Rin',
          banter: 'Te quedaste debajo del travesaño mientras BL_Rin corrió 15 metros sin nadie cerca, la acomodó y te fusiló a quemarropa.',
          lesson: 'Si llegás claramente antes que el delantero a una pelota suelta afuera del área, tenés que salir a cortar. Dudar regala un 1v1 cómodo.',
          animation: {
            duration: 2.9,
            tracks: {
              octa: [
                { t: 0, x: 138, y: 310 },
                { t: 0.8, x: 96, y: 310 }
              ],
              bl_rin: [
                { t: 0, x: 415, y: 270 },
                { t: 1.15, x: 268, y: 290 },
                { t: 1.85, x: 205, y: 295 }
              ],
              ball: [
                { t: 0, x: 268, y: 290, z: 0.25 },
                { t: 1.15, x: 265, y: 290, z: 0 },
                { t: 1.85, x: 200, y: 295, z: 0 },
                { t: 2.4, x: 50, y: 262, z: 0.15 }
              ]
            },
            events: [
              { t: 1.2, type: 'bubble', actorId: 'bl_rin', text: 'Gracias por el espacio 👁️', duration: 1.4 },
              { t: 1.86, type: 'shot', x: 200, y: 295 },
              { t: 2.4, type: 'fail', x: 50, y: 262 },
              { t: 2.4, type: 'banner', text: 'GOL EN 1v1 POR NO SALIR', style: 'bad' }
            ]
          }
        },
        {
          key: 'C',
          title: 'Salir de volero, gambetear a BL_Rin y subir hasta mitad de cancha',
          sub: '"Total soy arquero-volero, hoy hago un gol de arco a arco."',
          verdict: 'bad',
          badgeTag: { id: 'messi-gk', label: '🤡 Arquero que se Cree Messi', type: 'bad' },
          preview: [{ type: 'zigzag', from: [268, 290], to: [515, 290] }],
          feedbackTitle: 'La perdiste en mitad de cancha con el arco VACÍO',
          banter: 'El clásico ataque de locura del arquero-volero: quisiste pasar a dos, Nanzissmo te la punteó y metió gol caminando desde 45 metros sin arquero.',
          lesson: 'Ser arquero-volero significa dar apoyo y cortar pelotas largas, NO convertirte en gambeteador en mitad de cancha dejando el arco desierto.',
          animation: {
            duration: 3.3,
            tracks: {
              octa: [
                { t: 0, x: 138, y: 310 },
                { t: 0.75, x: 268, y: 290 },
                { t: 1.45, x: 430, y: 325 },
                { t: 1.9, x: 495, y: 315 }
              ],
              ball: [
                { t: 0, x: 268, y: 290, z: 0 },
                { t: 0.75, x: 274, y: 290, z: 0 },
                { t: 1.45, x: 438, y: 325, z: 0.25 },
                { t: 1.9, x: 502, y: 318, z: 0 },
                { t: 2.4, x: 280, y: 312, z: 0.65 },
                { t: 2.88, x: 50, y: 310, z: 0.1 }
              ],
              nanzissmo: [
                { t: 0, x: 505, y: 320 },
                { t: 1.9, x: 502, y: 318 }
              ]
            },
            events: [
              { t: 1.25, type: 'dribble', x: 420, y: 320 },
              { t: 1.9, type: 'block', x: 502, y: 318 },
              { t: 1.96, type: 'shot', x: 502, y: 318 },
              { t: 2.0, type: 'bubble', actorId: 'nanzissmo', text: 'Arco vacío, gracias 😎', duration: 1.5 },
              { t: 2.3, type: 'bubble', actorId: 'zoto', text: '¡VOLVÉ AL ARCOOO!', duration: 1.5 },
              { t: 2.88, type: 'fail', x: 50, y: 310 },
              { t: 2.88, type: 'banner', text: 'GOL DE MITAD DE CANCHA', style: 'bad' }
            ]
          }
        },
        {
          key: 'D',
          title: 'Salir y reventarla a ciegas al medio de la cancha',
          sub: 'Despejar rápido para cualquier lado sin mirar.',
          verdict: 'bad',
          badgeTag: { id: 'panic-clear', label: '💨 Despeje de Pánico', type: 'bad' },
          preview: [{ type: 'arc', from: [268, 290], to: [505, 320] }],
          feedbackTitle: 'Se la regalaste a Nanzissmo con tu arco vacío',
          banter: 'Despejaste apurado por el medio, Nanzissmo la agarró de primera y te la tiró de emboquillada antes de que pudieras volver.',
          lesson: 'Si salís del arco, NUNCA despejes al medio hacia un rival porque tu arco está desprotegido. Tocá siempre seguro hacia una banda libre.',
          animation: {
            duration: 3.0,
            tracks: {
              octa: [
                { t: 0, x: 138, y: 310 },
                { t: 0.75, x: 266, y: 290 },
                { t: 2.2, x: 195, y: 300 }
              ],
              ball: [
                { t: 0, x: 268, y: 290, z: 0 },
                { t: 0.75, x: 268, y: 290, z: 0 },
                { t: 1.45, x: 505, y: 320, z: 0.45 },
                { t: 2.05, x: 280, y: 312, z: 0.95 },
                { t: 2.6, x: 50, y: 308, z: 0.1 }
              ]
            },
            events: [
              { t: 0.75, type: 'shot', x: 268, y: 290 },
              { t: 1.45, type: 'shot', x: 505, y: 320 },
              { t: 1.5, type: 'bubble', actorId: 'nanzissmo', text: 'De emboquillada 🎯', duration: 1.5 },
              { t: 2.6, type: 'fail', x: 50, y: 308 },
              { t: 2.6, type: 'banner', text: 'GOL DE EMBOQUILLADA', style: 'bad' }
            ]
          }
        }
      ]
    }
  ];

  window.RematchScenarios = SCENARIOS;
})();
