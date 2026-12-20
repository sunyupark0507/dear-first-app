/* ==========================================================================
   DEAR FIRST v3 — Data Store & localStorage Persistence
   Includes: 6 Walis, 12 Official Snacks, Logs (with Photo & Allergy), Cart
   ========================================================================== */

(function (window) {
  const STORAGE_KEY = 'dear_first_v3_state_v5';

  const DEFAULT_WALIS = [
    {
      id: 'sweetpotato',
      num: '01',
      num3: '#001',
      name: '구마왈이',
      ingredient: '고구마',
      tags: ['고구마 100%', '바삭·쫄깃'],
      meta: '고구마 100% · 바삭·쫄깃',
      quote: '"고구마 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-sweetpotato.png?v=51',
      detailImage: 'assets/wali-sweetpotato-detail.png',
      avatar: 'assets/wali-sweetpotato.png?v=51',
      collected: false,
      liked: false
    },
    {
      id: 'duck',
      num: '02',
      num3: '#002',
      name: '오리왈이',
      ingredient: '오리안심',
      tags: ['오리안심 100%', '바삭·촉촉'],
      meta: '오리안심 100% · 바삭·촉촉',
      quote: '"오리안심 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-duck.png?v=51',
      detailImage: 'assets/wali-duck-detail.png',
      avatar: 'assets/wali-duck.png?v=51',
      collected: false,
      liked: false
    },
    {
      id: 'chicken',
      num: '03',
      num3: '#003',
      name: '꼬꼬왈이',
      ingredient: '닭가슴살',
      tags: ['닭가슴살 100%', '바삭·쫄깃'],
      meta: '닭가슴살 100% · 바삭·쫄깃',
      quote: '"닭가슴살 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-chicken.png?v=51',
      detailImage: 'assets/wali-chicken-detail.png',
      avatar: 'assets/wali-chicken.png?v=51',
      collected: false,
      liked: false
    },
    {
      id: 'salmon',
      num: '04',
      num3: '#004',
      name: '연어왈이',
      ingredient: '연어',
      tags: ['연어 100%', '바삭·오독'],
      meta: '연어 100% · 바삭·오독',
      quote: '"연어 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-salmon.png?v=51',
      detailImage: 'assets/wali-salmon-detail.png',
      avatar: 'assets/wali-salmon.png?v=51',
      collected: false,
      liked: false
    },
    {
      id: 'beef',
      num: '05',
      num3: '#005',
      name: '음메왈이',
      ingredient: '소고기',
      tags: ['소고기 100%', '쫄깃·단단'],
      meta: '소고기 100% · 쫄깃·단단',
      quote: '"소고기 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-beef.png?v=51',
      detailImage: 'assets/wali-beef-detail.png',
      avatar: 'assets/wali-beef.png?v=51',
      collected: false,
      liked: false
    },
    {
      id: 'pollack',
      num: '06',
      num3: '#006',
      name: '황태왈이',
      ingredient: '황태',
      tags: ['황태 100%', '바삭·쫄깃'],
      meta: '황태 100% · 바삭·쫄깃',
      quote: '"황태 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-pollack.png?v=51',
      detailImage: 'assets/wali-pollack-detail.png',
      avatar: 'assets/wali-pollack.png?v=51',
      collected: false,
      liked: false
    }
  ];

  const SPECIAL_MIX_WALIS = [
    {
      id: 'mix-duck-sweetpotato',
      num: '07',
      num3: '#007',
      name: '??? 왈이',
      ingredient: '오리안심 × 고구마',
      meta: '오리안심 × 고구마 · 스페셜 믹스',
      quote: '"오리안심과 고구마가 만나면 어떤 모습일까?"',
      image: 'assets/wali-duck.png?v=51',
      silhouetteClass: 'duck',
      isSpecialMix: true,
      collected: false,
      liked: false
    },
    {
      id: 'mix-chicken-pollack',
      num: '08',
      num3: '#008',
      name: '??? 왈이',
      ingredient: '닭가슴살 × 황태',
      meta: '닭가슴살 × 황태 · 스페셜 믹스',
      quote: '"닭가슴살과 황태가 만나면 어떤 모습일까?"',
      image: 'assets/wali-chicken.png?v=51',
      silhouetteClass: 'chicken',
      isSpecialMix: true,
      collected: false,
      liked: false
    },
    {
      id: 'mix-salmon-sweetpotato',
      num: '09',
      num3: '#009',
      name: '??? 왈이',
      ingredient: '연어 × 고구마',
      meta: '연어 × 고구마 · 스페셜 믹스',
      quote: '"연어와 고구마가 만나면 어떤 모습일까?"',
      image: 'assets/wali-salmon.png?v=51',
      silhouetteClass: 'salmon',
      isSpecialMix: true,
      collected: false,
      liked: false
    }
  ];

  const DEFAULT_SNACKS = [
    // 1. 닭가슴살 (꼬꼬왈이)
    {
      id: 'chicken-cube',
      code: 'DF-CB001',
      qrCodes: ['DF-CB001'],
      name: '닭가슴살 동결건조 큐브',
      ingredient: '닭가슴살 100%',
      texture: '바삭 식감',
      shortMeta: 'DF-CB001 · 닭가슴살 100% · 바삭',
      shortDesc: '바삭하게 쏙쏙 먹어요',
      image: 'assets/snack-chicken-cube.webp',
      realPhoto: 'assets/snacks/snack-chicken-cube.webp',
      waliId: 'chicken',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    {
      id: 'chicken-jerky',
      code: 'DF-CB002',
      qrCodes: ['DF-CB002'],
      name: '닭가슴살 저키(육포)',
      ingredient: '닭가슴살 100%',
      texture: '쫄깃 식감',
      shortMeta: 'DF-CB002 · 닭가슴살 100% · 쫄깃',
      shortDesc: '쫄깃하고 담백한 한 입',
      image: 'assets/snack-chicken-jerky.webp',
      realPhoto: 'assets/snacks/snack-chicken-jerky.webp',
      waliId: 'chicken',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    // 2. 오리안심 (오리왈이)
    {
      id: 'duck-cube',
      code: 'DF-DM001',
      qrCodes: ['DF-DM001'],
      name: '오리안심 동결건조 큐브',
      ingredient: '오리안심 100%',
      texture: '바삭 식감',
      shortMeta: 'DF-DM001 · 오리안심 100% · 바삭',
      shortDesc: '가볍고 바삭한 오리안심',
      image: 'assets/snack-duck-cube.webp',
      realPhoto: 'assets/snacks/snack-duck-cube.webp',
      waliId: 'duck',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    {
      id: 'duck-jerky',
      code: 'DF-DM002',
      qrCodes: ['DF-DM002'],
      name: '오리안심 소프트 저키',
      ingredient: '오리안심 100%',
      texture: '말랑·촉촉 식감',
      shortMeta: 'DF-DM002 · 오리안심 100% · 말랑·촉촉',
      shortDesc: '말랑·촉촉한 첫 도전',
      image: 'assets/snack-duck-jerky.png',
      realPhoto: 'assets/snacks/snack-duck-jerky.webp',
      waliId: 'duck',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    // 3. 소고기 (음메왈이)
    {
      id: 'beef-jerky',
      code: 'DF-BF001',
      qrCodes: ['DF-BF001'],
      name: '소고기 우둔살 육포(저키)',
      ingredient: '소고기 100%',
      texture: '쫄깃 식감',
      shortMeta: 'DF-BF001 · 소고기 100% · 쫄깃',
      shortDesc: '진한 육향의 쫄깃한 육포',
      image: 'assets/snack-beef-jerky.webp',
      realPhoto: 'assets/snacks/snack-beef-cube.webp',
      waliId: 'beef',
      priceSampler: 5400,
      priceFull: 13900,
      liked: false
    },
    {
      id: 'beef-chew',
      code: 'DF-BF002',
      qrCodes: ['DF-BF002'],
      name: '소고기 힘줄(아킬레스) 츄',
      ingredient: '소고기 100%',
      texture: '단단·오래 씹는 식감',
      shortMeta: 'DF-BF002 · 소고기 100% · 단단·오래 씹는',
      shortDesc: '오래 씹으며 스트레스 해소',
      image: 'assets/snack-beef-chew.webp',
      realPhoto: 'assets/snacks/snack-beef-chew.webp',
      waliId: 'beef',
      priceSampler: 5400,
      priceFull: 13900,
      liked: false
    },
    // 4. 연어 (연어왈이)
    {
      id: 'salmon-cube',
      code: 'DF-SM001',
      qrCodes: ['DF-SM001'],
      name: '연어 동결건조 큐브',
      ingredient: '연어 100%',
      texture: '바삭 식감',
      shortMeta: 'DF-SM001 · 연어 100% · 바삭',
      shortDesc: '고소한 연어 향이 바삭!',
      image: 'assets/snack-salmon-cube.webp',
      realPhoto: 'assets/snacks/snack-salmon-cube.webp',
      waliId: 'salmon',
      priceSampler: 5200,
      priceFull: 13500,
      liked: false
    },
    {
      id: 'salmon-stick',
      code: 'DF-SM002',
      qrCodes: ['DF-SM002'],
      name: '연어껍질 츄(스틱)',
      ingredient: '연어 100%',
      texture: '오독·질깃 식감',
      shortMeta: 'DF-SM002 · 연어 100% · 오독·질깃',
      shortDesc: '오독오독 고소한 연어껍질',
      image: 'assets/snack-salmon-stick.webp',
      realPhoto: 'assets/snacks/snack-salmon-stick.webp',
      waliId: 'salmon',
      priceSampler: 5200,
      priceFull: 13500,
      liked: false
    },
    // 5. 황태 (황태왈이)
    {
      id: 'pollack-cube',
      code: 'DF-PL001',
      qrCodes: ['DF-PL001'],
      name: '황태 동결건조 큐브',
      ingredient: '황태 100%',
      texture: '바삭 식감',
      shortMeta: 'DF-PL001 · 황태 100% · 바삭',
      shortDesc: '담백하고 바삭한 황태 큐브',
      image: 'assets/snack-pollack-cube.webp',
      realPhoto: 'assets/snacks/snack-pollack-cube.webp',
      waliId: 'pollack',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    {
      id: 'pollack-stick',
      code: 'DF-PL002',
      qrCodes: ['DF-PL002'],
      name: '황태채 / 황태 스틱',
      ingredient: '황태 100%',
      texture: '쫄깃·찢어먹는 식감',
      shortMeta: 'DF-PL002 · 황태 100% · 쫄깃·찢어먹는',
      shortDesc: '결대로 찢어먹는 고소한 황태',
      image: 'assets/snack-pollack-stick.webp',
      realPhoto: 'assets/snacks/snack-pollack-stick.webp',
      waliId: 'pollack',
      priceSampler: 4900,
      priceFull: 12900,
      liked: false
    },
    // 6. 고구마 (구마왈이)
    {
      id: 'sweetpotato-chew',
      code: 'DF-SP001',
      qrCodes: ['DF-SP001'],
      name: '고구마 말랭이 스틱',
      ingredient: '고구마 100%',
      texture: '쫄깃 식감',
      shortMeta: 'DF-SP001 · 고구마 100% · 쫄깃',
      shortDesc: '달콤하고 쫄깃한 고구마 스틱',
      image: 'assets/snack-sweetpotato-chew.png',
      realPhoto: 'assets/snacks/snack-sweetpotato-stick.webp',
      waliId: 'sweetpotato',
      priceSampler: 4900,
      priceFull: 11900,
      liked: false
    },
    {
      id: 'sweetpotato-chip',
      code: 'DF-SP002',
      qrCodes: ['DF-SP002'],
      name: '고구마 건조 칩',
      ingredient: '고구마 100%',
      texture: '바삭·오독 식감',
      shortMeta: 'DF-SP002 · 고구마 100% · 바삭·오독',
      shortDesc: '3초 킁킁 후 남김없이!',
      image: 'assets/snack-sweetpotato-chip.png',
      realPhoto: 'assets/snacks/snack-sweetpotato-chip.webp',
      waliId: 'sweetpotato',
      priceSampler: 4900,
      priceFull: 11900,
      liked: false
    }
  ];

  const DEFAULT_CART = [];

  const DEFAULT_ADDRESS = {
    recipient: '왈이 보호자',
    phone: '010-1234-5678',
    address: '서울시 성동구 연무장길 45, 3층 (디어퍼스트)',
    memo: '문 앞에 놓아주세요 (왈이가 짖을 수 있어요)'
  };

  const DEFAULT_LOGS = [];

  const DEFAULT_PETS = [
    { id: 'wali', name: '왈이', breed: '믹스견 · 3살', weight: '6.2kg', avatar: '' },
    { id: 'dodam', name: '도담이', breed: '진도 믹스 · 5살', weight: '11.4kg', avatar: '' }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.walis) && Array.isArray(parsed.logs)) {
          if (!Array.isArray(parsed.cart)) {
            parsed.cart = [];
          } else {
            parsed.cart = parsed.cart.filter(c => c.id !== 'cart-1' && c.id !== 'cart-2');
          }
          if (!parsed.address) parsed.address = clone(DEFAULT_ADDRESS);
          if (Array.isArray(parsed.pets)) {
            parsed.pets.forEach(p => {
              if (p.id === 'bory' || p.name === '보리') {
                p.id = 'dodam';
                p.name = '도담이';
                p.breed = '진도 믹스 · 5살';
              } else if (p.id === 'dodam' && p.breed === '진도 믹스 · 2살') {
                p.breed = '진도 믹스 · 5살';
              }
            });
            if (parsed.activePetId === 'bory') parsed.activePetId = 'dodam';
          }
          if (Array.isArray(parsed.walis)) {
            parsed.walis.forEach(w => {
              const def = DEFAULT_WALIS.find(d => d.id === w.id);
              if (def) {
                w.image = def.image;
                w.avatar = def.avatar;
                if (def.detailImage) w.detailImage = def.detailImage;
              }
            });
          }
          if (Array.isArray(parsed.snacks)) {
            parsed.snacks.forEach(s => {
              const def = DEFAULT_SNACKS.find(d => d.id === s.id);
              if (def) {
                s.image = def.image;
                s.realPhoto = def.realPhoto;
              }
            });
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('localStorage load failed, using default state', e);
    }
    return {
      activePetId: 'wali',
      pets: clone(DEFAULT_PETS),
      walis: clone(DEFAULT_WALIS),
      snacks: clone(DEFAULT_SNACKS),
      logs: clone(DEFAULT_LOGS),
      cart: clone(DEFAULT_CART),
      address: clone(DEFAULT_ADDRESS)
    };
  }

  const state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage save failed', e);
    }
  }

  function computePreferenceFromLogs(logs) {
    if (!logs || logs.length === 0) {
      return {
        count: 0,
        scorePct: 0,
        taste5: 0,
        attitude5: 0,
        repurchase5: 0,
        finishRate: 0,
        immediateRate: 0,
        hasWarning: false,
        warningCount: 0,
        badge: '미경험',
        badgeTone: 'cream'
      };
    }

    let tasteSum = 0;
    let attSum = 0;
    let finishCount = 0;
    let immediateCount = 0;
    let warningCount = 0;

    logs.forEach(l => {
      if (l.taste === '다 먹었어요') {
        tasteSum += 5;
        finishCount += 1;
      } else if (l.taste === '조금 남겼어요') {
        tasteSum += 3;
      } else {
        tasteSum += 1;
      }

      if (l.attitude === '냄새 맡고 바로 먹음') {
        attSum += 5;
        immediateCount += 1;
      } else if (l.attitude === '천천히 살펴보기만 함') {
        attSum += 3;
      } else {
        attSum += 1;
      }

      if (l.safe === false) {
        warningCount += 1;
      }
    });

    const n = logs.length;
    const tasteAvg = tasteSum / n;
    const attAvg = attSum / n;
    const safeFactor = warningCount > 0 ? 0.45 : 1;
    const scorePct = Math.round(((tasteAvg * 0.65 + attAvg * 0.35) / 5) * 100 * safeFactor);
    const taste5 = Math.max(1, Math.round(tasteAvg));
    const attitude5 = Math.max(1, Math.round(attAvg));
    const repurchase5 = warningCount > 0 ? 1 : Math.max(1, Math.round((tasteAvg + attAvg) / 2));

    let badge = '잘 먹어요';
    let badgeTone = 'blue';
    if (warningCount > 0) {
      badge = '이상 반응 주의';
      badgeTone = 'danger';
    } else if (scorePct >= 85) {
      badge = '최애 간식';
      badgeTone = 'yellow';
    } else if (scorePct >= 60) {
      badge = '잘 먹어요';
      badgeTone = 'blue';
    } else {
      badge = '호불호 있음';
      badgeTone = 'cream';
    }

    return {
      count: n,
      scorePct,
      taste5,
      attitude5,
      repurchase5,
      finishRate: Math.round((finishCount / n) * 100),
      immediateRate: Math.round((immediateCount / n) * 100),
      hasWarning: warningCount > 0,
      warningCount,
      badge,
      badgeTone
    };
  }

  const Store = {
    getState() {
      return state;
    },

    getActivePet() {
      return state.pets.find(p => p.id === state.activePetId) || state.pets[0];
    },

    setActivePet(petId) {
      state.activePetId = petId;
      saveState();
    },

    addPet(name, breed, avatar) {
      const id = 'pet-' + Date.now();
      state.pets.push({ id, name, breed: breed || '사랑스러운 반려견', weight: '', avatar: avatar || '' });
      state.activePetId = id;
      saveState();
      return id;
    },

    updatePetAvatar(petId, avatarDataUrl) {
      const p = state.pets.find(item => item.id === petId);
      if (!p) return false;
      p.avatar = avatarDataUrl || '';
      saveState();
      return true;
    },

    updatePet(petId, updates) {
      const p = state.pets.find(item => item.id === petId);
      if (!p) return false;
      if (updates && typeof updates.name === 'string' && updates.name.trim()) {
        p.name = updates.name.trim();
      }
      if (updates && typeof updates.breed === 'string') {
        p.breed = updates.breed.trim() || '사랑스러운 반려견';
      }
      if (updates && typeof updates.weight === 'string') {
        p.weight = updates.weight.trim();
      }
      saveState();
      return true;
    },

    deletePet(petId) {
      if (state.pets.length <= 1) {
        return { ok: false, reason: 'last' };
      }
      const idx = state.pets.findIndex(item => item.id === petId);
      if (idx === -1) {
        return { ok: false, reason: 'not_found' };
      }
      const [removed] = state.pets.splice(idx, 1);
      if (state.activePetId === petId) {
        state.activePetId = state.pets[0].id;
      }
      saveState();
      return { ok: true, removed };
    },

    getWalis() {
      return state.walis;
    },

    getSpecialMixWalis() {
      return SPECIAL_MIX_WALIS;
    },

    getWali(id) {
      return state.walis.find(w => w.id === id) || state.walis[0];
    },

    toggleWaliLike(id) {
      const w = this.getWali(id);
      if (!w) return false;
      w.liked = !w.liked;
      saveState();
      return w.liked;
    },

    setWaliStat(waliId, key, value) {
      const w = this.getWali(waliId);
      if (!w) return;
      if (!w.customStats) w.customStats = {};
      w.customStats[key] = Math.max(1, Math.min(5, Number(value)));
      saveState();
    },

    getCollectedCount() {
      return state.walis.filter(w => w.collected).length;
    },

    getSnacks() {
      return state.snacks;
    },

    getSnack(id) {
      return state.snacks.find(s => s.id === id) || state.snacks[0];
    },

    getSnacksByWali(waliId) {
      return state.snacks.filter(s => s.waliId === waliId);
    },

    toggleSnackLike(id) {
      const s = this.getSnack(id);
      if (!s) return false;
      s.liked = !s.liked;
      saveState();
      return s.liked;
    },

    findSnackByQR(rawText) {
      if (!rawText) return null;
      const cleaned = String(rawText).trim().toUpperCase();

      for (const snack of state.snacks) {
        if (snack.code.toUpperCase() === cleaned) return snack;
        if (snack.qrCodes && snack.qrCodes.some(c => cleaned.includes(c.toUpperCase()))) {
          return snack;
        }
        if (cleaned.includes(snack.id.toUpperCase()) || cleaned.includes(snack.name.toUpperCase())) {
          return snack;
        }
      }

      if (cleaned.includes('고구마') || cleaned.includes('SP')) return this.getSnack('sweetpotato-chip');
      if (cleaned.includes('오리') || cleaned.includes('DM')) return this.getSnack('duck-jerky');
      if (cleaned.includes('닭') || cleaned.includes('CB')) return this.getSnack('chicken-cube');
      if (cleaned.includes('연어') || cleaned.includes('SM')) return this.getSnack('salmon-cube');
      if (cleaned.includes('소고기') || cleaned.includes('BF')) return this.getSnack('beef-jerky');
      if (cleaned.includes('황태') || cleaned.includes('PL')) return this.getSnack('pollack-cube');

      return null;
    },

    getLogs() {
      return state.logs;
    },

    getLogsByDate(dateStr) {
      return state.logs.filter(l => l.date === dateStr);
    },

    getLogsByMonth(year, month) {
      const prefix = `${year}-${String(month).padStart(2, '0')}-`;
      return state.logs.filter(l => l.date.startsWith(prefix));
    },

    getLogsBySnack(snackId) {
      return state.logs
        .filter(l => l.snackId === snackId)
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getLogsByWali(waliId) {
      const snackIds = new Set(this.getSnacksByWali(waliId).map(s => s.id));
      return state.logs
        .filter(l => snackIds.has(l.snackId))
        .sort((a, b) => b.date.localeCompare(a.date));
    },

    getSnackPreference(snackId) {
      return computePreferenceFromLogs(this.getLogsBySnack(snackId));
    },

    getWaliPreference(waliId) {
      return computePreferenceFromLogs(this.getLogsByWali(waliId));
    },

    addLog({ date, snackId, taste, attitude, safe, allergySymptom, memo, photo }) {
      const isSafe = !!safe;
      const entry = {
        id: 'log-' + Date.now(),
        date,
        snackId,
        taste,
        attitude,
        safe: isSafe,
        allergySymptom: isSafe ? '' : (allergySymptom || '이상 반응 관찰됨'),
        memo: (memo || '').trim() || (isSafe ? attitude : `이상 반응: ${allergySymptom || '주의 필요'}`),
        photo: photo || null
      };
      state.logs.unshift(entry);

      const snack = this.getSnack(snackId);
      let unlockedWali = null;
      if (snack) {
        const wali = this.getWali(snack.waliId);
        if (wali && !wali.collected) {
          wali.collected = true;
          wali.quote = isSafe
            ? `"첫 ${wali.ingredient} 한 입에 변신!"`
            : `"${wali.ingredient}는 주의가 필요해요!"`;
          unlockedWali = wali;
        }
      }

      saveState();
      return { entry, unlockedWali };
    },

    // --- Cart & Checkout ---
    getCart() {
      return state.cart;
    },

    getCartCount() {
      return state.cart.reduce((sum, item) => sum + item.qty, 0);
    },

    addToCart({ snackId, sizeType = 'sampler', qty = 1, rebite = false }) {
      const snack = this.getSnack(snackId);
      if (!snack) return;
      const isFull = sizeType === 'full';
      const optionLabel = `${isFull ? '80g 본품' : '20g 샘플러'} · ${snack.texture.replace(' 식감', '')}`;
      const unitPrice = isFull ? (snack.priceFull || 12900) : (snack.priceSampler || 4900);

      const existing = state.cart.find(c => c.snackId === snackId && c.optionLabel === optionLabel);
      if (existing) {
        existing.qty += qty;
        existing.selected = true;
      } else {
        state.cart.unshift({
          id: 'cart-' + Date.now(),
          snackId,
          optionLabel,
          unitPrice,
          qty,
          rebite,
          selected: true
        });
      }
      saveState();
    },

    toggleCartItem(cartId) {
      const item = state.cart.find(c => c.id === cartId);
      if (!item) return;
      item.selected = !item.selected;
      saveState();
    },

    toggleAllCart(checked) {
      state.cart.forEach(c => { c.selected = checked; });
      saveState();
    },

    updateCartQty(cartId, delta) {
      const item = state.cart.find(c => c.id === cartId);
      if (!item) return;
      item.qty = Math.max(1, item.qty + delta);
      saveState();
    },

    removeCartItem(cartId) {
      state.cart = state.cart.filter(c => c.id !== cartId);
      saveState();
    },

    removeSelectedCart() {
      state.cart = state.cart.filter(c => !c.selected);
      saveState();
    },

    getCartTotals() {
      const selectedItems = state.cart.filter(c => c.selected);
      const subtotal = selectedItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
      const shipping = subtotal === 0 || subtotal >= 30000 ? 0 : 3000;
      const total = subtotal + shipping;
      return {
        selectedItems,
        selectedCount: selectedItems.length,
        totalCount: state.cart.length,
        subtotal,
        shipping,
        total
      };
    },

    getAddress() {
      return state.address;
    },

    updateAddress(patch) {
      state.address = Object.assign({}, state.address, patch);
      saveState();
    },

    completeCheckout() {
      state.cart = state.cart.filter(c => !c.selected);
      saveState();
    },

    resetDemo() {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  };

  window.DearFirstStore = Store;
})(window);
