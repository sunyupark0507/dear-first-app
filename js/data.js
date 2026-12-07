/* ==========================================================================
   DEAR FIRST v3 — Data Store & localStorage Persistence
   ========================================================================== */

(function (window) {
  const STORAGE_KEY = 'dear_first_v3_state_v4';

  const DEFAULT_WALIS = [
    {
      id: 'sweetpotato',
      num: '01',
      num3: '#001',
      name: '구마왈이',
      ingredient: '고구마',
      tags: ['고구마 100%', '바삭·오독'],
      meta: '고구마 100% · 바삭·오독',
      quote: '"고구마 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-sweetpotato.png',
      avatar: 'assets/wali-sweetpotato.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '바삭함 선호', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
    },
    {
      id: 'duck',
      num: '02',
      num3: '#002',
      name: '오리왈이',
      ingredient: '오리안심',
      tags: ['오리안심 100%', '말랑·촉촉'],
      meta: '오리안심 100% · 말랑·촉촉',
      quote: '"오리안심 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-duck.png',
      avatar: 'assets/wali-duck.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '촉촉함 선호', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
    },
    {
      id: 'chicken',
      num: '03',
      num3: '#003',
      name: '꼬꼬왈이',
      ingredient: '닭가슴살',
      tags: ['닭가슴살 100%', '담백·부드러움'],
      meta: '닭가슴살 100% · 담백·부드러움',
      quote: '"닭가슴살 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-chicken.png',
      avatar: 'assets/wali-chicken.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '부드러움 선호', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
    },
    {
      id: 'salmon',
      num: '04',
      num3: '#004',
      name: '연어왈이',
      ingredient: '연어',
      tags: ['연어 100%', '고소·촉촉'],
      meta: '연어 100% · 고소·촉촉',
      quote: '"연어 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-salmon.png',
      avatar: 'assets/wali-salmon.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '향 선호도', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
    },
    {
      id: 'beef',
      num: '05',
      num3: '#005',
      name: '음메왈이',
      ingredient: '소고기',
      tags: ['소고기 100%', '진한 육향'],
      meta: '소고기 100% · 진한 육향',
      quote: '"소고기 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-beef.png',
      avatar: 'assets/wali-beef.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '식감 선호', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
    },
    {
      id: 'pollack',
      num: '06',
      num3: '#006',
      name: '황태왈이',
      ingredient: '황태',
      tags: ['황태 100%', '바삭·고소'],
      meta: '황태 100% · 바삭·고소',
      quote: '"황태 첫 입을 기록하면 변신해요!"',
      image: 'assets/wali-pollack.png',
      avatar: 'assets/wali-pollack.png',
      collected: false,
      liked: false,
      stats: [
        { label: '기호도', value: 0, color: 'yellow' },
        { label: '바삭함 선호', value: 0, color: 'yellow' },
        { label: '재급여 의사', value: 0, color: 'blue' }
      ]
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
      image: 'assets/snack-sweetpotato-chip.png',
      waliId: 'chicken',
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
      image: 'assets/snack-duck-jerky.png',
      waliId: 'chicken',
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
      image: 'assets/snack-sweetpotato-chip.png',
      waliId: 'duck',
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
      waliId: 'duck',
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
      image: 'assets/snack-duck-jerky.png',
      waliId: 'beef',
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
      image: 'assets/snack-sweetpotato-chew.png',
      waliId: 'beef',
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
      image: 'assets/snack-sweetpotato-chip.png',
      waliId: 'salmon',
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
      image: 'assets/snack-sweetpotato-chew.png',
      waliId: 'salmon',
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
      image: 'assets/snack-sweetpotato-chip.png',
      waliId: 'pollack',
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
      image: 'assets/snack-sweetpotato-chew.png',
      waliId: 'pollack',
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
      waliId: 'sweetpotato',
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
      waliId: 'sweetpotato',
      liked: false
    }
  ];

  const DEFAULT_LOGS = [];

  const DEFAULT_PETS = [
    { id: 'wali', name: '왈이', breed: '믹스견 · 3살', weight: '6.2kg' },
    { id: 'bory', name: '보리', breed: '말티푸 · 2살', weight: '4.1kg' }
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
      logs: clone(DEFAULT_LOGS)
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

    addPet(name, breed) {
      const id = 'pet-' + Date.now();
      state.pets.push({ id, name, breed: breed || '사랑스러운 반려견', weight: '' });
      state.activePetId = id;
      saveState();
      return id;
    },

    getWalis() {
      return state.walis;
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

      // Direct match on qrCodes or product code
      for (const snack of state.snacks) {
        if (snack.code.toUpperCase() === cleaned) return snack;
        if (snack.qrCodes && snack.qrCodes.some(c => cleaned.includes(c.toUpperCase()))) {
          return snack;
        }
        if (cleaned.includes(snack.id.toUpperCase()) || cleaned.includes(snack.name.toUpperCase())) {
          return snack;
        }
      }

      // Keyword heuristics for Korean/English QR contents
      if (cleaned.includes('고구마') || cleaned.includes('SP')) {
        return this.getSnack('sweetpotato-chip');
      }
      if (cleaned.includes('오리') || cleaned.includes('DM')) {
        return this.getSnack('duck-jerky');
      }
      if (cleaned.includes('닭') || cleaned.includes('CB')) {
        return this.getSnack('chicken-cube');
      }
      if (cleaned.includes('연어') || cleaned.includes('SM')) {
        return this.getSnack('salmon-cube');
      }
      if (cleaned.includes('소고기') || cleaned.includes('BF')) {
        return this.getSnack('beef-jerky');
      }
      if (cleaned.includes('황태') || cleaned.includes('PL')) {
        return this.getSnack('pollack-cube');
      }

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

    addLog({ date, snackId, taste, attitude, safe, memo, photo }) {
      const entry = {
        id: 'log-' + Date.now(),
        date,
        snackId,
        taste,
        attitude,
        safe: !!safe,
        memo: (memo || '').trim() || `${attitude}`,
        photo: photo || null
      };
      state.logs.unshift(entry);

      // Check if this unlocks a Wali character!
      const snack = this.getSnack(snackId);
      let unlockedWali = null;
      if (snack) {
        const wali = this.getWali(snack.waliId);
        if (wali && !wali.collected) {
          wali.collected = true;
          wali.quote = `"첫 ${wali.ingredient} 한 입에 변신!"`;
          wali.stats = [
            { label: '기호도', value: taste === '다 먹었어요' ? 5 : taste === '조금 남겼어요' ? 3 : 1, color: 'yellow' },
            { label: '식감 선호', value: 4, color: 'yellow' },
            { label: '재급여 의사', value: safe ? 5 : 2, color: 'blue' }
          ];
          unlockedWali = wali;
        }
      }

      saveState();
      return { entry, unlockedWali };
    },

    resetDemo() {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  };

  window.DearFirstStore = Store;
})(window);
