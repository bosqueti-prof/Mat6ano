/* ==========================================================================
   MATH BATTLE 6º ANO — CURRÍCULO PAULISTA (MOTOR PEDAGÓGICO E MULTI-TOUCH)
   Desenvolvido por Glauber Bosqueti
   ========================================================================== */

(() => {
  'use strict';

  const FEEDBACK_DELAY_MS = 280;

  // Catálogo estruturado por Bimestre do Currículo Paulista (6º Ano)
  const BIMESTERS = {
    1: {
      label: '1º Bimestre',
      topics: [
        { id: 'decimal_sys', icon: '🔢', name: 'Sistema Decimal' },
        { id: 'nat_ops', icon: '⚡', name: 'Operações e Potências' },
        { id: 'mult_div', icon: '🧩', name: 'Múltiplos e Divisores' },
        { id: 'primes', icon: '🎯', name: 'Primos e Fatoração' },
      ],
    },
    2: {
      label: '2º Bimestre',
      topics: [
        { id: 'frac_equiv', icon: '🍕', name: 'Frações Equivalentes' },
        { id: 'frac_ops', icon: '➕', name: 'Soma/Sub. de Frações' },
        { id: 'polygons', icon: '📐', name: 'Polígonos e Triângulos' },
        { id: 'solids', icon: '🧊', name: 'Prismas e Pirâmides' },
      ],
    },
    3: {
      label: '3º Bimestre',
      topics: [
        { id: 'decimals', icon: '💰', name: 'Números Decimais' },
        { id: 'percent', icon: '💯', name: 'Porcentagem Rápida' },
        { id: 'equality', icon: '⚖️', name: 'Igualdade (Valor Oculto)' },
        { id: 'unequal_share', icon: '📊', name: 'Partilha Desigual' },
      ],
    },
    4: {
      label: '4º Bimestre',
      topics: [
        { id: 'perim_area', icon: '📏', name: 'Perímetro e Área' },
        { id: 'units_angles', icon: '🧭', name: 'Medidas e Ângulos' },
        { id: 'cartesian', icon: '📍', name: 'Plano Cartesiano' },
        { id: 'prob_stats', icon: '🎲', name: 'Probabilidade e Gráficos' },
      ],
    },
  };

  const ALL_TOPICS = [
    ...BIMESTERS[1].topics,
    ...BIMESTERS[2].topics,
    ...BIMESTERS[3].topics,
    ...BIMESTERS[4].topics,
  ];

  const DIFF_LABELS = {
    easy: 'Fácil',
    normal: 'Normal',
    hard: 'Difícil',
  };

  // Estado da aplicação
  const state = {
    bimester: '1',
    difficulty: 'normal',
    targetScore: 7,
    selectedTopics: new Set(BIMESTERS[1].topics.map((t) => t.id)),
    isPlaying: false,
    exitConfirmTimer: null,
    questionDeck: [], // Fila compartilhada justa para os dois jogadores
    players: {
      1: {
        id: 1,
        name: 'JOGADOR 1',
        score: 0,
        correctCount: 0,
        wrongCount: 0,
        questionIndex: 0,
        currentQuestion: null,
        isLocked: false,
        nextQuestionTimer: null,
        feedbackTimer: null,
      },
      2: {
        id: 2,
        name: 'JOGADOR 2',
        score: 0,
        correctCount: 0,
        wrongCount: 0,
        questionIndex: 0,
        currentQuestion: null,
        isLocked: false,
        nextQuestionTimer: null,
        feedbackTimer: null,
      },
    },
  };

  // Elementos do DOM
  const screens = {
    bimester: document.getElementById('screen-bimester'),
    topics: document.getElementById('screen-topics'),
    battle: document.getElementById('screen-battle'),
    victory: document.getElementById('screen-victory'),
    review: document.getElementById('screen-review'),
  };

  const dom = {
    inputP1Name: document.getElementById('input-p1-name'),
    inputP2Name: document.getElementById('input-p2-name'),
    bimCards: document.querySelectorAll('.bim-card'),
    btnToTopics: document.getElementById('btn-to-topics'),
    btnBackBimester: document.getElementById('btn-back-bimester'),
    selectedBimBadge: document.getElementById('selected-bim-badge'),
    diffButtons: document.querySelectorAll('#difficulty-selector .seg-btn'),
    targetButtons: document.querySelectorAll('#target-selector .seg-btn'),
    btnTopicsAll: document.getElementById('btn-topics-all'),
    btnTopicsClear: document.getElementById('btn-topics-clear'),
    topicsGrid: document.getElementById('topics-grid'),
    topicsValidationMsg: document.getElementById('topics-validation-msg'),
    btnStartBattle: document.getElementById('btn-start-battle'),
    btnAbortMatch: document.getElementById('btn-abort-match'),
    countdownOverlay: document.getElementById('countdown-overlay'),
    countdownTop: document.getElementById('countdown-top'),
    countdownBottom: document.getElementById('countdown-bottom'),
    winnerTitle: document.getElementById('winner-title'),
    victorySubtitle: document.getElementById('victory-subtitle'),
    finalCardP1: document.getElementById('final-card-p1'),
    finalCardP2: document.getElementById('final-card-p2'),
    finalNameP1: document.getElementById('final-name-p1'),
    finalNameP2: document.getElementById('final-name-p2'),
    finalScoreP1: document.getElementById('final-score-p1'),
    finalScoreP2: document.getElementById('final-score-p2'),
    finalStatsP1: document.getElementById('final-stats-p1'),
    finalStatsP2: document.getElementById('final-stats-p2'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnOpenReview: document.getElementById('btn-open-review'),
    btnBackConfig: document.getElementById('btn-back-config'),
    btnCloseReview: document.getElementById('btn-close-review'),
    reviewList: document.getElementById('review-list'),
    confettiContainer: document.getElementById('confetti-container'),
  };

  const playerDom = {
    1: {
      hudName: document.getElementById('hud-name-p1'),
      score: document.getElementById('score-p1'),
      max: document.getElementById('max-p1'),
      pips: document.getElementById('pips-p1'),
      topicTag: document.getElementById('topic-tag-p1'),
      question: document.getElementById('question-p1'),
      delta: document.getElementById('delta-p1'),
      feedback: document.getElementById('feedback-p1'),
      buttons: Array.from(document.querySelectorAll('#options-p1 .answer-btn')),
    },
    2: {
      hudName: document.getElementById('hud-name-p2'),
      score: document.getElementById('score-p2'),
      max: document.getElementById('max-p2'),
      pips: document.getElementById('pips-p2'),
      topicTag: document.getElementById('topic-tag-p2'),
      question: document.getElementById('question-p2'),
      delta: document.getElementById('delta-p2'),
      feedback: document.getElementById('feedback-p2'),
      buttons: Array.from(document.querySelectorAll('#options-p2 .answer-btn')),
    },
  };

  /* ========================================================================
     UTILITÁRIOS MATEMÁTICOS E VISUAIS
     ======================================================================== */

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x;
  }

  function lcm(a, b) {
    return (a * b) / gcd(a, b);
  }

  function formatBR(num) {
    return String(num).replace('.', ',');
  }

  // Renderiza fração com barra horizontal real
  function fracHTML(num, den) {
    return `<span class="frac"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span>`;
  }

  function buildQuestion(topicName, html, plainText, correctObj, distractorObjs, explanation, compact = false) {
    const unique = [correctObj];
    const seen = new Set([correctObj.key]);

    for (const d of distractorObjs) {
      if (!seen.has(d.key) && unique.length < 4) {
        seen.add(d.key);
        unique.push(d);
      }
    }

    return {
      topicName,
      html,
      plainText,
      correctKey: correctObj.key,
      correctLabel: correctObj.plain || correctObj.html,
      options: shuffleArray(unique),
      explanation,
      compact,
    };
  }

  /* ========================================================================
     GERADORES POR ASSUNTO DO CURRÍCULO PAULISTA (6º ANO)
     ======================================================================== */

  // 1º BIMESTRE: Sistema de Numeração Decimal
  function genDecimalSystem(diff) {
    if (diff === 'easy') {
      const c = randInt(1, 9);
      const d = randInt(1, 9);
      const u = randInt(1, 9);
      const total = c * 100 + d * 10 + u;
      return buildQuestion(
        'Sistema Decimal',
        `<span>${c}×100 + ${d}×10 + ${u} = ?</span>`,
        `${c}×100 + ${d}×10 + ${u}`,
        { key: String(total), html: String(total) },
        [
          { key: String(c * 100 + u * 10 + d), html: String(c * 100 + u * 10 + d) },
          { key: String(c + d + u), html: String(c + d + u) },
          { key: String(d * 100 + c * 10 + u), html: String(d * 100 + c * 10 + u) },
        ],
        `${c} centenas (${c * 100}) + ${d} dezenas (${d * 10}) + ${u} unidades = ${total}.`
      );
    }

    if (diff === 'normal') {
      const um = randInt(2, 9);
      const c = randInt(1, 8);
      const u = randInt(1, 9);
      const total = um * 1000 + c * 100 + u;
      return buildQuestion(
        'Sistema Decimal',
        `<span>${um} milhar + ${c} centenas + ${u} unid.</span>`,
        `${um} milhar + ${c} centenas + ${u} unidades`,
        { key: String(total), html: String(total) },
        [
          { key: String(um * 1000 + c * 10 + u), html: String(um * 1000 + c * 10 + u) },
          { key: String(um * 100 + c * 10 + u), html: String(um * 100 + c * 10 + u) },
          { key: String(um * 1000 + u * 100 + c), html: String(um * 1000 + u * 100 + c) },
        ],
        `${um}×1000 + ${c}×100 + 0×10 + ${u} = ${total}.`,
        true
      );
    }

    // Difícil: Antecessor/Sucessor ou Valor Posicional em ordens maiores
    const base = randInt(2, 8) * 10000 + randInt(1, 9) * 100 + randInt(1, 8) * 10;
    const digit = randInt(3, 9);
    const num = base + digit * 1000;
    const val = digit * 1000;
    return buildQuestion(
      'Sistema Decimal',
      `<span>Valor do algarismo <u>${digit}</u> em ${num.toLocaleString('pt-BR')}</span>`,
      `Valor posicional de ${digit} em ${num}`,
      { key: String(val), html: val.toLocaleString('pt-BR') },
      [
        { key: String(digit), html: String(digit) },
        { key: String(digit * 100), html: (digit * 100).toLocaleString('pt-BR') },
        { key: String(digit * 10000), html: (digit * 10000).toLocaleString('pt-BR') },
      ],
      `O algarismo ${digit} ocupa a 4ª ordem (unidade de milhar), valendo ${val.toLocaleString('pt-BR')}.`,
      true
    );
  }

  // 1º BIMESTRE: Operações Naturais e Potenciação
  function genNatOps(diff) {
    if (diff === 'easy') {
      const base = randInt(2, 6);
      const add = randInt(2, 10);
      const ans = base ** 2 + add;
      return buildQuestion(
        'Potências',
        `<span>${base}² + ${add} = ?</span>`,
        `${base}² + ${add}`,
        { key: String(ans), html: String(ans) },
        [
          { key: String(base * 2 + add), html: String(base * 2 + add) },
          { key: String(ans + 2), html: String(ans + 2) },
          { key: String(Math.max(1, ans - 3)), html: String(Math.max(1, ans - 3)) },
        ],
        `${base}² = ${base} × ${base} = ${base ** 2}. Somando ${add}, temos ${ans}.`
      );
    }

    if (diff === 'normal') {
      const a = randInt(20, 50);
      const b = randInt(3, 7);
      const c = randInt(2, 5);
      const ans = a - b * c;
      return buildQuestion(
        'Expressões',
        `<span>${a} − ${b} × ${c} = ?</span>`,
        `${a} − ${b} × ${c}`,
        { key: String(ans), html: String(ans) },
        [
          { key: String((a - b) * c), html: String((a - b) * c) },
          { key: String(ans + c), html: String(ans + c) },
          { key: String(Math.max(1, ans - b)), html: String(Math.max(1, ans - b)) },
        ],
        `Resolvemos primeiro a multiplicação: ${b} × ${c} = ${b * c}. Depois ${a} − ${b * c} = ${ans}.`
      );
    }

    const b1 = randInt(2, 4);
    const b2 = randInt(3, 6);
    const ans = b1 ** 3 + b2 ** 2;
    return buildQuestion(
      'Potências',
      `<span>${b1}³ + ${b2}² = ?</span>`,
      `${b1}³ + ${b2}²`,
      { key: String(ans), html: String(ans) },
      [
        { key: String(b1 * 3 + b2 * 2), html: String(b1 * 3 + b2 * 2) },
        { key: String(ans + 4), html: String(ans + 4) },
        { key: String(ans - 3), html: String(ans - 3) },
      ],
      `${b1}³ = ${b1 ** 3} e ${b2}² = ${b2 ** 2}. Somando: ${b1 ** 3} + ${b2 ** 2} = ${ans}.`
    );
  }

  // 1º BIMESTRE: Múltiplos, Divisores e Critérios de Divisibilidade
  function genMultDiv(diff) {
    if (diff === 'easy') {
      const base = pickRandom([3, 4, 6, 7, 8, 9]);
      const mult = base * randInt(4, 9);
      const wrong1 = mult + 1;
      const wrong2 = mult - 2;
      const wrong3 = mult + 2;
      return buildQuestion(
        'Múltiplos',
        `<span>Qual é múltiplo de ${base}?</span>`,
        `Qual número é múltiplo de ${base}?`,
        { key: String(mult), html: String(mult) },
        [
          { key: String(wrong1), html: String(wrong1) },
          { key: String(wrong2), html: String(wrong2) },
          { key: String(wrong3), html: String(wrong3) },
        ],
        `${mult} ÷ ${base} = ${mult / base} (divisão exata), logo ${mult} é múltiplo de ${base}.`,
        true
      );
    }

    if (diff === 'normal') {
      const pairs = [
        [4, 6],
        [6, 8],
        [6, 9],
        [8, 12],
        [9, 12],
        [10, 15],
      ];
      const [a, b] = pickRandom(pairs);
      const ans = lcm(a, b);
      return buildQuestion(
        'MMC',
        `<span>MMC(${a}, ${b}) = ?</span>`,
        `Mínimo Múltiplo Comum de ${a} e ${b}`,
        { key: String(ans), html: String(ans) },
        [
          { key: String(a * b), html: String(a * b) },
          { key: String(gcd(a, b)), html: String(gcd(a, b)) },
          { key: String(ans + a), html: String(ans + a) },
        ],
        `Os múltiplos de ${a} e ${b} se encontram pela primeira vez em ${ans}.`
      );
    }

    // Difícil: Divisibilidade por 3 ou 9
    const mult9 = 9 * randInt(14, 38);
    return buildQuestion(
      'Divisibilidade',
      `<span>Qual é divisível por 9?</span>`,
      `Qual número é divisível por 9?`,
      { key: String(mult9), html: String(mult9) },
      [
        { key: String(mult9 + 3), html: String(mult9 + 3) },
        { key: String(mult9 - 4), html: String(mult9 - 4) },
        { key: String(mult9 + 5), html: String(mult9 + 5) },
      ],
      `Um número é divisível por 9 quando a soma de seus algarismos é múltipla de 9 (${mult9} ÷ 9 = ${mult9 / 9}).`,
      true
    );
  }

  // 1º BIMESTRE: Números Primos e Compostos
  function genPrimes(diff) {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
    const composites = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 57];

    if (diff === 'easy' || diff === 'normal') {
      const pool = diff === 'easy' ? primes.slice(0, 8) : primes.slice(5);
      const compPool = diff === 'easy' ? composites.slice(0, 6) : composites.slice(3);
      const p = pickRandom(pool);
      const c1 = compPool[0];
      const c2 = compPool[1];
      const c3 = compPool[2];
      return buildQuestion(
        'Números Primos',
        `<span>Qual destes é número PRIMO?</span>`,
        `Identifique o número primo`,
        { key: String(p), html: String(p) },
        [
          { key: String(c1), html: String(c1) },
          { key: String(c2), html: String(c2) },
          { key: String(c3), html: String(c3) },
        ],
        `${p} possui apenas dois divisores naturais: 1 e ele mesmo.`,
        true
      );
    }

    const factorizations = [
      { n: 12, ans: '2² × 3', wrong: ['2 × 6', '3² × 2', '2³ × 3'] },
      { n: 18, ans: '2 × 3²', wrong: ['2² × 3', '3 × 6', '2 × 9'] },
      { n: 20, ans: '2² × 5', wrong: ['4 × 5', '2 × 5²', '2³ × 5'] },
      { n: 24, ans: '2³ × 3', wrong: ['2² × 6', '2² × 3²', '3³ × 2'] },
      { n: 36, ans: '2² × 3²', wrong: ['6²', '2³ × 3', '2 × 3³'] },
    ];
    const item = pickRandom(factorizations);
    return buildQuestion(
      'Fatoração Prima',
      `<span>Fatoração prima de ${item.n}:</span>`,
      `Decomposição em fatores primos de ${item.n}`,
      { key: item.ans, html: item.ans },
      item.wrong.map((w) => ({ key: w, html: w })),
      `Dividindo ${item.n} sucessivamente pelos primos 2 e 3, obtemos ${item.ans}.`,
      true
    );
  }

  // 2º BIMESTRE: Frações Equivalentes e Simplificação
  function genFracEquiv(diff) {
    if (diff === 'easy') {
      const bases = [
        [1, 2],
        [1, 3],
        [1, 4],
        [2, 3],
        [3, 4],
      ];
      const [n, d] = pickRandom(bases);
      const mult = randInt(2, 4);
      const en = n * mult;
      const ed = d * mult;
      return buildQuestion(
        'Frações Equivalentes',
        `<span>Equivalente a ${fracHTML(n, d)}:</span>`,
        `Fração equivalente a ${n}/${d}`,
        { key: `${en}/${ed}`, html: fracHTML(en, ed), plain: `${en}/${ed}` },
        [
          { key: `${en + 1}/${ed}`, html: fracHTML(en + 1, ed), plain: `${en + 1}/${ed}` },
          { key: `${n + mult}/${d + mult}`, html: fracHTML(n + mult, d + mult), plain: `${n + mult}/${d + mult}` },
          { key: `${en}/${ed + 1}`, html: fracHTML(en, ed + 1), plain: `${en}/${ed + 1}` },
        ],
        `Multiplicando numerador e denominador por ${mult}: (${n}×${mult})/(${d}×${mult}) = ${en}/${ed}.`
      );
    }

    const items = [
      { n: 6, d: 8, sn: 3, sd: 4 },
      { n: 9, d: 12, sn: 3, sd: 4 },
      { n: 10, d: 15, sn: 2, sd: 3 },
      { n: 12, d: 18, sn: 2, sd: 3 },
      { n: 15, d: 20, sn: 3, sd: 4 },
      { n: 14, d: 21, sn: 2, sd: 3 },
    ];
    const it = pickRandom(items);
    return buildQuestion(
      'Simplificação',
      `<span>Forma irredutível de ${fracHTML(it.n, it.d)}:</span>`,
      `Simplifique ${it.n}/${it.d}`,
      { key: `${it.sn}/${it.sd}`, html: fracHTML(it.sn, it.sd), plain: `${it.sn}/${it.sd}` },
      [
        { key: `${it.sn + 1}/${it.sd}`, html: fracHTML(it.sn + 1, it.sd), plain: `${it.sn + 1}/${it.sd}` },
        { key: `${it.sn}/${it.sd + 1}`, html: fracHTML(it.sn, it.sd + 1), plain: `${it.sn}/${it.sd + 1}` },
        { key: `${it.sd}/${it.sn}`, html: fracHTML(it.sd, it.sn), plain: `${it.sd}/${it.sn}` },
      ],
      `Dividindo em cima e embaixo pelo MDC (${gcd(it.n, it.d)}), chegamos a ${it.sn}/${it.sd}.`
    );
  }

  // 2º BIMESTRE: Adição e Subtração de Frações
  function genFracOps(diff) {
    if (diff === 'easy') {
      const den = pickRandom([5, 7, 8, 9, 10]);
      const a = randInt(1, den - 2);
      const b = randInt(1, den - a);
      const ansN = a + b;
      return buildQuestion(
        'Soma de Frações',
        `<span>${fracHTML(a, den)} + ${fracHTML(b, den)} = ?</span>`,
        `${a}/${den} + ${b}/${den}`,
        { key: `${ansN}/${den}`, html: fracHTML(ansN, den), plain: `${ansN}/${den}` },
        [
          { key: `${ansN}/${den * 2}`, html: fracHTML(ansN, den * 2), plain: `${ansN}/${den * 2}` },
          { key: `${ansN + 1}/${den}`, html: fracHTML(ansN + 1, den), plain: `${ansN + 1}/${den}` },
          { key: `${Math.max(1, ansN - 1)}/${den}`, html: fracHTML(Math.max(1, ansN - 1), den), plain: `${Math.max(1, ansN - 1)}/${den}` },
        ],
        `Com denominadores iguais, conservamos o ${den} e somamos os numeradores: ${a} + ${b} = ${ansN}.`
      );
    }

    const cases = [
      { a: 1, b: 2, c: 1, d: 4, rn: 3, rd: 4, tip: '1/2 equivale a 2/4. Somando 2/4 + 1/4 = 3/4.' },
      { a: 3, b: 4, c: 1, d: 2, rn: 1, rd: 4, tip: '1/2 equivale a 2/4. Subtraindo 3/4 − 2/4 = 1/4.', sub: true },
      { a: 1, b: 3, c: 1, d: 6, rn: 1, rd: 2, tip: '1/3 = 2/6. Somando 2/6 + 1/6 = 3/6 = 1/2.' },
      { a: 2, b: 3, c: 1, d: 6, rn: 5, rd: 6, tip: '2/3 = 4/6. Somando 4/6 + 1/6 = 5/6.' },
      { a: 4, b: 5, c: 3, d: 10, rn: 1, rd: 2, tip: '4/5 = 8/10. Subtraindo 8/10 − 3/10 = 5/10 = 1/2.', sub: true },
    ];
    const item = pickRandom(cases);
    const opSign = item.sub ? '−' : '+';
    return buildQuestion(
      'Frações',
      `<span>${fracHTML(item.a, item.b)} ${opSign} ${fracHTML(item.c, item.d)} = ?</span>`,
      `${item.a}/${item.b} ${opSign} ${item.c}/${item.d}`,
      { key: `${item.rn}/${item.rd}`, html: fracHTML(item.rn, item.rd), plain: `${item.rn}/${item.rd}` },
      [
        { key: `${item.a + item.c}/${item.b + item.d}`, html: fracHTML(item.a + item.c, item.b + item.d), plain: `${item.a + item.c}/${item.b + item.d}` },
        { key: `${item.rn + 1}/${item.rd}`, html: fracHTML(item.rn + 1, item.rd), plain: `${item.rn + 1}/${item.rd}` },
        { key: `${item.rn}/${item.rd + 2}`, html: fracHTML(item.rn, item.rd + 2), plain: `${item.rn}/${item.rd + 2}` },
      ],
      item.tip
    );
  }

  // 2º BIMESTRE: Polígonos e Triângulos (com SVG)
  function genPolygons() {
    const shapes = [
      {
        name: 'Pentágono',
        question: 'Quantos lados tem este polígono?',
        ans: '5 lados',
        wrong: ['4 lados', '6 lados', '7 lados'],
        svg: `<svg viewBox="0 0 100 90"><polygon points="50,8 92,38 76,84 24,84 8,38" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="4"/></svg>`,
        tip: 'Um pentágono possui 5 lados e 5 vértices.',
      },
      {
        name: 'Hexágono',
        question: 'Qual o nome deste polígono?',
        ans: 'Hexágono',
        wrong: ['Pentágono', 'Heptágono', 'Octógono'],
        svg: `<svg viewBox="0 0 100 90"><polygon points="30,10 70,10 92,45 70,80 30,80 8,45" fill="rgba(251,113,133,0.22)" stroke="#fb7185" stroke-width="4"/></svg>`,
        tip: 'A figura possui 6 lados iguais, sendo chamada de hexágono.',
      },
      {
        name: 'Triângulo Retângulo',
        question: 'Triângulo com um ângulo de 90°:',
        ans: 'Retângulo',
        wrong: ['Equilátero', 'Obtusângulo', 'Acutângulo'],
        svg: `<svg viewBox="0 0 100 90"><polygon points="20,15 20,78 85,78" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="4"/><polyline points="20,64 34,64 34,78" fill="none" stroke="#fbbf24" stroke-width="3"/></svg>`,
        tip: 'Todo triângulo que possui um ângulo reto (90°) é chamado de triângulo retângulo.',
      },
      {
        name: 'Trapézio',
        question: 'Quadrilátero com apenas 1 par paralelo:',
        ans: 'Trapézio',
        wrong: ['Retângulo', 'Losango', 'Quadrado'],
        svg: `<svg viewBox="0 0 110 85"><polygon points="30,18 80,18 98,70 12,70" fill="rgba(251,191,36,0.22)" stroke="#fbbf24" stroke-width="4"/></svg>`,
        tip: 'O trapézio possui exatamente um par de lados paralelos (chamados de bases).',
      },
    ];
    const s = pickRandom(shapes);
    return buildQuestion(
      'Polígonos',
      `${s.svg}<span>${s.question}</span>`,
      s.question,
      { key: s.ans, html: s.ans },
      s.wrong.map((w) => ({ key: w, html: w })),
      s.tip,
      true
    );
  }

  // 2º BIMESTRE: Geometria Espacial (Prismas e Pirâmides)
  function genSolids() {
    const solids = [
      {
        q: 'Quantas faces tem um cubo?',
        ans: '6 faces',
        wrong: ['4 faces', '8 faces', '12 faces'],
        svg: `<svg viewBox="0 0 100 90"><rect x="18" y="30" width="46" height="46" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="3"/><polygon points="18,30 36,14 82,14 64,30" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" stroke-width="3"/><polygon points="64,30 82,14 82,60 64,76" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="3"/></svg>`,
        tip: 'O cubo é um prisma com 6 faces quadradas, 8 vértices e 12 arestas.',
      },
      {
        q: 'Quantos vértices tem uma pirâmide de base quadrada?',
        ans: '5 vértices',
        wrong: ['4 vértices', '6 vértices', '8 vértices'],
        svg: `<svg viewBox="0 0 100 90"><polygon points="50,10 16,72 68,80 88,60" fill="rgba(251,113,133,0.2)" stroke="#fb7185" stroke-width="3"/><line x1="50" y1="10" x2="68" y2="80" stroke="#fb7185" stroke-width="3"/></svg>`,
        tip: 'São 4 vértices na base quadrada mais 1 vértice no topo (ápice) = 5 vértices.',
      },
      {
        q: 'Quantas arestas tem um paralelepípedo?',
        ans: '12 arestas',
        wrong: ['6 arestas', '8 arestas', '10 arestas'],
        svg: `<svg viewBox="0 0 110 85"><rect x="12" y="32" width="62" height="38" fill="rgba(167,139,250,0.2)" stroke="#a78bfa" stroke-width="3"/><polygon points="12,32 30,16 92,16 74,32" fill="rgba(167,139,250,0.35)" stroke="#a78bfa" stroke-width="3"/><polygon points="74,32 92,16 92,54 74,70" fill="rgba(167,139,250,0.12)" stroke="#a78bfa" stroke-width="3"/></svg>`,
        tip: '4 arestas na base superior, 4 na inferior e 4 verticais = 12 arestas.',
      },
    ];
    const item = pickRandom(solids);
    return buildQuestion(
      'Sólidos',
      `${item.svg}<span>${item.q}</span>`,
      item.q,
      { key: item.ans, html: item.ans },
      item.wrong.map((w) => ({ key: w, html: w })),
      item.tip,
      true
    );
  }

  // 3º BIMESTRE: Números Decimais
  function genDecimals(diff) {
    if (diff === 'easy') {
      const a = randInt(1, 5) + randInt(1, 8) / 10;
      const b = randInt(1, 4) + randInt(1, 8) / 10;
      const ans = Number((a + b).toFixed(1));
      return buildQuestion(
        'Decimais',
        `<span>${formatBR(a)} + ${formatBR(b)} = ?</span>`,
        `${formatBR(a)} + ${formatBR(b)}`,
        { key: String(ans), html: formatBR(ans) },
        [
          { key: String(Number((ans + 0.1).toFixed(1))), html: formatBR(Number((ans + 0.1).toFixed(1))) },
          { key: String(Number((ans + 1).toFixed(1))), html: formatBR(Number((ans + 1).toFixed(1))) },
          { key: String(Number(Math.max(0.2, ans - 0.2).toFixed(1))), html: formatBR(Number(Math.max(0.2, ans - 0.2).toFixed(1))) },
        ],
        `Alinhando vírgula embaixo de vírgula: ${formatBR(a)} + ${formatBR(b)} = ${formatBR(ans)}.`
      );
    }

    const mults = [
      { a: 0.5, b: 6, ans: 3 },
      { a: 0.25, b: 8, ans: 2 },
      { a: 1.5, b: 4, ans: 6 },
      { a: 2.5, b: 4, ans: 10 },
      { a: 0.4, b: 5, ans: 2 },
      { a: 1.2, b: 5, ans: 6 },
    ];
    const m = pickRandom(mults);
    return buildQuestion(
      'Decimais',
      `<span>${formatBR(m.a)} × ${m.b} = ?</span>`,
      `${formatBR(m.a)} × ${m.b}`,
      { key: String(m.ans), html: formatBR(m.ans) },
      [
        { key: String(m.ans * 10), html: formatBR(m.ans * 10) },
        { key: String(m.ans + 1), html: formatBR(m.ans + 1) },
        { key: String(Number((m.ans / 2).toFixed(1))), html: formatBR(Number((m.ans / 2).toFixed(1))) },
      ],
      `Multiplicando ${formatBR(m.a)} por ${m.b}, obtemos exatamente ${formatBR(m.ans)}.`
    );
  }

  // 3º BIMESTRE: Porcentagem Rápida
  function genPercent(diff) {
    const pct = diff === 'easy' ? pickRandom([50, 10]) : diff === 'normal' ? pickRandom([25, 50, 10]) : pickRandom([20, 25, 75]);
    const base = pickRandom([40, 60, 80, 100, 120, 200]);
    const ans = (base * pct) / 100;
    return buildQuestion(
      'Porcentagem',
      `<span>${pct}% de ${base} = ?</span>`,
      `${pct}% de ${base}`,
      { key: String(ans), html: String(ans) },
      [
        { key: String(ans + 10), html: String(ans + 10) },
        { key: String(Math.max(2, ans - 5)), html: String(Math.max(2, ans - 5)) },
        { key: String(base - ans === ans ? ans * 2 : base - ans), html: String(base - ans === ans ? ans * 2 : base - ans) },
      ],
      `${pct}% de ${base} = (${pct}/100) × ${base} = ${ans}.`
    );
  }

  // 3º BIMESTRE: Álgebra — Propriedades da Igualdade (Valor Oculto)
  function genEquality(diff) {
    if (diff === 'easy') {
      const x = randInt(4, 15);
      const add = randInt(3, 12);
      const total = x + add;
      return buildQuestion(
        'Igualdade',
        `<span>? + ${add} = ${total}</span>`,
        `? + ${add} = ${total}`,
        { key: String(x), html: String(x) },
        [
          { key: String(total + add), html: String(total + add) },
          { key: String(x + 1), html: String(x + 1) },
          { key: String(Math.max(1, x - 2)), html: String(Math.max(1, x - 2)) },
        ],
        `Subtraindo ${add} dos dois lados da igualdade: ? = ${total} − ${add} = ${x}.`
      );
    }

    const x = randInt(3, 9);
    const mult = randInt(2, 5);
    const add = randInt(2, 10);
    const total = mult * x + add;
    return buildQuestion(
      'Igualdade',
      `<span>${mult} × ? + ${add} = ${total}</span>`,
      `${mult} × ? + ${add} = ${total}`,
      { key: String(x), html: String(x) },
      [
        { key: String(x + 1), html: String(x + 1) },
        { key: String(Math.max(1, x - 1)), html: String(Math.max(1, x - 1)) },
        { key: String(total - add), html: String(total - add) },
      ],
      `Tirando ${add} dos dois lados: ${mult} × ? = ${total - add}. Dividindo por ${mult}, ? = ${x}.`
    );
  }

  // 3º BIMESTRE: Álgebra — Partilha Desigual
  function genUnequalShare() {
    const small = randInt(5, 16);
    const ratio = pickRandom([2, 3]);
    const large = small * ratio;
    const total = small + large;
    const labelRatio = ratio === 2 ? 'o dobro' : 'o triplo';
    const askLarge = Math.random() < 0.5;
    const ans = askLarge ? large : small;

    return buildQuestion(
      'Partilha Desigual',
      `<span>Soma = ${total}. Um é ${labelRatio} do outro. ${askLarge ? 'Maior' : 'Menor'} = ?</span>`,
      `Dividir ${total} onde uma parte é ${labelRatio} da outra`,
      { key: String(ans), html: String(ans) },
      [
        { key: String(askLarge ? small : large), html: String(askLarge ? small : large) },
        { key: String(Math.floor(total / 2)), html: String(Math.floor(total / 2)) },
        { key: String(ans + 2), html: String(ans + 2) },
      ],
      `Dividimos ${total} em ${ratio + 1} partes iguais: cada parte vale ${small}, e a maior vale ${large}.`,
      true
    );
  }

  // 4º BIMESTRE: Perímetro e Área (com SVG)
  function genPerimArea(diff) {
    const w = randInt(3, 8);
    const h = randInt(2, 6);
    const isArea = diff !== 'easy' && Math.random() < 0.6;
    const ans = isArea ? w * h : 2 * (w + h);
    const unit = isArea ? 'm²' : 'm';

    const svg = `<svg viewBox="0 0 115 80">
      <rect x="18" y="16" width="68" height="44" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="3"/>
      <text x="52" y="12" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">${w} m</text>
      <text x="99" y="42" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">${h} m</text>
    </svg>`;

    return buildQuestion(
      isArea ? 'Área' : 'Perímetro',
      `${svg}<span>Qual ${isArea ? 'a ÁREA' : 'o PERÍMETRO'}?</span>`,
      `Calcule ${isArea ? 'a área' : 'o perímetro'} do retângulo ${w}m × ${h}m`,
      { key: `${ans}${unit}`, html: `${ans} ${unit}` },
      [
        { key: `${w * h}alt`, html: `${isArea ? 2 * (w + h) : w * h} ${unit}` },
        { key: `${w + h}${unit}`, html: `${w + h} ${unit}` },
        { key: `${ans + 2}${unit}`, html: `${ans + 2} ${unit}` },
      ],
      isArea
        ? `Área do retângulo = base × altura = ${w} × ${h} = ${ans} m².`
        : `Perímetro é a soma de todos os lados: ${w} + ${h} + ${w} + ${h} = ${ans} m.`,
      true
    );
  }

  // 4º BIMESTRE: Conversão de Unidades e Ângulos
  function genUnitsAngles() {
    const pool = [
      {
        tag: 'Medidas',
        q: '2,5 km equivalem a quantos metros?',
        ans: '2.500 m',
        wrong: ['250 m', '25.000 m', '25 m'],
        tip: '1 km = 1.000 m. Multiplicando 2,5 × 1.000 = 2.500 m.',
      },
      {
        tag: 'Medidas',
        q: '1,5 litro equivale a quantos mL?',
        ans: '1.500 mL',
        wrong: ['150 mL', '15 mL', '15.000 mL'],
        tip: '1 litro = 1.000 mL. Logo, 1,5 L = 1.500 mL.',
      },
      {
        tag: 'Ângulos',
        q: 'Um ângulo de 135° é classificado como:',
        ans: 'Obtuso',
        wrong: ['Agudo', 'Reto', 'Raso'],
        tip: 'Ângulos maiores que 90° e menores que 180° são obtusos.',
      },
      {
        tag: 'Ângulos',
        q: 'Um giro de meia-volta forma um ângulo:',
        ans: 'Raso (180°)',
        wrong: ['Reto (90°)', 'Agudo (45°)', 'Completo (360°)'],
        tip: 'Meia-volta corresponde a metade de 360°, formando um ângulo raso de 180°.',
      },
    ];
    const item = pickRandom(pool);
    return buildQuestion(
      item.tag,
      `<span>${item.q}</span>`,
      item.q,
      { key: item.ans, html: item.ans },
      item.wrong.map((w) => ({ key: w, html: w })),
      item.tip,
      true
    );
  }

  // 4º BIMESTRE: Plano Cartesiano (1º Quadrante com SVG)
  function genCartesian() {
    const x = randInt(1, 4);
    const y = randInt(1, 4);
    const px = 20 + x * 16;
    const py = 80 - y * 16;

    const svg = `<svg viewBox="0 0 100 95">
      <line x1="20" y1="10" x2="20" y2="80" stroke="#94a3b8" stroke-width="2"/>
      <line x1="20" y1="80" x2="92" y2="80" stroke="#94a3b8" stroke-width="2"/>
      <line x1="20" y1="${py}" x2="${px}" y2="${py}" stroke="#38bdf8" stroke-dasharray="3,2" stroke-width="1.5"/>
      <line x1="${px}" y1="80" x2="${px}" y2="${py}" stroke="#38bdf8" stroke-dasharray="3,2" stroke-width="1.5"/>
      <circle cx="${px}" cy="${py}" r="5" fill="#fb7185"/>
      <text x="${px}" y="92" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">${x}</text>
      <text x="11" y="${py + 4}" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">${y}</text>
    </svg>`;

    return buildQuestion(
      'Plano Cartesiano',
      `${svg}<span>Par ordenado do ponto:</span>`,
      `Qual o par ordenado (x, y) do ponto destacado?`,
      { key: `(${x}, ${y})`, html: `(${x}, ${y})` },
      [
        { key: `(${y}, ${x})`, html: `(${y}, ${x})` },
        { key: `(${x + 1}, ${y})`, html: `(${x + 1}, ${y})` },
        { key: `(${x}, ${y + 1})`, html: `(${x}, ${y + 1})` },
      ],
      `No par ordenado (x, y), lemos primeiro o eixo horizontal (${x}) e depois o vertical (${y}): (${x}, ${y}).`,
      true
    );
  }

  // 4º BIMESTRE: Probabilidade e Estatística
  function genProbStats() {
    const items = [
      {
        q: 'Dado comum (1 a 6): chance de sair número PAR?',
        ans: { key: '1/2', html: fracHTML(1, 2), plain: '1/2 (50%)' },
        wrong: [
          { key: '1/6', html: fracHTML(1, 6), plain: '1/6' },
          { key: '1/3', html: fracHTML(1, 3), plain: '1/3' },
          { key: '2/3', html: fracHTML(2, 3), plain: '2/3' },
        ],
        tip: 'Há 3 números pares (2, 4, 6) em 6 possibilidades: 3/6 = 1/2.',
      },
      {
        q: 'Urna com 3 bolas azuis e 7 vermelhas. Chance de AZUL?',
        ans: { key: '3/10', html: fracHTML(3, 10), plain: '3/10 (30%)' },
        wrong: [
          { key: '3/7', html: fracHTML(3, 7), plain: '3/7' },
          { key: '7/10', html: fracHTML(7, 10), plain: '7/10' },
          { key: '1/3', html: fracHTML(1, 3), plain: '1/3' },
        ],
        tip: 'Total de bolas = 3 + 7 = 10. A razão favorável é 3 em 10 (3/10).',
      },
      {
        q: 'Em um gráfico de barras, a barra A mede 45 e a B mede 28. Diferença:',
        ans: { key: '17', html: '17', plain: '17' },
        wrong: [
          { key: '73', html: '73', plain: '73' },
          { key: '23', html: '23', plain: '23' },
          { key: '13', html: '13', plain: '13' },
        ],
        tip: 'A diferença entre as duas categorias do gráfico é 45 − 28 = 17.',
      },
    ];
    const it = pickRandom(items);
    return buildQuestion('Probabilidade/Dados', `<span>${it.q}</span>`, it.q, it.ans, it.wrong, it.tip, true);
  }

  function createQuestionForTopic(topicId) {
    const d = state.difficulty;
    switch (topicId) {
      case 'decimal_sys': return genDecimalSystem(d);
      case 'nat_ops': return genNatOps(d);
      case 'mult_div': return genMultDiv(d);
      case 'primes': return genPrimes(d);
      case 'frac_equiv': return genFracEquiv(d);
      case 'frac_ops': return genFracOps(d);
      case 'polygons': return genPolygons();
      case 'solids': return genSolids();
      case 'decimals': return genDecimals(d);
      case 'percent': return genPercent(d);
      case 'equality': return genEquality(d);
      case 'unequal_share': return genUnequalShare();
      case 'perim_area': return genPerimArea(d);
      case 'units_angles': return genUnitsAngles();
      case 'cartesian': return genCartesian();
      case 'prob_stats': return genProbStats();
      default: return genNatOps(d);
    }
  }

  function getQuestionAt(index) {
    while (state.questionDeck.length <= index) {
      const pool = Array.from(state.selectedTopics);
      const chosenTopic = pickRandom(pool);
      state.questionDeck.push(createQuestionForTopic(chosenTopic));
    }
    return state.questionDeck[index];
  }

  /* ========================================================================
     NAVEGAÇÃO E CONFIGURAÇÃO DE TELAS
     ======================================================================== */

  function showScreen(targetKey) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === targetKey);
    });
  }

  function getAvailableTopicsForBimester() {
    if (state.bimester === 'all') return ALL_TOPICS;
    return BIMESTERS[Number(state.bimester)].topics;
  }

  function renderTopicsGrid() {
    const list = getAvailableTopicsForBimester();
    dom.topicsGrid.innerHTML = '';

    list.forEach((topic) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-card';
      btn.dataset.topic = topic.id;
      if (state.selectedTopics.has(topic.id)) {
        btn.classList.add('active');
      }

      btn.innerHTML = `
        <span class="topic-card-icon">${topic.icon}</span>
        <span class="topic-card-name">${topic.name}</span>
      `;

      btn.addEventListener('click', () => {
        if (state.selectedTopics.has(topic.id)) {
          state.selectedTopics.delete(topic.id);
        } else {
          state.selectedTopics.add(topic.id);
        }
        updateTopicsUI();
      });

      dom.topicsGrid.appendChild(btn);
    });

    updateTopicsUI();
  }

  function updateTopicsUI() {
    const cards = dom.topicsGrid.querySelectorAll('.topic-card');
    cards.forEach((card) => {
      card.classList.toggle('active', state.selectedTopics.has(card.dataset.topic));
    });

    const hasTopics = state.selectedTopics.size > 0;
    dom.btnStartBattle.disabled = !hasTopics;
    dom.topicsValidationMsg.classList.toggle('visible', !hasTopics);
  }

  function buildScorePips() {
    [1, 2].forEach((id) => {
      const container = playerDom[id].pips;
      container.innerHTML = '';
      for (let i = 1; i <= state.targetScore; i++) {
        const pip = document.createElement('span');
        pip.className = 'pip';
        container.appendChild(pip);
      }
      playerDom[id].max.textContent = `/${state.targetScore}`;
    });
  }

  /* ========================================================================
     LÓGICA DA PARTIDA
     ======================================================================== */

  function renderPlayerQuestion(playerId) {
    const player = state.players[playerId];
    const ui = playerDom[playerId];
    const q = getQuestionAt(player.questionIndex);

    player.currentQuestion = q;
    player.isLocked = false;

    ui.topicTag.textContent = q.topicName;
    ui.question.innerHTML = q.html;
    ui.question.classList.toggle('text-sm', q.compact);

    ui.buttons.forEach((btn, idx) => {
      const opt = q.options[idx];
      btn.innerHTML = opt.html;
      btn.dataset.key = opt.key;
      btn.classList.remove('btn-correct', 'btn-wrong');
    });
  }

  function updatePlayerHUD(playerId) {
    const player = state.players[playerId];
    const ui = playerDom[playerId];

    ui.score.textContent = String(player.score);
    const pipNodes = ui.pips.children;
    for (let i = 0; i < pipNodes.length; i++) {
      pipNodes[i].classList.toggle('filled', i < player.score);
    }
  }

  function triggerPlayerFeedback(playerId, isCorrect) {
    const player = state.players[playerId];
    const ui = playerDom[playerId];

    clearTimeout(player.feedbackTimer);
    ui.feedback.classList.remove('flash-correct', 'flash-wrong');
    ui.delta.classList.remove('show-plus', 'show-minus');
    void ui.feedback.offsetWidth;

    if (isCorrect) {
      ui.feedback.classList.add('flash-correct');
      ui.delta.textContent = '+1';
      ui.delta.classList.add('show-plus');
    } else {
      ui.feedback.classList.add('flash-wrong');
      ui.delta.textContent = '−1';
      ui.delta.classList.add('show-minus');
    }

    player.feedbackTimer = setTimeout(() => {
      ui.feedback.classList.remove('flash-correct', 'flash-wrong');
    }, FEEDBACK_DELAY_MS);
  }

  function handlePlayerAnswer(playerId, buttonEl) {
    if (!state.isPlaying) return;

    const player = state.players[playerId];
    if (player.isLocked || !player.currentQuestion) return;

    player.isLocked = true;

    const chosenKey = buttonEl.dataset.key;
    const isCorrect = chosenKey === player.currentQuestion.correctKey;

    if (isCorrect) {
      player.score += 1;
      player.correctCount += 1;
      buttonEl.classList.add('btn-correct');
    } else {
      player.score = Math.max(0, player.score - 1);
      player.wrongCount += 1;
      buttonEl.classList.add('btn-wrong');
    }

    updatePlayerHUD(playerId);
    triggerPlayerFeedback(playerId, isCorrect);

    if (player.score >= state.targetScore) {
      player.score = state.targetScore;
      updatePlayerHUD(playerId);
      endMatch(playerId);
      return;
    }

    player.questionIndex += 1;
    clearTimeout(player.nextQuestionTimer);
    player.nextQuestionTimer = setTimeout(() => {
      if (state.isPlaying) {
        renderPlayerQuestion(playerId);
      }
    }, FEEDBACK_DELAY_MS);
  }

  function clearAllTimers() {
    [1, 2].forEach((id) => {
      clearTimeout(state.players[id].nextQuestionTimer);
      clearTimeout(state.players[id].feedbackTimer);
    });
    clearTimeout(state.exitConfirmTimer);
  }

  function runCountdown(onComplete) {
    const steps = ['3', '2', '1', 'JÁ!'];
    let idx = 0;
    dom.countdownOverlay.classList.remove('hidden');

    function showStep() {
      if (idx >= steps.length) {
        dom.countdownOverlay.classList.add('hidden');
        onComplete();
        return;
      }
      const label = steps[idx];
      dom.countdownTop.textContent = label;
      dom.countdownBottom.textContent = label;
      idx++;
      setTimeout(showStep, idx === steps.length ? 340 : 460);
    }
    showStep();
  }

  function startMatch() {
    if (state.selectedTopics.size === 0) return;

    clearAllTimers();
    state.isPlaying = false;
    state.questionDeck = [];

    buildScorePips();

    const name1 = dom.inputP1Name.value.trim().toUpperCase() || 'JOGADOR 1';
    const name2 = dom.inputP2Name.value.trim().toUpperCase() || 'JOGADOR 2';

    state.players[1].name = name1;
    state.players[2].name = name2;
    playerDom[1].hudName.textContent = name1;
    playerDom[2].hudName.textContent = name2;

    [1, 2].forEach((id) => {
      const p = state.players[id];
      p.score = 0;
      p.correctCount = 0;
      p.wrongCount = 0;
      p.questionIndex = 0;
      p.isLocked = true;
      playerDom[id].feedback.classList.remove('flash-correct', 'flash-wrong');
      updatePlayerHUD(id);
      renderPlayerQuestion(id);
      p.isLocked = true;
    });

    dom.btnAbortMatch.classList.remove('confirm-exit');
    dom.btnAbortMatch.textContent = '✕';

    showScreen('battle');

    runCountdown(() => {
      state.isPlaying = true;
      state.players[1].isLocked = false;
      state.players[2].isLocked = false;
    });
  }

  function endMatch(winnerId) {
    state.isPlaying = false;
    clearAllTimers();
    state.players[1].isLocked = true;
    state.players[2].isLocked = true;

    const p1 = state.players[1];
    const p2 = state.players[2];
    const winner = state.players[winnerId];
    const bimTitle = state.bimester === 'all' ? 'Revisão Geral' : BIMESTERS[Number(state.bimester)].label;

    dom.winnerTitle.textContent = `${winner.name} VENCEU!`;
    dom.victorySubtitle.textContent = `${bimTitle} • Nível ${DIFF_LABELS[state.difficulty]}`;

    dom.finalNameP1.textContent = p1.name;
    dom.finalNameP2.textContent = p2.name;
    dom.finalScoreP1.textContent = String(p1.score);
    dom.finalScoreP2.textContent = String(p2.score);
    dom.finalStatsP1.textContent = `${p1.correctCount} acertos • ${p1.wrongCount} erros`;
    dom.finalStatsP2.textContent = `${p2.correctCount} acertos • ${p2.wrongCount} erros`;

    dom.finalCardP1.classList.toggle('winner-highlight', winnerId === 1);
    dom.finalCardP2.classList.toggle('winner-highlight', winnerId === 2);

    buildReviewList();
    spawnConfetti();

    setTimeout(() => {
      showScreen('victory');
    }, 280);
  }

  function buildReviewList() {
    dom.reviewList.innerHTML = '';
    state.questionDeck.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'review-item';
      card.innerHTML = `
        <div class="review-item-header">
          <span>QUESTÃO #${idx + 1}</span>
          <span>${q.topicName}</span>
        </div>
        <div class="review-q-text">${q.plainText}</div>
        <div class="review-answer-row">✓ Resposta: ${q.correctLabel}</div>
        <div class="review-tip">${q.explanation}</div>
      `;
      dom.reviewList.appendChild(card);
    });
  }

  function spawnConfetti() {
    dom.confettiContainer.innerHTML = '';
    const colors = ['#38bdf8', '#fb7185', '#fbbf24', '#10b981', '#a78bfa'];

    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      dom.confettiContainer.appendChild(piece);
    }
  }

  /* ========================================================================
     EVENTOS
     ======================================================================== */

  function bindEvents() {
    dom.bimCards.forEach((card) => {
      card.addEventListener('click', () => {
        dom.bimCards.forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        state.bimester = card.dataset.bimester;

        const available = getAvailableTopicsForBimester();
        state.selectedTopics = new Set(available.map((t) => t.id));
      });
    });

    dom.btnToTopics.addEventListener('click', () => {
      dom.selectedBimBadge.textContent =
        state.bimester === 'all' ? 'Ano Todo (1º ao 4º)' : BIMESTERS[Number(state.bimester)].label;
      renderTopicsGrid();
      showScreen('topics');
    });

    dom.btnBackBimester.addEventListener('click', () => showScreen('bimester'));

    dom.diffButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.diffButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.difficulty = btn.dataset.diff;
      });
    });

    dom.targetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.targetButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.targetScore = Number(btn.dataset.target);
      });
    });

    dom.btnTopicsAll.addEventListener('click', () => {
      const available = getAvailableTopicsForBimester();
      state.selectedTopics = new Set(available.map((t) => t.id));
      updateTopicsUI();
    });

    dom.btnTopicsClear.addEventListener('click', () => {
      state.selectedTopics.clear();
      updateTopicsUI();
    });

    dom.btnStartBattle.addEventListener('click', startMatch);

    [1, 2].forEach((playerId) => {
      playerDom[playerId].buttons.forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          handlePlayerAnswer(playerId, btn);
        });
      });
    });

    dom.btnAbortMatch.addEventListener('click', () => {
      if (!dom.btnAbortMatch.classList.contains('confirm-exit')) {
        dom.btnAbortMatch.classList.add('confirm-exit');
        dom.btnAbortMatch.textContent = 'Sair?';
        clearTimeout(state.exitConfirmTimer);
        state.exitConfirmTimer = setTimeout(() => {
          dom.btnAbortMatch.classList.remove('confirm-exit');
          dom.btnAbortMatch.textContent = '✕';
        }, 2200);
        return;
      }
      state.isPlaying = false;
      clearAllTimers();
      showScreen('bimester');
    });

    dom.btnPlayAgain.addEventListener('click', startMatch);
    dom.btnOpenReview.addEventListener('click', () => showScreen('review'));
    dom.btnCloseReview.addEventListener('click', () => showScreen('victory'));
    dom.btnBackConfig.addEventListener('click', () => showScreen('bimester'));
  }

  bindEvents();
})();