/* ==========================================================================
   DEAR FIRST v3 — Interactive Mobile App SPA
   All 7 Figma v3 Soft Rounded Screens + Real Camera QR Flow
   ========================================================================== */

(function (window, document) {
  const Store = window.DearFirstStore;
  const QR = window.DearFirstQR;

  const MONTH_NAMES = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
  ];
  const DOW_KR = ['일', '월', '화', '수', '목', '금', '토'];
  const DOW_FULL_KR = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  function toDateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayStr() {
    return toDateStr(new Date());
  }

  const TODAY_OBJ = new Date();
  const TODAY_STR = toDateStr(TODAY_OBJ);

  // App UI State
  const ui = {
    route: 'home',         // home | calendar | record | dex | dex-detail | snack-detail | qr | cart | checkout
    history: [],
    transition: 'none',    // none | push | pop | modal | tab
    calSlideDir: '',       // '' | next | prev
    calView: 'calendar',   // 'calendar' | 'archive'
    calYear: TODAY_OBJ.getFullYear(),
    calMonth: TODAY_OBJ.getMonth() + 1, // 1-12
    selectedDate: TODAY_STR,
    dexIndex: 0,
    activeWaliId: 'sweetpotato',
    dexDetailTab: 'stats', // stats | snacks | logs
    activeSnackId: 'sweetpotato-chip',
    snackFilter: '전체',
    snackFromTab: false,
    paymentMethod: '카카오페이',
    recordForm: {
      date: TODAY_STR,
      snackId: 'sweetpotato-chip',
      taste: '다 먹었어요',
      attitude: '냄새 맡고 바로 먹음',
      safe: true,
      allergySymptom: '',
      allergyCustom: '',
      memo: '',
      photo: null
    }
  };

  const screenRoot = document.getElementById('screenRoot');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const bottomDockWrap = document.getElementById('bottomDockWrap');
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const sheetContainer = document.getElementById('sheetContainer');
  const appToast = document.getElementById('appToast');

  let toastTimer = null;

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------
  function showToast(msg) {
    appToast.textContent = msg;
    appToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      appToast.classList.remove('is-visible');
    }, 2400);
  }

  function parseDate(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateDot(dateStr) {
    const [y, m, d] = dateStr.split('-');
    const dow = DOW_KR[parseDate(dateStr).getDay()];
    return `${y}.${m}.${d} (${dow})`;
  }

  function formatMonthDay(dateStr) {
    const [, m, d] = dateStr.split('-').map(Number);
    return `${m}월 ${d}일`;
  }

  function formatShortMD(dateStr) {
    const [, m, d] = dateStr.split('-');
    return `${m}.${d}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const ARROW_L = `<img class="icon-arrow" src="assets/icon-arrow-left.png" alt="이전" />`;
  const ARROW_R = `<img class="icon-arrow icon-arrow--right" src="assets/icon-arrow-left.png" alt="" />`;
  const ARROW_R_SM = `<img class="icon-arrow icon-arrow--sm icon-arrow--right" src="assets/icon-arrow-left.png" alt="" />`;
  const PLUS_ICON = `<img class="icon-plus" src="assets/icon-plus.png" alt="추가" />`;
  const PLUS_SM = `<img class="icon-plus icon-plus--sm" src="assets/icon-plus.png" alt="" />`;
  const WARN_ICON = `<svg class="icon-svg icon-svg--warn" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.75L14.5 13.25H1.5L8 1.75Z" fill="#E53935" stroke="#E53935" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 6.2V9.3" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="11.4" r="0.9" fill="#FFFFFF"/></svg>`;
  const MED_CROSS_ICON = `<svg class="icon-svg icon-svg--cross" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="6" y="1.5" width="4" height="13" rx="1.4" fill="#D32F2F"/><rect x="1.5" y="6" width="13" height="4" rx="1.4" fill="#D32F2F"/></svg>`;
  const VET_ICON = `<svg class="icon-svg icon-svg--vet" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="3.5" fill="#D32F2F"/><rect x="6.75" y="4" width="2.5" height="8" rx="0.8" fill="#FFFFFF"/><rect x="4" y="6.75" width="8" height="2.5" rx="0.8" fill="#FFFFFF"/></svg>`;
  const DEFAULT_PET_AVATAR = 'assets/app-icon-192.png?v=9';
  const PET_ICON = `<img class="pet-avatar-btn__img" src="${DEFAULT_PET_AVATAR}" alt="왈이 기본 프로필" />`;
  const CAMERA_SM_ICON = `<svg class="icon-svg" width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.2 5.2C2.2 4.3 2.9 3.6 3.8 3.6H5.1L5.9 2.4C6.1 2.1 6.5 1.9 6.9 1.9H9.1C9.5 1.9 9.9 2.1 10.1 2.4L10.9 3.6H12.2C13.1 3.6 13.8 4.3 13.8 5.2V11.8C13.8 12.7 13.1 13.4 12.2 13.4H3.8C2.9 13.4 2.2 12.7 2.2 11.8V5.2Z" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8.4" r="2.2" stroke="currentColor" stroke-width="1.4"/></svg>`;
  const EDIT_SM_ICON = `<svg class="icon-svg" width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M11.2 2.4L13.6 4.8L5.6 12.8L2.6 13.4L3.2 10.4L11.2 2.4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;

  function formatWon(num) {
    return `${Number(num || 0).toLocaleString('ko-KR')}원`;
  }

  function renderCartIconBtn(id) {
    const count = Store.getCart().length;
    return `
      <button type="button" class="circle-btn circle-btn--cream cart-icon-btn" id="${id}" aria-label="장바구니">
        <img src="assets/icon-cart.png" alt="장바구니" />
        ${count > 0 ? `<span class="cart-icon-badge">${count}</span>` : ''}
      </button>
    `;
  }

  function renderHomeIconBtn(variant = 'cream') {
    const cls = variant === 'white'
      ? 'circle-btn circle-btn--white'
      : variant === 'cream-38'
        ? 'circle-btn circle-btn--38 circle-btn--cream'
        : 'circle-btn circle-btn--cream';
    return `
      <button type="button" class="${cls} home-icon-btn" data-go-home aria-label="홈으로" title="홈으로">
        <img src="assets/tab-home-active.svg" alt="홈" width="18" height="18" />
      </button>
    `;
  }

  function compressImageFile(file, maxDim = 540, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * ratio));
          const h = Math.max(1, Math.round(img.height * ratio));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const cx = c.getContext('2d');
          cx.drawImage(img, 0, 0, w, h);
          try {
            resolve(c.toDataURL('image/jpeg', quality));
          } catch (e) {
            resolve(reader.result);
          }
        };
        img.onerror = () => resolve(reader.result);
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('사진을 읽지 못했어요.'));
      reader.readAsDataURL(file);
    });
  }

  function openPhotoPreview(src, caption) {
    if (!src) return;
    openSheet(`
      <h3 class="sheet-title">기록 사진</h3>
      <p class="sheet-sub">${escapeHtml(caption || '첨부된 간식 반응 사진')}</p>
      <div style="border-radius:22px; overflow:hidden; background:var(--bg-cream); margin-bottom:14px;">
        <img src="${src}" alt="기록 사진" style="width:100%; max-height:360px; object-fit:contain; display:block;" />
      </div>
      <button type="button" class="primary-cta" id="closePhotoPreviewBtn">닫기</button>
    `, container => {
      container.querySelector('#closePhotoPreviewBtn').addEventListener('click', closeSheet);
    });
  }

  // --------------------------------------------------------------------------
  // Navigation & Sheets
  // --------------------------------------------------------------------------
  function navigate(route, opts = {}) {
    const prevRoute = ui.route;
    if (ui.route === 'qr' && route !== 'qr') {
      QR.stop();
    }
    closeSheet();

    if (!opts.replace && ui.route !== route) {
      ui.history.push({
        route: ui.route,
        activeWaliId: ui.activeWaliId,
        activeSnackId: ui.activeSnackId,
        snackFromTab: ui.snackFromTab
      });
    }

    ui.route = route;
    if (opts.date) {
      ui.selectedDate = opts.date;
      const d = parseDate(opts.date);
      ui.calYear = d.getFullYear();
      ui.calMonth = d.getMonth() + 1;
    }
    if (opts.waliId) ui.activeWaliId = opts.waliId;
    if (typeof opts.dexIndex === 'number') ui.dexIndex = opts.dexIndex;
    if (opts.snackId) ui.activeSnackId = opts.snackId;
    if (typeof opts.snackFromTab === 'boolean') ui.snackFromTab = opts.snackFromTab;

    if (route === 'record') {
      ui.recordForm = {
        date: opts.date || ui.selectedDate || getTodayStr(),
        snackId: opts.snackId || ui.activeSnackId || 'sweetpotato-chip',
        taste: '다 먹었어요',
        attitude: '냄새 맡고 바로 먹음',
        safe: true,
        allergySymptom: '',
      allergyCustom: '',
        memo: '',
        photo: null
      };
    }

    if (route === 'dex-detail') {
      ui.dexDetailTab = 'stats';
    }

    const TAB_ORDER = ['home', 'calendar', 'dex', 'snacks'];
    const prevTabIdx = TAB_ORDER.indexOf(prevRoute);
    const nextTabIdx = TAB_ORDER.indexOf(route);

    if (opts.transition) {
      ui.transition = opts.transition;
    } else if (route === 'qr' || route === 'record') {
      ui.transition = 'modal';
    } else if (opts.replace) {
      if (prevRoute === route) {
        ui.transition = 'none';
      } else if (prevTabIdx !== -1 && nextTabIdx !== -1) {
        ui.transition = nextTabIdx > prevTabIdx ? 'tab-next' : 'tab-prev';
      } else {
        ui.transition = 'pop';
      }
    } else {
      ui.transition = 'push';
    }

    render();
    screenRoot.scrollTop = 0;
  }

  function goBack() {
    if (ui.route === 'qr') {
      QR.stop();
    }
    closeSheet();
    const prev = ui.history.pop();
    if (prev) {
      ui.route = prev.route;
      ui.activeWaliId = prev.activeWaliId;
      ui.activeSnackId = prev.activeSnackId;
      ui.snackFromTab = prev.snackFromTab;
    } else {
      ui.route = 'home';
    }
    ui.transition = 'pop';
    render();
    screenRoot.scrollTop = 0;
  }

  function openSheet(html, onBind) {
    sheetContainer.innerHTML = `<div class="sheet-handle"></div>${html}`;
    sheetBackdrop.hidden = false;
    sheetContainer.hidden = false;
    if (typeof onBind === 'function') onBind(sheetContainer);
  }

  function closeSheet() {
    sheetBackdrop.hidden = true;
    sheetContainer.hidden = true;
    sheetContainer.innerHTML = '';
  }

  sheetBackdrop.addEventListener('click', closeSheet);

  // --------------------------------------------------------------------------
  // Bottom Dock State
  // --------------------------------------------------------------------------
  function syncChrome() {
    const showDock = ['home', 'calendar', 'dex', 'snacks'].includes(ui.route);
    bottomDockWrap.hidden = !showDock;

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', ui.route === 'dex-detail' ? '#FFF099' : '#FFFFFF');
    }

    const activeTab = ui.route === 'snacks' ? 'snack' : ui.route;
    document.querySelectorAll('.dock-tab').forEach(btn => {
      const isAct = btn.dataset.tab === activeTab;
      btn.classList.toggle('is-active', isAct);
      const icon = btn.querySelector('.dock-tab__icon');
      if (icon) {
        icon.src = isAct ? icon.dataset.activeSrc : icon.dataset.inactiveSrc;
      }
    });

    const camBtn = document.getElementById('dockCameraBtn');
    if (camBtn) {
      camBtn.classList.toggle('is-active', ui.route === 'qr');
    }
  }

  // Bind Dock Buttons once
  document.querySelectorAll('.dock-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      ui.history = [];
      if (tab === 'snack') {
        navigate('snacks', { snackFromTab: false, replace: true });
      } else {
        navigate(tab, { snackFromTab: false, replace: true });
      }
    });
  });

  document.getElementById('dockCameraBtn').addEventListener('click', () => {
    navigate('qr');
  });

  screenRoot.addEventListener('click', e => {
    if (e.target.closest('[data-go-home]')) {
      ui.history = [];
      navigate('home', { snackFromTab: false, replace: true });
    }
  });

  // --------------------------------------------------------------------------
  // 01 HOME SCREEN
  // --------------------------------------------------------------------------
  function renderHome() {
    const pet = Store.getActivePet();
    const walis = Store.getWalis();
    const collected = Store.getCollectedCount();
    const logs = Store.getLogs();
    const latestLog = logs[0];
    const latestSnack = latestLog ? Store.getSnack(latestLog.snackId) : Store.getSnack('sweetpotato-chip');
    const recommendSnack = Store.getSnack('duck-jerky');

    // Dynamic weekly strip: real Mon–Sun week containing today
    const now = new Date();
    const todayStr = toDateStr(now);
    const todayDowMon0 = (now.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayDowMon0);
    const weekLabels = ['월', '화', '수', '목', '금', '토', '일'];
    const weekDates = weekLabels.map((dow, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const ds = toDateStr(d);
      return { dow, day: d.getDate(), date: ds, isToday: ds === todayStr };
    });

    const weekHtml = weekDates.map(w => {
      const hasLog = Store.getLogsByDate(w.date).length > 0;
      const cls = ['week-day'];
      if (w.isToday) cls.push('is-today');
      else if (hasLog) cls.push('has-log');
      return `
        <button type="button" class="${cls.join(' ')}" data-home-date="${w.date}">
          <span class="week-day__dow">${w.dow}</span>
          <span class="week-day__circle">${w.day}</span>
        </button>
      `;
    }).join('');

    const todayLogs = Store.getLogsByDate(todayStr);
    const latestTodayLog = todayLogs[0];
    const latestTodaySnack = latestTodayLog ? Store.getSnack(latestTodayLog.snackId) : null;
    const latestTodayWali = latestTodaySnack ? Store.getWali(latestTodaySnack.waliId) : null;

    const latestLogWali = latestLog ? Store.getWali(latestSnack.waliId) : null;
    const newestWali = latestLogWali && latestLogWali.collected
      ? latestLogWali
      : walis.find(w => w.collected);
    const heroPillText = newestWali ? `${newestWali.name} 수집!` : 'QR 찍고 첫 변신!';
    const recentBadgeHtml = latestLog
      ? `${escapeHtml(formatShortMD(latestLog.date))} ${latestLog.safe === false ? `${WARN_ICON} 주의` : (latestLog.taste === '다 먹었어요' ? '완식' : '기록')}`
      : '첫 도전';
    const recentDescText = latestLog
      ? `${latestLogWali ? `${latestLogWali.name} · ` : ''}${latestLog.memo}`
      : 'QR 스캔 후 첫 반응을 남겨요';

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--home">
        <div class="home-top-group">
          <div class="top-bar">
            <img class="brand-logo" src="assets/logo-dearfirst.png?v=50" alt="DEAR FIRST" />
            <div class="top-actions">
              ${renderCartIconBtn('homeCartBtn')}
              <button type="button" class="pill pill--cream" id="homeQrBtn">QR 스캔</button>
              <button type="button" class="pill pill--yellow pet-pill-btn" id="homePetBtn"><img class="pet-pill-avatar" src="${pet.avatar || DEFAULT_PET_AVATAR}" alt="" /><span>${escapeHtml(pet.name)} ▾</span></button>
            </div>
          </div>

          <h1 class="display-title home-greeting">${escapeHtml(pet.name)}의 취향 공간</h1>
        </div>

        <div class="weekly-strip">${weekHtml}</div>

        <section class="home-section">
          <div class="section-header">
            <h2 class="section-header__title">${escapeHtml(pet.name)}의 첫 입 탐험</h2>
          </div>

          <div class="hero-peek-row">
            <button type="button" class="hero-wali-card" id="homeHeroWali">
              <div class="hero-wali-card__copy">
                <p class="hero-wali-card__title">발견한 재료 ${collected} / ${walis.length}종</p>
                <p class="hero-wali-card__sub">카드를 넘겨 변신한 왈이를 만나보세요</p>
              </div>
              <img class="hero-wali-card__art" src="assets/wali-basic.png" alt="기본 왈이" />
              <div class="hero-wali-card__foot">
                <span class="pill pill--white pill--sm">${escapeHtml(heroPillText)}</span>
                <span class="circle-btn circle-btn--30 circle-btn--white">${ARROW_R_SM}</span>
              </div>
            </button>

            <button type="button" class="hero-peek-log" id="homeQuickLog">
              <span class="circle-btn circle-btn--32 circle-btn--white">${PLUS_ICON}</span>
              <span class="hero-peek-log__label">오늘<br>기록</span>
              <span class="hero-peek-log__date">${formatShortMD(todayStr)}</span>
            </button>
          </div>
        </section>

        <section class="home-section">
          <div class="section-header">
            <h2 class="section-header__title">최근 기록 &amp; 추천 간식</h2>
            <button type="button" class="section-header__link" id="homeGoSnacks">구매 ${ARROW_R_SM}</button>
          </div>

          <div class="bento-grid">
            <button type="button" class="bento-card bento-card--cream" id="homeRecentSnack">
              <div class="bento-card__top">
                <span class="pill ${latestLog && latestLog.safe === false ? 'pill--danger' : 'pill--white'} pill--xs" style="display:inline-flex; align-items:center; gap:3px;">${recentBadgeHtml}</span>
                <div class="bento-thumb">
                  <img src="${latestSnack.image}" alt="${escapeHtml(latestSnack.name)}" />
                </div>
              </div>
              <div>
                <p class="bento-card__name">${escapeHtml(latestSnack.name)}</p>
                <p class="bento-card__desc">${escapeHtml(recentDescText)}</p>
              </div>
              <div class="bento-card__foot">
                <span>${latestLog ? '기록 보기' : '살펴보기'}</span>
                <span>${ARROW_R_SM}</span>
              </div>
            </button>

            <button type="button" class="bento-card bento-card--blue" id="homeRecSnack">
              <div class="bento-card__top">
                <span class="pill pill--white pill--xs">새로운 맛</span>
                <div class="bento-thumb">
                  <img src="${recommendSnack.image}" alt="${escapeHtml(recommendSnack.name)}" />
                </div>
              </div>
              <div>
                <p class="bento-card__name">${escapeHtml(recommendSnack.name)}</p>
                <p class="bento-card__desc">${escapeHtml(recommendSnack.shortDesc)}</p>
              </div>
              <div class="bento-card__foot">
                <span>살펴보기</span>
                <span>${ARROW_R_SM}</span>
              </div>
            </button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('homeCartBtn').addEventListener('click', () => navigate('cart'));
    document.getElementById('homeQrBtn').addEventListener('click', () => navigate('qr'));
    document.getElementById('homePetBtn').addEventListener('click', openPetSheet);
    document.getElementById('homeHeroWali').addEventListener('click', () => navigate('dex'));
    document.getElementById('homeQuickLog').addEventListener('click', () => navigate('record', { date: todayStr }));
    document.getElementById('homeGoSnacks').addEventListener('click', () => navigate('snacks'));
    document.getElementById('homeRecentSnack').addEventListener('click', () => navigate('snack-detail', { snackId: latestSnack.id, snackFromTab: false }));
    document.getElementById('homeRecSnack').addEventListener('click', () => navigate('snack-detail', { snackId: recommendSnack.id, snackFromTab: false }));

    screenRoot.querySelectorAll('[data-home-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('calendar', { date: btn.dataset.homeDate });
      });
    });
  }

  function openPetSheet() {
    const state = Store.getState();
    const active = Store.getActivePet();
    const listHtml = state.pets.map(p => {
      const subText = [p.breed, p.weight].filter(Boolean).join(' · ');
      return `
      <div class="pet-profile-row ${p.id === active.id ? 'is-active' : ''}">
        <label class="pet-avatar-btn" for="petPhotoInput_${p.id}" title="프로필 사진 변경">
          ${p.avatar
            ? `<img class="pet-avatar-btn__img" src="${p.avatar}" alt="${escapeHtml(p.name)}" />`
            : PET_ICON
          }
          <span class="pet-avatar-btn__badge">${CAMERA_SM_ICON}</span>
          <input type="file" id="petPhotoInput_${p.id}" data-pet-photo-input="${p.id}" accept="image/*" hidden />
        </label>
        <div style="flex:1; min-width:0;">
          <button type="button" class="pet-profile-row__main" data-pick-pet="${p.id}">
            <div class="log-row-card__info">
              <p class="log-row-card__title">${escapeHtml(p.name)}</p>
              <p class="log-row-card__sub">${escapeHtml(subText)}</p>
            </div>
            ${p.id === active.id ? '<span class="pill pill--white pill--xs">선택됨</span>' : ''}
          </button>
          <div class="pet-photo-actions">
            <button type="button" class="pet-photo-change-btn" data-edit-pet="${p.id}">
              ${EDIT_SM_ICON}
              <span>프로필 수정</span>
            </button>
            <label class="pet-photo-change-btn" for="petPhotoInput_${p.id}">
              ${CAMERA_SM_ICON}
              <span>${p.avatar ? '사진 변경' : '사진 등록'}</span>
            </label>
            ${p.avatar ? `<button type="button" class="pet-photo-reset-btn" data-reset-pet-photo="${p.id}">기본으로</button>` : ''}
            ${state.pets.length > 1 ? `<button type="button" class="pet-delete-btn" data-delete-pet="${p.id}">삭제</button>` : ''}
          </div>
        </div>
      </div>
    `;
    }).join('');

    openSheet(`
      <h3 class="sheet-title">반려견 프로필 관리</h3>
      <p class="sheet-sub">프로필 정보를 수정하거나 기록할 반려견을 선택하세요.</p>
      <div class="sheet-list">${listHtml}</div>
      <div style="margin-top:14px; display:flex; gap:8px;">
        <input type="text" class="qr-code-input" id="newPetNameInput" placeholder="새 반려견 이름 입력 (예: 두부)" style="background:var(--bg-cream);" />
        <button type="button" class="qr-register-btn" id="addPetSubmitBtn">추가</button>
      </div>
      <button type="button" class="cta-btn cta-btn--cream" id="resetDemoBtn" style="width:100%; margin-top:12px; font-size:11.5px;">도감 · 기록 모두 초기화</button>
    `, container => {
      container.querySelectorAll('[data-pick-pet]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.setActivePet(btn.dataset.pickPet);
          closeSheet();
          render();
          showToast(`${Store.getActivePet().name}의 공간으로 전환했어요!`);
        });
      });
      container.querySelectorAll('[data-edit-pet]').forEach(btn => {
        btn.addEventListener('click', () => {
          openPetEditSheet(btn.dataset.editPet);
        });
      });
      container.querySelectorAll('[data-pet-photo-input]').forEach(input => {
        input.addEventListener('change', async e => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const petId = input.dataset.petPhotoInput;
          try {
            const dataUrl = await compressImageFile(file, 260, 0.82);
            Store.updatePetAvatar(petId, dataUrl);
            render();
            openPetSheet();
            showToast('반려견 프로필 사진을 변경했어요!');
          } catch (err) {
            showToast('사진을 불러오지 못했어요.');
          }
        });
      });
      container.querySelectorAll('[data-reset-pet-photo]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.updatePetAvatar(btn.dataset.resetPetPhoto, '');
          render();
          openPetSheet();
          showToast('기본 프로필 아이콘으로 변경했어요.');
        });
      });
      container.querySelectorAll('[data-delete-pet]').forEach(btn => {
        btn.addEventListener('click', () => {
          openPetDeleteConfirmSheet(btn.dataset.deletePet);
        });
      });
      container.querySelector('#addPetSubmitBtn').addEventListener('click', () => {
        const val = container.querySelector('#newPetNameInput').value.trim();
        if (!val) return showToast('반려견 이름을 입력해 주세요.');
        Store.addPet(val);
        closeSheet();
        render();
        showToast(`${val} 프로필을 추가했어요!`);
      });
      container.querySelector('#resetDemoBtn').addEventListener('click', () => {
        Store.resetDemo();
      });
    });
  }

  function openPetDeleteConfirmSheet(petId) {
    const state = Store.getState();
    if (state.pets.length <= 1) {
      showToast('최소 1마리의 반려견 프로필이 필요해요.');
      return;
    }
    const pet = state.pets.find(p => p.id === petId);
    if (!pet) return openPetSheet();

    openSheet(`
      <h3 class="sheet-title">프로필을 삭제할까요?</h3>
      <p class="sheet-sub"><strong>${escapeHtml(pet.name)}</strong> 프로필을 목록에서 삭제합니다. 삭제 후에는 되돌릴 수 없어요.</p>
      <div class="cta-row-2" style="margin-top:16px;">
        <button type="button" class="cta-btn cta-btn--cream" id="cancelDeletePetBtn">취소</button>
        <button type="button" class="cta-btn cta-btn--danger" id="confirmDeletePetBtn">삭제하기</button>
      </div>
    `, container => {
      container.querySelector('#cancelDeletePetBtn').addEventListener('click', openPetSheet);
      container.querySelector('#confirmDeletePetBtn').addEventListener('click', () => {
        const res = Store.deletePet(petId);
        if (!res.ok) {
          showToast(res.reason === 'last' ? '최소 1마리의 반려견 프로필이 필요해요.' : '프로필을 찾을 수 없어요.');
          return openPetSheet();
        }
        render();
        openPetSheet();
        showToast(`${res.removed.name} 프로필을 삭제했어요.`);
      });
    });
  }

  function openPetEditSheet(petId) {
    const pet = Store.getState().pets.find(p => p.id === petId);
    if (!pet) return openPetSheet();

    openSheet(`
      <h3 class="sheet-title">반려견 프로필 수정</h3>
      <p class="sheet-sub">이름, 견종·나이, 몸무게와 프로필 사진을 수정할 수 있어요.</p>
      <div class="pet-edit-avatar-row">
        <label class="pet-avatar-btn" for="editPetPhotoInput" title="프로필 사진 변경">
          ${pet.avatar
            ? `<img class="pet-avatar-btn__img" src="${pet.avatar}" alt="${escapeHtml(pet.name)}" />`
            : PET_ICON
          }
          <span class="pet-avatar-btn__badge">${CAMERA_SM_ICON}</span>
          <input type="file" id="editPetPhotoInput" accept="image/*" hidden />
        </label>
        <div class="pet-photo-actions" style="margin-top:0;">
          <label class="pet-photo-change-btn" for="editPetPhotoInput">
            ${CAMERA_SM_ICON}
            <span>${pet.avatar ? '사진 변경' : '사진 등록'}</span>
          </label>
          ${pet.avatar ? `<button type="button" class="pet-photo-reset-btn" id="editPetPhotoResetBtn">기본으로</button>` : ''}
        </div>
      </div>
      <div class="pet-edit-fields">
        <label class="pet-edit-field">
          <span class="pet-edit-label">이름</span>
          <input type="text" class="qr-code-input" id="editPetName" value="${escapeHtml(pet.name)}" placeholder="예: 도담이" style="background:var(--bg-cream);" />
        </label>
        <label class="pet-edit-field">
          <span class="pet-edit-label">견종 · 나이</span>
          <input type="text" class="qr-code-input" id="editPetBreed" value="${escapeHtml(pet.breed || '')}" placeholder="예: 진도 믹스 · 5살" style="background:var(--bg-cream);" />
        </label>
        <label class="pet-edit-field">
          <span class="pet-edit-label">몸무게 (선택)</span>
          <input type="text" class="qr-code-input" id="editPetWeight" value="${escapeHtml(pet.weight || '')}" placeholder="예: 11.4kg" style="background:var(--bg-cream);" />
        </label>
      </div>
      <div class="pet-edit-actions">
        <button type="button" class="cta-btn cta-btn--cream" id="cancelPetEditBtn">돌아가기</button>
        <button type="button" class="primary-cta" id="savePetEditBtn">저장하기</button>
      </div>
      ${Store.getState().pets.length > 1 ? `<button type="button" class="pet-edit-delete-link" id="deletePetFromEditBtn">이 프로필 삭제하기</button>` : ''}
    `, container => {
      const nameInput = container.querySelector('#editPetName');
      const breedInput = container.querySelector('#editPetBreed');
      const weightInput = container.querySelector('#editPetWeight');

      const submitEdit = () => {
        const name = nameInput.value.trim();
        if (!name) {
          nameInput.focus();
          return showToast('반려견 이름을 입력해 주세요.');
        }
        Store.updatePet(petId, {
          name,
          breed: breedInput.value.trim(),
          weight: weightInput.value.trim()
        });
        render();
        openPetSheet();
        showToast(`${name} 프로필을 수정했어요!`);
      };

      container.querySelector('#savePetEditBtn').addEventListener('click', submitEdit);
      container.querySelector('#cancelPetEditBtn').addEventListener('click', openPetSheet);
      const delFromEditBtn = container.querySelector('#deletePetFromEditBtn');
      if (delFromEditBtn) {
        delFromEditBtn.addEventListener('click', () => openPetDeleteConfirmSheet(petId));
      }
      [nameInput, breedInput, weightInput].forEach(el => {
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submitEdit();
          }
        });
      });

      container.querySelector('#editPetPhotoInput').addEventListener('change', async e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file, 260, 0.82);
          Store.updatePetAvatar(petId, dataUrl);
          render();
          openPetEditSheet(petId);
          showToast('반려견 프로필 사진을 변경했어요!');
        } catch (err) {
          showToast('사진을 불러오지 못했어요.');
        }
      });

      const resetBtn = container.querySelector('#editPetPhotoResetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          Store.updatePetAvatar(petId, '');
          render();
          openPetEditSheet(petId);
          showToast('기본 프로필 아이콘으로 변경했어요.');
        });
      }
    });
  }

  // --------------------------------------------------------------------------
  // 02-B TASTE ARCHIVE (취향 리포트) BUILDER
  // --------------------------------------------------------------------------
  function renderTasteArchiveHtml() {
    const pet = Store.getActivePet();
    const walis = Store.getWalis();
    const allLogs = Store.getLogs();

    const ranked = walis
      .map(w => ({
        wali: w,
        pref: Store.getWaliPreference(w.id),
        logs: Store.getLogsByWali(w.id)
      }))
      .sort((a, b) => {
        if (b.pref.count === 0 && a.pref.count > 0) return -1;
        if (a.pref.count === 0 && b.pref.count > 0) return 1;
        return b.pref.scorePct - a.pref.scorePct || b.pref.count - a.pref.count;
      });

    const tested = ranked.filter(item => item.pref.count > 0);
    const topItem = tested[0] || ranked[0];
    const collectedCount = Store.getCollectedCount();
    const finishCount = allLogs.filter(l => l.taste === '다 먹었어요').length;
    const avgFinishRate = allLogs.length ? Math.round((finishCount / allLogs.length) * 100) : 0;

    const topTexture = (topItem.wali.tags && topItem.wali.tags[1]) || '바삭·쫄깃';
    const topTextureShort = topTexture.split('·')[0];
    const personaHeadline = tested.length
      ? `${topTexture} ${topItem.wali.ingredient} 러버`
      : `첫 한 입을 기다리는 ${pet.name}`;
    const personaSub = tested.length
      ? `${pet.name}는 ${topTextureShort} 식감의 ${topItem.wali.ingredient} 간식을 가장 좋아해요!`
      : `간식을 기록하면 ${pet.name}만의 취향 리포트가 자동으로 완성돼요.`;

    // Ranking rows (only experienced ingredients receive a rank number; unexperienced show '-')
    let rankCounter = 0;
    const rankingHtml = ranked.map(item => {
      const { wali, pref } = item;
      const isTested = pref.count > 0;
      const rankNum = isTested ? ++rankCounter : null;
      const barColor = pref.hasWarning
        ? 'danger'
        : pref.scorePct >= 85
          ? 'yellow'
          : isTested
            ? 'blue'
            : 'muted';
      const scoreText = isTested ? `${pref.scorePct}%` : '미경험';
      const fillWidth = isTested ? Math.max(12, pref.scorePct) : 0;

      return `
        <button type="button" class="archive-rank-row ${isTested ? '' : 'is-untested'}" data-archive-wali="${wali.id}">
          <span class="archive-rank-row__num ${rankNum === 1 ? 'is-top' : ''} ${isTested ? '' : 'is-untested'}">${isTested ? rankNum : '-'}</span>
          <span class="archive-rank-row__avatar">
            <img src="${wali.image}" alt="${escapeHtml(wali.name)}" />
          </span>
          <div class="archive-rank-row__body">
            <div class="archive-rank-row__top">
              <span class="archive-rank-row__name">${escapeHtml(wali.ingredient)} <small>${escapeHtml(wali.name)}</small></span>
              <span class="archive-rank-row__score ${isTested ? '' : 'is-untested'}">${scoreText}</span>
            </div>
            <div class="archive-bar-track">
              <span class="archive-bar-fill archive-bar-fill--${barColor}" style="width:${fillWidth}%;"></span>
            </div>
          </div>
        </button>
      `;
    }).join('');

    // Texture balance
    const textureBuckets = {
      '바삭 식감': { label: '바삭 · 오독', count: 0, scoreSum: 0, tone: 'yellow' },
      '쫄깃 식감': { label: '쫄깃 · 저키', count: 0, scoreSum: 0, tone: 'blue' },
      '말랑 식감': { label: '말랑 · 촉촉', count: 0, scoreSum: 0, tone: 'cream' }
    };
    allLogs.forEach(log => {
      const sn = Store.getSnack(log.snackId);
      const tex = (sn && sn.texture) || '';
      const score = log.taste === '다 먹었어요' ? 100 : log.taste === '조금 남겼어요' ? 60 : 20;
      if (tex.includes('바삭') || tex.includes('오독') || tex.includes('동결')) {
        textureBuckets['바삭 식감'].count += 1;
        textureBuckets['바삭 식감'].scoreSum += score;
      } else if (tex.includes('말랑') || tex.includes('촉촉') || tex.includes('부드')) {
        textureBuckets['말랑 식감'].count += 1;
        textureBuckets['말랑 식감'].scoreSum += score;
      } else {
        textureBuckets['쫄깃 식감'].count += 1;
        textureBuckets['쫄깃 식감'].scoreSum += score;
      }
    });
    const totalTexLogs = Object.values(textureBuckets).reduce((s, b) => s + b.count, 0) || 1;
    const textureHtml = Object.values(textureBuckets).map(b => {
      const pct = Math.round((b.count / totalTexLogs) * 100);
      return `
        <div class="archive-tex-row">
          <div class="archive-tex-row__head">
            <span class="archive-tex-row__label">${b.label}</span>
            <span class="archive-tex-row__val">${b.count}회 · ${pct}%</span>
          </div>
          <div class="archive-bar-track">
            <span class="archive-bar-fill archive-bar-fill--${b.tone}" style="width:${b.count ? Math.max(10, pct) : 0}%;"></span>
          </div>
        </div>
      `;
    }).join('');

    // Safe vs Warning ingredients
    const safeItems = tested.filter(item => !item.pref.hasWarning);
    const warnItems = tested.filter(item => item.pref.hasWarning);

    const safeChipsHtml = safeItems.length
      ? safeItems.map(item => `<button type="button" class="archive-chip archive-chip--safe" data-archive-wali="${item.wali.id}">✓ ${escapeHtml(item.wali.ingredient)}</button>`).join('')
      : `<span class="archive-empty-note">기록된 안심 원료가 아직 없어요</span>`;

    const warnChipsHtml = warnItems.length
      ? warnItems.map(item => `<button type="button" class="archive-chip archive-chip--warn" data-archive-wali="${item.wali.id}">! ${escapeHtml(item.wali.ingredient)}</button>`).join('')
      : `<span class="archive-empty-note">아직 이상 반응이 기록된 원료가 없어요</span>`;

    // First-bite timeline (earliest log per ingredient, sorted newest first)
    const firstBites = [];
    tested.forEach(item => {
      const earliest = [...item.logs].sort((a, b) => a.date.localeCompare(b.date))[0];
      if (earliest) {
        firstBites.push({ wali: item.wali, log: earliest, snack: Store.getSnack(earliest.snackId) });
      }
    });
    firstBites.sort((a, b) => b.log.date.localeCompare(a.log.date));

    const timelineHtml = firstBites.length
      ? firstBites.slice(0, 5).map(({ wali, log, snack }) => `
          <button type="button" class="archive-timeline-row" data-log-snack="${snack.id}">
            <span class="archive-timeline-row__date">${formatShortMD(log.date)}</span>
            <span class="archive-timeline-row__dot"></span>
            <span class="archive-timeline-row__avatar">
              <img src="${wali.image}" alt="${escapeHtml(wali.name)}" />
            </span>
            <div class="archive-timeline-row__info">
              <p class="archive-timeline-row__title">${escapeHtml(wali.name)} 첫 발견</p>
              <p class="archive-timeline-row__sub">${escapeHtml(snack.name)} · ${escapeHtml(log.taste)}</p>
            </div>
          </button>
        `).join('')
      : `<p class="archive-empty-note">첫 한 입을 기록하면 타임라인이 채워져요.</p>`;

    return `
      <div class="archive-view">
        <!-- 01 / Persona Summary Hero -->
        <section class="archive-hero-card">
          <div class="archive-hero-card__top">
            <div class="archive-hero-card__copy">
              <span class="pill pill--white pill--xs">BITE ARCHIVE · 취향 리포트</span>
              <h2 class="archive-hero-card__title">${escapeHtml(personaHeadline)}</h2>
              <p class="archive-hero-card__sub">${escapeHtml(personaSub)}</p>
            </div>
            <div class="archive-hero-card__art">
              <img src="${topItem.wali.image}" alt="${escapeHtml(topItem.wali.name)}" />
            </div>
          </div>
          <div class="archive-kpi-row">
            <div class="archive-kpi">
              <span class="archive-kpi__label">누적 기록</span>
              <strong class="archive-kpi__val">${allLogs.length}회</strong>
            </div>
            <div class="archive-kpi">
              <span class="archive-kpi__label">발견 원료</span>
              <strong class="archive-kpi__val">${collectedCount} / ${walis.length}종</strong>
            </div>
            <div class="archive-kpi">
              <span class="archive-kpi__label">평균 완식률</span>
              <strong class="archive-kpi__val">${avgFinishRate}%</strong>
            </div>
          </div>
        </section>

        <!-- 02 / Ingredient Preference Ranking -->
        <section class="archive-card">
          <div class="archive-card__head">
            <h3 class="archive-card__title">원료별 선호도 랭킹</h3>
            <span class="archive-card__meta">누적 기호도 기준</span>
          </div>
          <div class="archive-rank-list">
            ${rankingHtml}
          </div>
        </section>

        <!-- 03 / Texture Preference Balance -->
        <section class="archive-card">
          <div class="archive-card__head">
            <h3 class="archive-card__title">식감 선호도 밸런스</h3>
            <span class="archive-card__meta">급여 기록 비율</span>
          </div>
          <div class="archive-tex-list">
            ${textureHtml}
          </div>
        </section>

        <!-- 04 / Safe vs Warning Ingredients -->
        <section class="archive-card">
          <div class="archive-card__head">
            <h3 class="archive-card__title">안심 · 주의 원료 보드</h3>
            <span class="archive-card__meta">이상 반응 체크</span>
          </div>
          <div class="archive-board-group">
            <p class="archive-board-group__label">안심 원료 (${safeItems.length})</p>
            <div class="archive-chip-wrap">${safeChipsHtml}</div>
          </div>
          <div class="archive-board-group">
            <p class="archive-board-group__label">주의 원료 (${warnItems.length})</p>
            <div class="archive-chip-wrap">${warnChipsHtml}</div>
          </div>
        </section>

        <!-- 05 / First-Bite Archive Timeline -->
        <section class="archive-card">
          <div class="archive-card__head">
            <h3 class="archive-card__title">첫 입 아카이브 타임라인</h3>
            <span class="archive-card__meta">최신 발견순</span>
          </div>
          <div class="archive-timeline">
            ${timelineHtml}
          </div>
        </section>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 02 MONTHLY CALENDAR SCREEN (with 캘린더 | 취향 리포트 Toggle)
  // --------------------------------------------------------------------------
  function renderCalendar() {
    const isArchive = ui.calView === 'archive';
    const year = ui.calYear;
    const month = ui.calMonth;
    const selDateObj = parseDate(ui.selectedDate);
    const monthLogs = Store.getLogsByMonth(year, month);
    const loggedDaySet = new Set(monthLogs.map(l => Number(l.date.split('-')[2])));

    // First day of month (convert Sunday=0 -> Monday=0 ... Sunday=6)
    const firstDowRaw = new Date(year, month - 1, 1).getDay();
    const leadingEmpties = (firstDowRaw + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();

    let cellsHtml = '';
    for (let i = 0; i < leadingEmpties; i++) {
      cellsHtml += `<div class="cal-cell cal-cell--empty"></div>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = dateStr === ui.selectedDate;
      const isLogged = loggedDaySet.has(day);
      const cls = ['cal-cell'];
      if (isSelected) cls.push('cal-cell--selected');
      else if (isLogged) cls.push('cal-cell--logged');

      cellsHtml += `
        <button type="button" class="${cls.join(' ')}" data-cal-date="${dateStr}">
          <span>${day}</span>
          ${isLogged && !isSelected ? '<span class="cal-cell__dot"></span>' : ''}
        </button>
      `;
    }

    const dayLogs = Store.getLogsByDate(ui.selectedDate);
    const dayLogsHtml = dayLogs.map(log => {
      const snack = Store.getSnack(log.snackId);
      const warnBadge = log.safe === false
        ? `<span class="pill pill--danger pill--xs" style="margin-left:4px; display:inline-flex; align-items:center; gap:3px;">${WARN_ICON} 주의</span>`
        : '';
      return `
        <div class="log-row-card log-row-card--cta" data-log-snack="${snack.id}" style="cursor:pointer;">
          <div class="log-row-card__thumb">
            <img src="${snack.image}" alt="${escapeHtml(snack.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__title">${escapeHtml(snack.name)} · ${escapeHtml(log.taste)} ${warnBadge}</p>
            <p class="log-row-card__sub">${escapeHtml(log.memo)}</p>
          </div>
          ${log.photo ? `<img class="log-photo-thumb" src="${log.photo}" alt="기록 사진" data-preview-photo="${log.id}" />` : ''}
          <span class="circle-btn circle-btn--34 circle-btn--white">${ARROW_R_SM}</span>
        </div>
      `;
    }).join('');

    const selLabel = formatMonthDay(ui.selectedDate);

    const calendarBodyHtml = `
      <div class="cal-summary">
        <div class="cal-big-date">
          <span class="cal-big-date__day">${selDateObj.getDate()}</span>
          <div class="cal-big-date__meta">
            <span class="cal-big-date__month">${MONTH_NAMES[selDateObj.getMonth()]}</span>
            <span class="cal-big-date__year">${selDateObj.getFullYear()} · ${DOW_FULL_KR[selDateObj.getDay()]}</span>
          </div>
        </div>
        <span class="pill pill--yellow">이번 달 ${monthLogs.length}회 기록</span>
      </div>

      <div class="cal-card">
        <div class="cal-card__head">
          <div class="cal-card__month-wrap">
            <span class="cal-card__month-num">${month}</span>
            <span class="cal-card__month-title">${year}년 ${month}월</span>
          </div>
          <div class="cal-card__nav">
            <button type="button" class="circle-btn circle-btn--32 circle-btn--white" id="calPrevMonth">&lt;</button>
            <button type="button" class="circle-btn circle-btn--32 circle-btn--white" id="calNextMonth">&gt;</button>
          </div>
        </div>

        <div class="cal-weekdays">
          <span class="cal-weekday">월</span>
          <span class="cal-weekday">화</span>
          <span class="cal-weekday">수</span>
          <span class="cal-weekday">목</span>
          <span class="cal-weekday">금</span>
          <span class="cal-weekday">토</span>
          <span class="cal-weekday">일</span>
        </div>

        <div class="cal-grid ${ui.calSlideDir === 'next' ? 'is-slide-next' : ui.calSlideDir === 'prev' ? 'is-slide-prev' : ''}" id="calGrid">${cellsHtml}</div>
      </div>

      <div class="section-header">
        <h2 class="section-header__title">${selLabel} 기록</h2>
        <button type="button" class="section-header__link" id="calHeaderAddBtn">날짜를 눌러 상세 입력 ${ARROW_R_SM}</button>
      </div>

      <div class="log-row-list">
        ${dayLogsHtml}
        <button type="button" class="log-row-card" id="calAddNewLogBtn">
          <span class="circle-btn circle-btn--38 circle-btn--white">${PLUS_ICON}</span>
          <div class="log-row-card__info">
            <p class="log-row-card__title">${selLabel} 새 간식 기록하기</p>
            <p class="log-row-card__sub">간식 · 기호도 · 접근 태도 · 메모 입력</p>
          </div>
          <span class="circle-btn circle-btn--34 circle-btn--white">${ARROW_R_SM}</span>
        </button>
      </div>
    `;

    screenRoot.innerHTML = `
      <div class="screen-body">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--38 circle-btn--cream" id="calBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">${isArchive ? '취향 아카이브' : '한 입 캘린더'}</h1>
          <button type="button" class="circle-btn circle-btn--38 circle-btn--yellow" id="calAddTopBtn">${PLUS_ICON}</button>
        </div>

        <div class="cal-seg" role="tablist" aria-label="캘린더 및 취향 리포트 전환">
          <button type="button" class="cal-seg__btn ${!isArchive ? 'is-active' : ''}" data-cal-view="calendar" role="tab" aria-selected="${!isArchive}">캘린더</button>
          <button type="button" class="cal-seg__btn ${isArchive ? 'is-active' : ''}" data-cal-view="archive" role="tab" aria-selected="${isArchive}">취향 리포트</button>
        </div>

        ${isArchive ? renderTasteArchiveHtml() : calendarBodyHtml}
      </div>
    `;

    document.getElementById('calBackBtn').addEventListener('click', () => navigate('home', { replace: true }));
    document.getElementById('calAddTopBtn').addEventListener('click', () => navigate('record', { date: ui.selectedDate }));

    screenRoot.querySelectorAll('[data-cal-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextView = btn.dataset.calView;
        if (ui.calView === nextView) return;
        ui.calView = nextView;
        ui.calSlideDir = '';
        render();
      });
    });

    if (isArchive) {
      screenRoot.querySelectorAll('[data-archive-wali]').forEach(btn => {
        btn.addEventListener('click', () => {
          navigate('dex-detail', { waliId: btn.dataset.archiveWali, dexDetailTab: 'stats' });
        });
      });
      screenRoot.querySelectorAll('[data-log-snack]').forEach(btn => {
        btn.addEventListener('click', () => {
          navigate('snack-detail', { snackId: btn.dataset.logSnack, snackFromTab: false });
        });
      });
      return;
    }

    document.getElementById('calHeaderAddBtn').addEventListener('click', () => navigate('record', { date: ui.selectedDate }));
    document.getElementById('calAddNewLogBtn').addEventListener('click', () => navigate('record', { date: ui.selectedDate }));

    const switchMonth = delta => {
      ui.calSlideDir = delta > 0 ? 'next' : 'prev';
      ui.calMonth += delta;
      if (ui.calMonth < 1) { ui.calMonth = 12; ui.calYear -= 1; }
      if (ui.calMonth > 12) { ui.calMonth = 1; ui.calYear += 1; }
      ui.selectedDate = `${ui.calYear}-${String(ui.calMonth).padStart(2, '0')}-01`;
      render();
    };

    document.getElementById('calPrevMonth').addEventListener('click', () => switchMonth(-1));
    document.getElementById('calNextMonth').addEventListener('click', () => switchMonth(1));

    // Also allow horizontal swipe on the calendar card to slide months
    const calCardEl = screenRoot.querySelector('.cal-card');
    if (calCardEl) {
      let calTouchX = 0;
      calCardEl.addEventListener('touchstart', e => { calTouchX = e.touches[0].clientX; }, { passive: true });
      calCardEl.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - calTouchX;
        if (dx < -48) switchMonth(1);
        else if (dx > 48) switchMonth(-1);
      }, { passive: true });
    }

    screenRoot.querySelectorAll('[data-cal-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.calSlideDir = '';
        ui.selectedDate = btn.dataset.calDate;
        render();
      });
    });

    screenRoot.querySelectorAll('[data-preview-photo]').forEach(img => {
      img.addEventListener('click', e => {
        e.stopPropagation();
        const found = dayLogs.find(l => l.id === img.dataset.previewPhoto);
        if (found && found.photo) {
          const sn = Store.getSnack(found.snackId);
          openPhotoPreview(found.photo, `${formatShortMD(found.date)} · ${sn.name}`);
        }
      });
    });

    screenRoot.querySelectorAll('[data-log-snack]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('snack-detail', { snackId: btn.dataset.logSnack, snackFromTab: false });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 03 RECORD ENTRY SCREEN
  // --------------------------------------------------------------------------
  function renderRecord() {
    const f = ui.recordForm;
    const snack = Store.getSnack(f.snackId);
    const pet = Store.getActivePet();

    const tasteOptions = ['다 먹었어요', '조금 남겼어요', '안 먹었어요'];
    const attitudeOptions = ['냄새 맡고 바로 먹음', '천천히 살펴보기만 함', '냄새만 맡음'];
    const symptomOptions = ['구토/설사', '가려움/붉어짐', '눈물/눈곱', '거부 반응'];
    const symptomGuides = {
      '구토/설사': '즉시 급여 중단 후 6~12시간 가볍게 절식하고 깨끗한 물을 소량씩 주세요.',
      '가려움/붉어짐': '즉시 급여 중단 후 미지근한 물수건으로 붉은 부위를 닦아주세요.',
      '눈물/눈곱': '즉시 급여 중단 후 생리식염수를 적신 거즈로 눈가를 부드럽게 닦아주세요.',
      '거부 반응': '즉시 급여 중단 후 신선한 물을 주고 24시간 동안 컨디션을 관찰해 주세요.'
    };
    const defaultCustomGuide = '즉시 급여를 중단하고 증상이 나타난 부위와 시간을 기록한 뒤 24시간 동안 경과를 관찰해 주세요.';
    const activeGuide = symptomGuides[f.allergySymptom] || defaultCustomGuide;

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--38 circle-btn--cream" id="recBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">오늘의 기록</h1>
          <div class="top-actions">
            ${renderHomeIconBtn('cream-38')}
            <button type="button" class="circle-btn circle-btn--38 circle-btn--yellow" id="recQrQuickBtn" title="QR로 간식 찾기">${PLUS_ICON}</button>
          </div>
        </div>

        <div class="record-banner">
          <div class="record-banner__top">
            <button type="button" class="circle-btn circle-btn--32 circle-btn--white" id="recCloseBtn">✕</button>
            <span class="pill pill--white">${formatDateDot(f.date)}</span>
            <span style="width:32px;"></span>
          </div>
          <div class="record-banner__copy">
            <h2 class="display-title record-banner__title">오늘의 한 입 기록</h2>
            <p class="record-banner__sub">${escapeHtml(pet.name)}의 첫 반응을 남겨주세요</p>
          </div>
          <div class="record-banner__mascot">
            <img src="assets/wali-yummy.png?v=35" alt="맛있게 먹는 왈이" />
          </div>
        </div>

        <div class="form-field">
          <p class="form-field__label">1. 어떤 간식을 먹었나요?</p>
          <button type="button" class="snack-selector-card" id="recPickSnackBtn">
            <div class="log-row-card__thumb">
              <img src="${snack.image}" alt="${escapeHtml(snack.name)}" />
            </div>
            <div class="log-row-card__info">
              <p class="log-row-card__title" style="font-size:13.5px;">${escapeHtml(snack.name)}</p>
              <p class="log-row-card__sub">${escapeHtml(snack.shortMeta)}</p>
            </div>
            <span class="pill pill--white pill--sm">변경 ▾</span>
          </button>
        </div>

        <div class="form-field">
          <p class="form-field__label">2. 얼마나 맛있게 먹었나요?</p>
          <div class="option-grid-3">
            ${tasteOptions.map(opt => `
              <button type="button" class="option-card ${f.taste === opt ? 'is-selected' : ''}" data-taste="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>

        <div class="form-field">
          <p class="form-field__label">3. 첫 한 입에 어떻게 반응했나요?</p>
          <div class="attitude-row">
            ${attitudeOptions.map(opt => `
              <button type="button" class="attitude-pill ${f.attitude === opt ? 'is-selected' : ''}" data-attitude="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>

        <button type="button" class="safety-toggle ${!f.safe ? 'is-warning' : ''}" id="recSafetyToggle">
          <span class="safety-toggle__check">${!f.safe ? '✓' : ''}</span>
          <span class="safety-toggle__text">먹은 뒤 이상 반응이 있었어요</span>
        </button>

        ${!f.safe ? `
          <div class="allergy-warning-box">
            <div class="allergy-chips">
              ${symptomOptions.map(sym => `
                <button type="button" class="allergy-chip ${f.allergySymptom === sym ? 'is-selected' : ''}" data-symptom="${sym}">${sym}</button>
              `).join('')}
            </div>
            <input
              type="text"
              class="allergy-custom-input"
              id="recAllergyCustomInput"
              value="${escapeHtml(f.allergyCustom || '')}"
              placeholder="직접 입력 (예: 귀 긁음, 재채기, 묽은 변 등)"
            />
            <div class="first-aid-card">
              <p class="first-aid-card__title">${MED_CROSS_ICON}<span>이상반응 대처 가이드</span></p>
              <ul class="first-aid-list">
                <li>${escapeHtml(activeGuide)}</li>
              </ul>
              <div class="first-aid-vet">
                ${MED_CROSS_ICON}
                <span>부종·호흡 곤란·증상 지속 시 즉시 동물병원에 방문해 주세요.</span>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="photo-memo-row">
          <label class="photo-add-box" for="recPhotoInput" style="cursor:pointer;">
            ${f.photo
              ? `<img class="photo-preview" src="${f.photo}" alt="첨부 사진" />`
              : `<span class="circle-btn circle-btn--30 circle-btn--white">${PLUS_ICON}</span><span class="photo-add-box__label">사진 추가</span>`
            }
            <input type="file" id="recPhotoInput" accept="image/*" hidden />
          </label>
          <textarea class="memo-textarea" id="recMemoInput" placeholder="한 줄 메모를 남겨주세요 (선택)">${escapeHtml(f.memo)}</textarea>
        </div>

        <button type="button" class="primary-cta" id="recSaveBtn">${formatMonthDay(f.date)} 기록 저장하기</button>
      </div>
    `;

    document.getElementById('recBackBtn').addEventListener('click', goBack);
    document.getElementById('recCloseBtn').addEventListener('click', goBack);
    document.getElementById('recQrQuickBtn').addEventListener('click', () => navigate('qr'));
    document.getElementById('recPickSnackBtn').addEventListener('click', openSnackPickerSheet);

    screenRoot.querySelectorAll('[data-taste]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.recordForm.taste = btn.dataset.taste;
        render();
      });
    });

    screenRoot.querySelectorAll('[data-attitude]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.recordForm.attitude = btn.dataset.attitude;
        render();
      });
    });

    document.getElementById('recSafetyToggle').addEventListener('click', () => {
      ui.recordForm.safe = !ui.recordForm.safe;
      if (ui.recordForm.safe) {
        ui.recordForm.allergySymptom = '';
        ui.recordForm.allergyCustom = '';
      } else if (!ui.recordForm.allergySymptom && !ui.recordForm.allergyCustom) {
        ui.recordForm.allergySymptom = '가려움/붉어짐';
      }
      render();
      if (!ui.recordForm.safe) {
        showToast('이상 반응 주의 원료로 기록됩니다');
      }
    });

    screenRoot.querySelectorAll('[data-symptom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sym = btn.dataset.symptom;
        ui.recordForm.allergySymptom = ui.recordForm.allergySymptom === sym ? '' : sym;
        render();
      });
    });

    const allergyCustomInput = document.getElementById('recAllergyCustomInput');
    if (allergyCustomInput) {
      allergyCustomInput.addEventListener('input', e => {
        ui.recordForm.allergyCustom = e.target.value;
      });
    }

    document.getElementById('recMemoInput').addEventListener('input', e => {
      ui.recordForm.memo = e.target.value;
    });

    document.getElementById('recPhotoInput').addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        ui.recordForm.photo = await compressImageFile(file);
        render();
        showToast('사진을 첨부했어요!');
      } catch (err) {
        showToast('사진을 불러오지 못했어요.');
      }
    });

    document.getElementById('recSaveBtn').addEventListener('click', () => {
      const customSym = (ui.recordForm.allergyCustom || '').trim();
      const combinedSymptom = [ui.recordForm.allergySymptom, customSym].filter(Boolean).join(' · ');
      const payload = { ...ui.recordForm, allergySymptom: combinedSymptom };
      const { unlockedWali } = Store.addLog(payload);
      ui.selectedDate = ui.recordForm.date;
      if (unlockedWali) {
        showWaliUnlockSheet(unlockedWali);
      } else {
        showToast(`${formatMonthDay(ui.recordForm.date)} 기록을 저장했어요!`);
        navigate('calendar', { date: ui.recordForm.date, replace: true });
      }
    });
  }

  function openSnackPickerSheet() {
    const snacks = Store.getSnacks();
    const html = snacks.map(s => `
      <button type="button" class="log-row-card ${s.id === ui.recordForm.snackId ? 'log-row-card--cta' : ''}" data-pick-snack="${s.id}">
        <div class="log-row-card__thumb">
          <img src="${s.image}" alt="${escapeHtml(s.name)}" />
        </div>
        <div class="log-row-card__info">
          <p class="log-row-card__title">${escapeHtml(s.name)}</p>
          <p class="log-row-card__sub">${escapeHtml(s.shortMeta)}</p>
        </div>
        <span class="pill pill--white pill--xs">${s.code}</span>
      </button>
    `).join('');

    openSheet(`
      <h3 class="sheet-title">간식 선택</h3>
      <p class="sheet-sub">기록할 DEAR FIRST 단일 원료 간식을 골라주세요.</p>
      <div class="sheet-list">${html}</div>
    `, container => {
      container.querySelectorAll('[data-pick-snack]').forEach(btn => {
        btn.addEventListener('click', () => {
          ui.recordForm.snackId = btn.dataset.pickSnack;
          closeSheet();
          render();
        });
      });
    });
  }

  function getWaliTransformTheme(waliId) {
    const map = {
      sweetpotato: {
        accent: '#7c568e',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M18.8 5.2c2.8 1.5 3.6 5.2 2.1 8.8-1.4 3.4-5.1 6.7-9.6 8.3-1.8.6-3.7-.3-4.2-2.1-.9-3.1.8-7.4 3.4-10.7 2.2-2.8 5.8-5.6 8.3-4.3z" fill="#8b4f72" stroke="#1b2a43" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M14.2 7.5c2.2-1.8 4.4-2.5 5.4-1.5 1.1 1.1.4 3.5-1.3 5.5-1.2-1.4-2.6-2.9-4.1-4z" fill="#f7c948" stroke="#1b2a43" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M11.6 14.5l1.5 1.2M13.5 12.6l1.4 1.1" stroke="#1b2a43" stroke-width="1.5" stroke-linecap="round"/>
        </svg>`
      },
      duck: {
        accent: '#d97c4a',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M7.5 16.5c0-4.2 3.2-7.5 7.5-7.5 3.6 0 6.5 2.4 6.5 5.8 0 3.5-2.8 6.2-6.8 6.2-4.2 0-7.2-1.7-7.2-4.5z" fill="#f2a65a" stroke="#1b2a43" stroke-width="1.9" stroke-linejoin="round"/>
          <path d="M19.8 13.5l3.6-1.2-2.5 3.2" fill="#f47d42" stroke="#1b2a43" stroke-width="1.7" stroke-linejoin="round"/>
          <circle cx="17.2" cy="12.8" r="1.2" fill="#1b2a43"/>
        </svg>`
      },
      chicken: {
        accent: '#e09a48',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M15.8 7.2c3.5 0 6.2 2.6 6.2 5.9 0 3.3-2.9 5.8-6.4 5.8-1.4 0-2.7-.4-3.7-1.2l-3.4 2.8a2.1 2.1 0 1 1-2.6-3.2l3.2-2.7c-.2-.5-.3-1-.3-1.5 0-3.3 3.4-5.9 7-5.9z" fill="#f5c678" stroke="#1b2a43" stroke-width="1.9" stroke-linejoin="round"/>
          <circle cx="17.2" cy="11.8" r="1.1" fill="#ffffff"/>
        </svg>`
      },
      salmon: {
        accent: '#e87a54',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <rect x="5.5" y="9" width="17" height="10" rx="5" fill="#f48a62" stroke="#1b2a43" stroke-width="1.9"/>
          <path d="M10.5 9.5c.8 2.8.8 6.2 0 9M14.5 9.5c.8 2.8.8 6.2 0 9M18.5 9.5c.8 2.8.8 6.2 0 9" stroke="#fff7ec" stroke-width="1.7" stroke-linecap="round"/>
        </svg>`
      },
      beef: {
        accent: '#9c5252',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M7.2 15.6c-1.4-3.2.8-7.4 5.2-8.4 4.2-.9 8.7.9 9.6 4.4.9 3.6-1.8 7.5-6.2 8.4-4.1.9-7.4-1.5-8.6-4.4z" fill="#c96b5c" stroke="#1b2a43" stroke-width="1.9" stroke-linejoin="round"/>
          <circle cx="16.5" cy="12.8" r="2.2" fill="#faf4e8" stroke="#1b2a43" stroke-width="1.5"/>
        </svg>`
      },
      pollack: {
        accent: '#5d8fb8',
        icon: `<svg viewBox="0 0 28 28" aria-hidden="true">
          <path d="M6.5 14c2.8-3.8 7.4-4.8 11.4-2.5l3.6-2.5v10l-3.6-2.5c-4 2.3-8.6 1.3-11.4-2.5z" fill="#a8cee8" stroke="#1b2a43" stroke-width="1.9" stroke-linejoin="round"/>
          <circle cx="10.8" cy="13.4" r="1.1" fill="#1b2a43"/>
        </svg>`
      }
    };
    return map[waliId] || map.sweetpotato;
  }

  function showWaliUnlockSheet(wali) {
    const theme = getWaliTransformTheme(wali.id);
    const starSvg = (fill, stroke) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c.6 5.4 3.4 8.2 8.8 8.8-5.4.6-8.2 3.4-8.8 8.8-.6-5.4-3.4-8.2-8.8-8.8 5.4-.6 8.2-3.4 8.8-8.8z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="1.1"` : ''}/></svg>`;
    const stageMarkup = `
      <div class="wali-transform-glow" aria-hidden="true"></div>
      <svg class="wali-transform-rays" viewBox="0 0 280 156" aria-hidden="true">
        <line x1="52" y1="45" x2="64" y2="54" />
        <line x1="46" y1="78" x2="60" y2="79" />
        <line x1="53" y1="112" x2="65" y2="104" />
        <line x1="228" y1="45" x2="216" y2="54" />
        <line x1="234" y1="78" x2="220" y2="79" />
        <line x1="227" y1="112" x2="215" y2="104" />
      </svg>
      <span class="wali-pt wali-pt--star-lg" style="--tx:-96px; --ty:-32px; --rot:-14deg;" aria-hidden="true">${starSvg('#6ba4d9')}</span>
      <span class="wali-pt wali-pt--star-sm" style="--tx:-68px; --ty:2px; --rot:10deg;" aria-hidden="true">${starSvg('#ffffff', 'rgba(27,42,67,0.16)')}</span>
      <span class="wali-pt wali-pt--sq" style="--tx:-102px; --ty:28px; --rot:-22deg; background:${theme.accent};" aria-hidden="true"></span>
      <span class="wali-pt wali-pt--dot" style="--tx:-74px; --ty:44px; background:#6ba4d9;" aria-hidden="true"></span>
      <span class="wali-pt wali-pt--sq-sm" style="--tx:88px; --ty:-36px; --rot:24deg; background:#6ba4d9;" aria-hidden="true"></span>
      <span class="wali-pt wali-pt--ring" style="--tx:72px; --ty:-8px;" aria-hidden="true"></span>
      <span class="wali-pt wali-pt--star-lg" style="--tx:102px; --ty:16px; --rot:16deg;" aria-hidden="true">${starSvg(theme.accent)}</span>
      <span class="wali-pt wali-pt--star-md" style="--tx:76px; --ty:40px; --rot:-12deg;" aria-hidden="true">${starSvg('#6ba4d9')}</span>
      <span class="wali-pt wali-pt--food" style="--tx:-52px; --ty:-50px; --rot:-18deg;" aria-hidden="true">${theme.icon}</span>
      <span class="wali-pt wali-pt--food" style="--tx:58px; --ty:46px; --rot:20deg;" aria-hidden="true">${theme.icon}</span>
      <img class="wali-transform-base" src="assets/wali-basic.png" alt="" aria-hidden="true" />
      <img class="wali-transform-result" src="${wali.image}" alt="${escapeHtml(wali.name)}" />
    `;

    openSheet(`
      <div style="text-align:center; padding:8px 0 4px;">
        <span class="pill pill--yellow" style="margin-bottom:10px;">NEW WALI UNLOCKED!</span>
        <h3 class="sheet-title" style="font-size:22px;">${escapeHtml(wali.name)} 변신 완료!</h3>
        <p class="sheet-sub">${escapeHtml(wali.ingredient)} 첫 입을 기록해 새로운 왈이가 도감에 등록되었어요.</p>
        <div class="wali-transform-stage is-playing" id="waliTransformStage" title="탭하여 변신 모션 다시 보기">
          ${stageMarkup}
        </div>
        <div class="cta-row-2">
          <button type="button" class="cta-btn cta-btn--cream" id="unlockGoCal">캘린더 보기</button>
          <button type="button" class="cta-btn cta-btn--yellow" id="unlockGoDex">도감 확인 ${ARROW_R_SM}</button>
        </div>
      </div>
    `, container => {
      const stage = container.querySelector('#waliTransformStage');
      if (stage) {
        stage.addEventListener('click', () => {
          stage.classList.remove('is-playing');
          void stage.offsetWidth;
          stage.classList.add('is-playing');
        });
      }
      container.querySelector('#unlockGoCal').addEventListener('click', () => {
        closeSheet();
        navigate('calendar', { date: ui.selectedDate, replace: true });
      });
      container.querySelector('#unlockGoDex').addEventListener('click', () => {
        closeSheet();
        navigate('dex-detail', { waliId: wali.id, replace: true });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 04 WALI DEX SCREEN (SMOOTH PHYSICAL SWIPEABLE CAROUSEL)
  // --------------------------------------------------------------------------
  let dexWindowCleanup = null;

  function renderDex() {
    if (dexWindowCleanup) {
      dexWindowCleanup();
      dexWindowCleanup = null;
    }
    const walis = Store.getWalis();
    const specialMixes = Store.getSpecialMixWalis ? Store.getSpecialMixWalis() : [];
    const dexItems = [...walis, ...specialMixes];
    if (ui.dexIndex >= dexItems.length) ui.dexIndex = 0;
    const collected = Store.getCollectedCount();
    const pct = Math.round((collected / walis.length) * 100);
    const activeWali = dexItems[ui.dexIndex] || dexItems[0];

    const barsHtml = dexItems.map((w, idx) => {
      const cls = ['dex-progress-bar'];
      if (idx === ui.dexIndex) cls.push('is-active');
      else if (w.collected) cls.push('is-collected');
      return `<div class="${cls.join(' ')}" data-dex-bar="${idx}"></div>`;
    }).join('');

    const cardsHtml = dexItems.map((w, idx) => {
      const lockedCls = w.collected ? '' : 'is-locked';
      const mixCls = w.isSpecialMix ? 'is-special-mix' : '';
      const imgKey = w.silhouetteClass || w.id;
      const badgeStatus = w.isSpecialMix ? '스페셜 믹스' : (w.collected ? '수집 완료' : '미발견');
      return `
        <div class="dex-card ${idx === ui.dexIndex ? 'is-active' : ''} ${lockedCls} ${mixCls}" data-dex-card="${idx}">
          <div class="dex-card__top">
            <span class="pill pill--white pill--sm" data-dex-badge="${idx}">#${w.num} · ${badgeStatus}</span>
            ${w.isSpecialMix
              ? `<span class="dex-mix-lock-badge dex-card__active-only" aria-label="미공개 스페셜">?</span>`
              : `<button type="button" class="circle-btn circle-btn--34 circle-btn--white circle-btn--heart dex-card__active-only ${w.liked ? 'is-liked' : 'is-unliked'}" data-dex-like="${w.id}" aria-label="좋아요">
                  <img src="assets/icon-heart.png" alt="" />
                </button>`
            }
          </div>
          <div class="dex-card__img-wrap">
            <img class="dex-card__img dex-card__img--${imgKey}" src="${w.image}" alt="${escapeHtml(w.name)}" />
          </div>
          <div class="dex-card__copy">
            <p class="dex-card__name">${escapeHtml(w.name)}</p>
            <p class="dex-card__meta dex-card__active-only">${escapeHtml(w.meta)}</p>
          </div>
          <span class="pill pill--white dex-card__active-only">${escapeHtml(w.quote)}</span>
        </div>
      `;
    }).join('');

    const dotsHtml = dexItems.map((w, idx) => `
      <button type="button" class="dex-dot ${idx === ui.dexIndex ? 'is-active' : ''} ${w.isSpecialMix ? 'is-special-mix' : ''}" data-dex-dot="${idx}" aria-label="${idx + 1}번 카드"></button>
    `).join('');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--flush screen-body--dex">
        <div class="top-bar top-bar--padded">
          <img class="brand-logo" src="assets/logo-dearfirst.png?v=50" alt="DEAR FIRST" />
          <span class="pill pill--cream">수집 ${collected} / ${walis.length} · ${pct}%</span>
        </div>

        <div class="dex-center-stage">
          <div class="dex-header-copy">
            <h1 class="display-title">왈이 도감</h1>
            <p>카드를 옆으로 넘겨 변신한 왈이를 만나보세요</p>
          </div>

          <div class="dex-carousel-viewport" id="dexViewport">
            ${cardsHtml}
          </div>
        </div>

        <div class="dex-footer">
          <div class="dex-dots">${dotsHtml}</div>
          <button type="button" class="primary-cta primary-cta--blue" id="dexOpenDetailBtn">
            ${activeWali.isSpecialMix
              ? `믹스 간식 기록 시 해금 예정 · COMING SOON`
              : (activeWali.collected ? `${escapeHtml(activeWali.name)} 자세히 보기 ${ARROW_R_SM}` : `${escapeHtml(activeWali.ingredient)} 첫 입 기록하고 해금하기 ${ARROW_R_SM}`)}
          </button>
        </div>
      </div>
    `;

    const viewport = document.getElementById('dexViewport');
    const cardEls = Array.from(viewport.querySelectorAll('[data-dex-card]'));
    const dotEls = Array.from(screenRoot.querySelectorAll('[data-dex-dot]'));
    const ctaBtn = document.getElementById('dexOpenDetailBtn');

    const CARD_STEP = Math.min(286, Math.round(viewport.clientWidth * 0.76) || 286);

    function layoutCards(dragOffsetPx = 0, isDraggingNow = false) {
      const progressShift = dragOffsetPx / CARD_STEP;

      cardEls.forEach((el, idx) => {
        const rel = idx - ui.dexIndex + progressShift;
        const absRel = Math.abs(rel);
        const tx = rel * CARD_STEP;
        const scale = Math.max(0.9, 1 - absRel * 0.08);
        const opacity = absRel > 1.8 ? 0 : Math.max(0.55, 1 - absRel * 0.22);

        el.classList.toggle('is-dragging', isDraggingNow);
        el.classList.toggle('is-active', idx === ui.dexIndex);
        el.style.transform = `translate3d(${tx}px, 0, 0) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(10 - Math.round(absRel * 3));
        el.style.pointerEvents = absRel > 1.4 ? 'none' : 'auto';

        const badge = el.querySelector(`[data-dex-badge="${idx}"]`);
        if (badge) {
          const w = dexItems[idx];
          const st = w.isSpecialMix ? '스페셜 믹스' : (w.collected ? '수집 완료' : '미발견');
          badge.textContent = idx === ui.dexIndex
            ? `#${w.num} · ${st}`
            : `#${w.num}`;
        }
      });

      dotEls.forEach((d, idx) => {
        d.classList.toggle('is-active', idx === ui.dexIndex);
      });

      const curr = dexItems[ui.dexIndex] || dexItems[0];
      ctaBtn.innerHTML = curr.isSpecialMix
        ? `믹스 간식 기록 시 해금 예정 · COMING SOON`
        : (curr.collected
          ? `${escapeHtml(curr.name)} 자세히 보기 ${ARROW_R_SM}`
          : `${escapeHtml(curr.ingredient)} 첫 입 기록하고 해금하기 ${ARROW_R_SM}`);
    }

    // Initial layout without jump
    layoutCards(0, true);
    requestAnimationFrame(() => layoutCards(0, false));

    // Smooth Pointer/Touch Drag with rubber-banding & velocity
    let startX = 0;
    let currentDx = 0;
    let startTime = 0;
    let dragging = false;
    let didSwipe = false;

    const handleDragStart = clientX => {
      startX = clientX;
      currentDx = 0;
      startTime = Date.now();
      dragging = true;
      didSwipe = false;
    };

    const handleDragMove = clientX => {
      if (!dragging) return;
      let dx = clientX - startX;
      if (Math.abs(dx) > 6) didSwipe = true;

      // Edge rubber-band resistance
      if ((ui.dexIndex === 0 && dx > 0) || (ui.dexIndex === dexItems.length - 1 && dx < 0)) {
        dx *= 0.28;
      }
      currentDx = dx;
      layoutCards(currentDx, true);
    };

    const handleDragEnd = () => {
      if (!dragging) return;
      dragging = false;

      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(currentDx) / elapsed; // px/ms
      const threshold = velocity > 0.35 ? 28 : 68;

      if (currentDx < -threshold && ui.dexIndex < dexItems.length - 1) {
        ui.dexIndex += 1;
      } else if (currentDx > threshold && ui.dexIndex > 0) {
        ui.dexIndex -= 1;
      }

      currentDx = 0;
      layoutCards(0, false);
    };

    viewport.addEventListener('touchstart', e => handleDragStart(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchmove', e => handleDragMove(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchend', handleDragEnd, { passive: true });
    viewport.addEventListener('touchcancel', handleDragEnd, { passive: true });

    viewport.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      handleDragStart(e.clientX);
    });
    const onMouseMove = e => handleDragMove(e.clientX);
    const onMouseUp = () => handleDragEnd();
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dexWindowCleanup = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    // Clicking side peek cards glides smoothly to them; clicking center opens detail
    cardEls.forEach(card => {
      card.addEventListener('click', e => {
        if (didSwipe) return;
        if (e.target.closest('[data-dex-like]')) return;
        const idx = Number(card.dataset.dexCard);
        if (idx !== ui.dexIndex) {
          ui.dexIndex = idx;
          layoutCards(0, false);
        } else {
          openActiveDexAction(dexItems[idx]);
        }
      });
    });

    viewport.querySelectorAll('[data-dex-like]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const liked = Store.toggleWaliLike(btn.dataset.dexLike);
        btn.classList.toggle('is-liked', liked);
        btn.classList.toggle('is-unliked', !liked);
        showToast(liked ? '도감에 하트를 눌렀어요 ♥' : '하트를 취소했어요');
      });
    });

    dotEls.forEach(dot => {
      dot.addEventListener('click', () => {
        ui.dexIndex = Number(dot.dataset.dexDot);
        layoutCards(0, false);
      });
    });

    ctaBtn.addEventListener('click', () => {
      openActiveDexAction(dexItems[ui.dexIndex] || dexItems[0]);
    });
  }

  let dexExpanding = false;

  function openActiveDexAction(wali) {
    if (wali.isSpecialMix) {
      showToast(`${wali.ingredient} 스페셜 믹스 왈이는 곧 공개될 예정이에요!`);
      return;
    }
    if (wali.collected) {
      if (dexExpanding) return;
      const shell = document.getElementById('phoneShell');
      const activeCard = screenRoot.querySelector(`.dex-card[data-dex-card="${ui.dexIndex}"]`);
      if (shell && activeCard) {
        dexExpanding = true;
        const shellRect = shell.getBoundingClientRect();
        const cardRect = activeCard.getBoundingClientRect();

        const overlay = document.createElement('div');
        overlay.className = 'dex-expand-overlay';
        overlay.style.left = `${cardRect.left - shellRect.left}px`;
        overlay.style.top = `${cardRect.top - shellRect.top}px`;
        overlay.style.width = `${cardRect.width}px`;
        overlay.style.height = `${cardRect.height}px`;
        overlay.innerHTML = `<img class="dex-expand-overlay__art" src="${wali.image}" alt="" />`;
        shell.appendChild(overlay);

        // Force layout then expand to fill phoneShell
        void overlay.offsetWidth;
        requestAnimationFrame(() => {
          overlay.classList.add('is-expanded');
        });

        setTimeout(() => {
          navigate('dex-detail', { waliId: wali.id, transition: 'dex-expand' });
          overlay.classList.add('is-fading');
          setTimeout(() => {
            overlay.remove();
            dexExpanding = false;
          }, 180);
        }, 260);
      } else {
        navigate('dex-detail', { waliId: wali.id, transition: 'dex-expand' });
      }
    } else {
      const related = Store.getSnacksByWali(wali.id);
      navigate('record', { snackId: related[0] ? related[0].id : 'beef-jerky' });
    }
  }

  // --------------------------------------------------------------------------
  // 05 WALI DEX DETAIL SCREEN (Dynamic Preference + Per-Snack Comparison)
  // --------------------------------------------------------------------------
  function renderDexDetail() {
    const wali = Store.getWali(ui.activeWaliId);
    const snacks = Store.getSnacksByWali(wali.id);
    const logs = Store.getLogsByWali(wali.id);
    const waliPref = Store.getWaliPreference(wali.id);

    const cs = wali.customStats || {};
    const dynamicStats = [
      { key: 'taste5', label: '기호도', value: cs.taste5 ?? waliPref.taste5, color: 'yellow' },
      { key: 'attitude5', label: '첫 입 반응', value: cs.attitude5 ?? waliPref.attitude5, color: 'yellow' },
      { key: 'repurchase5', label: '재급여 의사', value: cs.repurchase5 ?? waliPref.repurchase5, color: 'blue' }
    ];

    let tabBodyHtml = '';
    if (ui.dexDetailTab === 'stats') {
      const statsHtml = dynamicStats.map(st => {
        const dots = [1, 2, 3, 4, 5].map(n => {
          const filled = n <= st.value;
          const cls = filled ? (st.color === 'blue' ? 'is-blue' : 'is-yellow') : '';
          return `<button type="button" class="stat-dot ${cls}" data-stat-key="${st.key}" data-stat-val="${n}" data-stat-label="${st.label}" data-stat-color="${st.color}" aria-label="${st.label} ${n}점"></button>`;
        }).join('');
        return `
          <div class="stat-row" data-stat-row="${st.key}">
            <span class="stat-row__label">${escapeHtml(st.label)}</span>
            <div class="stat-dots">${dots}</div>
            <span class="stat-row__val" data-stat-num="${st.key}">${st.value} / 5</span>
          </div>
        `;
      }).join('');

      const perSnackPrefHtml = snacks.map(s => {
        const sp = Store.getSnackPreference(s.id);
        const barCls = sp.hasWarning ? 'pref-bar-fill--danger' : (sp.scorePct >= 80 ? '' : 'pref-bar-fill--blue');
        return `
          <button type="button" class="pref-snack-item" data-open-snack="${s.id}">
            <div class="pref-snack-item__head">
              <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                <div class="related-card__thumb" style="width:32px; height:32px;">
                  <img src="${s.image}" alt="${escapeHtml(s.name)}" style="width:36px; height:36px;" />
                </div>
                <div style="min-width:0;">
                  <p class="related-card__name" style="font-size:12px;">${escapeHtml(s.name)}</p>
                  <p class="related-card__sub">${escapeHtml(s.texture)} · 기록 ${sp.count}회</p>
                </div>
              </div>
              <span class="pill pill--${sp.badgeTone} pill--xs">${sp.count > 0 ? `${sp.scorePct}% · ${sp.badge}` : '미경험'}</span>
            </div>
            <div class="pref-bar-track">
              <div class="pref-bar-fill ${barCls}" style="width:${sp.count > 0 ? Math.max(10, sp.scorePct) : 0}%;"></div>
            </div>
          </button>
        `;
      }).join('');

      const summaryBarCls = waliPref.hasWarning ? 'pref-bar-fill--danger' : '';
      tabBodyHtml = `
        <div class="pref-summary-card ${waliPref.hasWarning ? 'is-warning' : ''}">
          <div class="pref-summary-top">
            <div>
              <p class="related-card__sub" style="margin-bottom:2px;">${escapeHtml(wali.ingredient)} 원료 종합 선호도</p>
              <span class="pref-score-big">${waliPref.count > 0 ? `${waliPref.scorePct}%` : '기록 없음'}</span>
            </div>
            <span class="pill pill--${waliPref.badgeTone} pill--sm">${waliPref.badge}</span>
          </div>
          <div class="pref-bar-track">
            <div class="pref-bar-fill ${summaryBarCls}" style="width:${waliPref.count > 0 ? Math.max(10, waliPref.scorePct) : 0}%;"></div>
          </div>
          <div class="pref-metrics">
            <span class="pill pill--white pill--xs">완식률 ${waliPref.finishRate}%</span>
            <span class="pill pill--white pill--xs">바로 먹음 ${waliPref.immediateRate}%</span>
            <span class="pill ${waliPref.hasWarning ? 'pill--danger' : 'pill--white'} pill--xs" style="display:inline-flex; align-items:center; gap:3px;">${waliPref.hasWarning ? `${WARN_ICON} 이상반응 ${waliPref.warningCount}회` : '안심 원료'}</span>
          </div>
        </div>

        <div class="stats-list">${statsHtml}</div>

        <p class="form-field__label" style="font-size:13.5px; margin-top:2px;">간식별 선호도 비교</p>
        <div class="pref-snack-list">${perSnackPrefHtml}</div>
      `;
    } else if (ui.dexDetailTab === 'snacks') {
      tabBodyHtml = `
        <div class="log-row-list">
          ${snacks.map(s => {
            const sp = Store.getSnackPreference(s.id);
            return `
              <button type="button" class="log-row-card" data-open-snack="${s.id}">
                <div class="log-row-card__thumb"><img src="${s.image}" alt="${escapeHtml(s.name)}" /></div>
                <div class="log-row-card__info">
                  <p class="log-row-card__title">${escapeHtml(s.name)}</p>
                  <p class="log-row-card__sub">${escapeHtml(s.shortMeta)}</p>
                </div>
                <span class="pill pill--${sp.badgeTone} pill--xs">${sp.count > 0 ? `${sp.scorePct}%` : '미경험'}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else {
      tabBodyHtml = logs.length === 0
        ? `<p style="font-size:12px; color:var(--ink-60); text-align:center; padding:24px 0;">아직 ${escapeHtml(wali.ingredient)} 간식 기록이 없어요.</p>`
        : `
          <div class="timeline-card" style="padding:12px;">
            ${logs.map((l, idx) => {
              const s = Store.getSnack(l.snackId);
              return `
                <div class="timeline-item">
                  <span class="pill ${l.safe === false ? 'pill--danger' : (idx === 0 ? 'pill--yellow' : 'pill--cream')} pill--sm">${formatShortMD(l.date)}</span>
                  <div style="flex:1; min-width:0;">
                    <p class="timeline-item__title">${escapeHtml(s.name)} · ${escapeHtml(l.taste)} ${l.safe === false ? WARN_ICON : ''}</p>
                    <p class="timeline-item__memo">${escapeHtml(l.memo)}</p>
                  </div>
                  ${l.photo ? `<img class="log-photo-thumb" src="${l.photo}" alt="기록 사진" data-dex-photo="${l.id}" />` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
    }

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--yellow">
        <div class="dex-detail-hero">
          <div class="top-bar">
            <button type="button" class="circle-btn circle-btn--white" id="dexDetBack">${ARROW_L}</button>
            <div class="top-actions">
              ${renderHomeIconBtn('white')}
              <button type="button" class="circle-btn circle-btn--white circle-btn--heart ${wali.liked ? 'is-liked' : 'is-unliked'}" id="dexDetLike" aria-label="좋아요">
                <img src="assets/icon-heart.png" alt="" />
              </button>
            </div>
          </div>

          <div class="dex-detail-title-row">
            <div>
              <h1 class="display-title dex-detail-name">${escapeHtml(wali.name)}</h1>
              <div class="dex-detail-tags">
                ${wali.tags.map(t => `<span class="pill pill--white pill--sm">${escapeHtml(t)}</span>`).join('')}
                ${waliPref.hasWarning ? `<span class="pill pill--danger pill--sm" style="display:inline-flex; align-items:center; gap:3px;">${WARN_ICON} 주의 원료</span>` : ''}
              </div>
            </div>
            <span class="dex-detail-num">${wali.num3}</span>
          </div>

          <div class="dex-detail-art dex-detail-art--${wali.id}">
            <img src="${wali.detailImage || wali.image}" alt="${escapeHtml(wali.name)}" />
          </div>
        </div>

        <div class="dex-detail-sheet">
          <div class="sheet-tabs">
            <button type="button" class="sheet-tab ${ui.dexDetailTab === 'stats' ? 'is-active' : ''}" data-dtab="stats">
              <span>취향 스탯</span>
              <span class="sheet-tab__bar"></span>
            </button>
            <button type="button" class="sheet-tab ${ui.dexDetailTab === 'snacks' ? 'is-active' : ''}" data-dtab="snacks">
              <span>관련 간식</span>
              <span class="sheet-tab__bar"></span>
            </button>
            <button type="button" class="sheet-tab ${ui.dexDetailTab === 'logs' ? 'is-active' : ''}" data-dtab="logs">
              <span>기록 (${logs.length})</span>
              <span class="sheet-tab__bar"></span>
            </button>
          </div>

          ${tabBodyHtml}

          <button type="button" class="primary-cta" id="dexDetAddRecord">${PLUS_SM}${escapeHtml(wali.ingredient)} 간식 기록하기</button>
        </div>
      </div>
    `;

    document.getElementById('dexDetBack').addEventListener('click', goBack);
    document.getElementById('dexDetLike').addEventListener('click', () => {
      const liked = Store.toggleWaliLike(wali.id);
      render();
      showToast(liked ? `${wali.name}에 하트를 눌렀어요 ♥` : '하트를 취소했어요');
    });

    screenRoot.querySelectorAll('[data-dtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.dexDetailTab = btn.dataset.dtab;
        render();
      });
    });

    screenRoot.querySelectorAll('[data-stat-key]').forEach(dotBtn => {
      dotBtn.addEventListener('click', () => {
        const key = dotBtn.dataset.statKey;
        const val = Number(dotBtn.dataset.statVal);
        const label = dotBtn.dataset.statLabel;
        const color = dotBtn.dataset.statColor;
        Store.setWaliStat(wali.id, key, val);

        // Update dots & score in-place with zero flicker
        const row = screenRoot.querySelector(`[data-stat-row="${key}"]`);
        if (row) {
          row.querySelectorAll('[data-stat-key]').forEach(b => {
            const n = Number(b.dataset.statVal);
            b.classList.toggle('is-yellow', color === 'yellow' && n <= val);
            b.classList.toggle('is-blue', color === 'blue' && n <= val);
          });
          const numEl = row.querySelector(`[data-stat-num="${key}"]`);
          if (numEl) numEl.textContent = `${val} / 5`;
        }
        showToast(`${label} ${val} / 5로 저장했어요`);
      });
    });

    screenRoot.querySelectorAll('[data-open-snack]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('snack-detail', { snackId: btn.dataset.openSnack, snackFromTab: false });
      });
    });

    screenRoot.querySelectorAll('[data-dex-photo]').forEach(img => {
      img.addEventListener('click', () => {
        const found = logs.find(l => l.id === img.dataset.dexPhoto);
        if (found && found.photo) {
          const sn = Store.getSnack(found.snackId);
          openPhotoPreview(found.photo, `${formatShortMD(found.date)} · ${sn.name}`);
        }
      });
    });

    document.getElementById('dexDetAddRecord').addEventListener('click', () => {
      navigate('record', { snackId: snacks[0] ? snacks[0].id : 'sweetpotato-chip' });
    });
  }

  // --------------------------------------------------------------------------
  // 06-A SNACK CATALOG LIST SCREEN (브랜드 간식 전체 리스트)
  // --------------------------------------------------------------------------
  let snackPhotosPreloaded = false;
  function preloadSnackRealPhotos(snacks) {
    if (snackPhotosPreloaded) return;
    snackPhotosPreloaded = true;
    const run = () => {
      snacks.forEach(s => {
        if (!s.realPhoto) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = s.realPhoto;
      });
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(run, { timeout: 1200 });
    } else {
      setTimeout(run, 180);
    }
  }

  function renderSnacksList() {
    const allSnacks = Store.getSnacks();
    preloadSnackRealPhotos(allSnacks);
    const filters = ['전체', '고구마', '오리안심', '닭가슴살', '연어', '소고기', '황태'];
    const filtered = ui.snackFilter === '전체'
      ? allSnacks
      : allSnacks.filter(s => s.ingredient.includes(ui.snackFilter));

    const filterHtml = filters.map(f => `
      <button type="button" class="pill ${ui.snackFilter === f ? 'pill--yellow' : 'pill--cream'} pill--sm" data-snack-filter="${f}">
        ${f}
      </button>
    `).join('');

    const gridHtml = filtered.map(s => {
      const pref = Store.getSnackPreference(s.id);
      const badgeHtml = pref.count > 0
        ? `<span class="pill pill--${pref.badgeTone} pill--xs" style="position:absolute; top:16px; left:16px; z-index:2; display:inline-flex; align-items:center; gap:3px;">${pref.hasWarning ? `${WARN_ICON} 주의` : `${pref.scorePct}%`}</span>`
        : '';
      return `
        <button type="button" class="snack-catalog-card" data-open-snack="${s.id}">
          ${badgeHtml}
          <div class="snack-catalog-card__thumb">
            <img src="${s.image}" alt="${escapeHtml(s.name)}" />
          </div>
          <p class="snack-catalog-card__name">${escapeHtml(s.name)}</p>
          <p class="snack-catalog-card__meta">${escapeHtml(s.ingredient)} · ${escapeHtml(s.texture.replace(' 식감', ''))}</p>
          <span class="snack-catalog-card__price">${formatWon(s.priceSampler)}~</span>
        </button>
      `;
    }).join('');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <img class="brand-logo" src="assets/logo-dearfirst.png?v=50" alt="DEAR FIRST" />
          <h1 class="top-bar__title">간식</h1>
          ${renderCartIconBtn('snacksCartBtn')}
        </div>

        <div class="snack-switcher">${filterHtml}</div>

        <div class="snack-catalog-grid">${gridHtml}</div>
      </div>
    `;

    document.getElementById('snacksCartBtn').addEventListener('click', () => navigate('cart'));

    screenRoot.querySelectorAll('[data-snack-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.snackFilter = btn.dataset.snackFilter;
        render();
      });
    });

    screenRoot.querySelectorAll('[data-open-snack]').forEach(card => {
      card.addEventListener('click', () => {
        navigate('snack-detail', { snackId: card.dataset.openSnack, snackFromTab: false });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 06 SNACK DETAIL SCREEN
  // --------------------------------------------------------------------------
  const SNACK_DETAIL_SPECS = {
    'DF-CB001': {
      ingredients: '국내산 무항생제 닭가슴살 100%',
      originMethod: '국내산 (HACCP 인증 시설) · 영하 40℃ 동결건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 바삭',
      recommend: '고단백·저지방 식단 관리견 · 음수량 보충이 필요한 아이',
      highlights: [
        { tag: 'POINT 01 · 고단백 저지방', title: '부담 없는 데일리 단백질', desc: '지방을 꼼꼼히 제거해 체중 관리 중인 반려견도 부담 없이 즐길 수 있습니다.' },
        { tag: 'POINT 02 · 2-WAY 급여', title: '바삭하게 또는 물에 불려 급여', desc: '물을 잘 안 마시는 아이에게 미지근한 물에 불려 음수량 보충 간식으로 활용해 보세요.' },
        { tag: 'POINT 03 · 100% 단일 원료', title: '무첨가·무보존제 원물 그대로', desc: '일련번호 DF-CB001 QR 스캔으로 꼬꼬왈이 도감에 바로 기록됩니다.' }
      ]
    },
    'DF-CB002': {
      ingredients: '국내산 무항생제 닭가슴살 100%',
      originMethod: '국내산 (HACCP 인증 시설) · 저온 열풍 건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 쫄깃',
      recommend: '쫄깃한 씹는 식감을 좋아하는 반려견 · 산책 보상용',
      highlights: [
        { tag: 'POINT 01 · 담백한 육향', title: '국내산 닭가슴살 100% 슬라이스', desc: '별도 시즈닝이나 첨가물 없이 원물 본연의 고소한 풍미를 살렸습니다.' },
        { tag: 'POINT 02 · 쫄깃한 식감', title: '저온 건조로 살린 쫄깃한 결', desc: '너무 딱딱하지 않아 소형견부터 대형견까지 즐겁게 씹을 수 있어요.' },
        { tag: 'POINT 03 · 훈련 활용', title: '손으로 간편하게 찢어 급여', desc: '원하는 크기로 나누어 산책·노즈워크 보상 간식으로 활용해 보세요.' }
      ]
    },
    'DF-DM001': {
      ingredients: '국내산 오리안심 100%',
      originMethod: '국내산 (HACCP 인증 시설) · 영하 40℃ 동결건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 바삭',
      recommend: '닭고기 민감견 · 불포화지방산 단백질 보충이 필요한 아이',
      highlights: [
        { tag: 'POINT 01 · 저자극 육류', title: '오리안심 100% 단일 원료', desc: '닭고기에 민감한 아이도 부담 없이 시도할 수 있는 저알러지 육류 단백질입니다.' },
        { tag: 'POINT 02 · 영양 보존', title: '동결건조로 지킨 풍미와 영양', desc: '열 손실을 최소화해 원물 본연의 향과 영양을 그대로 담았습니다.' },
        { tag: 'POINT 03 · 사료 토핑', title: '부숴서 급여하는 입맛 돋움 토핑', desc: '사료를 잘 안 먹는 날 손으로 가볍게 부숴 뿌려주면 기호성이 올라갑니다.' }
      ]
    },
    'DF-DM002': {
      ingredients: '국내산 오리안심 100% (무첨가 · 무보존제)',
      originMethod: '국내산 (HACCP 인증 시설) · 저온 스팀 반건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 말랑·촉촉',
      recommend: '유치기 퍼피 · 치아가 약한 노령견 · 부드러운 식감 선호견',
      highlights: [
        { tag: 'POINT 01 · 저자극 단백질', title: '오리안심 100% 단일 원료', desc: '부드러운 안심 부위만 사용해 소화 부담이 적습니다.' },
        { tag: 'POINT 02 · 스팀 반건조', title: '말랑하고 촉촉한 결', desc: '과도하게 건조하지 않아 원물 본연의 육향과 부드러운 식감을 유지했습니다.' },
        { tag: 'POINT 03 · 훈련 활용', title: '손으로 쉽게 나누어 급여', desc: '산책·노즈워크·기본 훈련 시 원하는 크기로 간편하게 나누어 급여해 보세요.' }
      ]
    },
    'DF-BF001': {
      ingredients: '소고기 우둔살 100% (무첨가)',
      originMethod: '호주산 · 국내 제조 (HACCP 인증) · 저온 열풍 건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 쫄깃',
      recommend: '활발한 성견 · 진한 육향을 좋아하는 입맛 까다로운 아이',
      highlights: [
        { tag: 'POINT 01 · 저지방 우둔살', title: '소고기 우둔살 100% 원물', desc: '지방을 꼼꼼히 제거해 담백하고 건강한 에너지를 채워줍니다.' },
        { tag: 'POINT 02 · 진한 기호성', title: '깊고 진한 소고기 육향', desc: '편식이 심한 반려견의 입맛을 돋우는 데일리 보양 간식입니다.' },
        { tag: 'POINT 03 · 쫄깃한 식감', title: '한 입씩 씹는 즐거움', desc: '적당한 탄력으로 씹는 만족감을 높였습니다.' }
      ]
    },
    'DF-BF002': {
      ingredients: '소고기 힘줄(아킬레스) 100%',
      originMethod: '호주산 · 국내 제조 (HACCP 인증) · 저온 장기 건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 단단·오래 씹는',
      recommend: '씹는 욕구가 강한 반려견 · 치석 케어·스트레스 해소가 필요한 아이',
      highlights: [
        { tag: 'POINT 01 · 천연 콜라겐', title: '소고기 아킬레스 힘줄 100%', desc: '표백제나 경화제 없이 원물 그대로 안전하게 건조했습니다.' },
        { tag: 'POINT 02 · 오래 씹는 츄', title: '스트레스 해소 & 치석 케어', desc: '오래 씹는 활동을 통해 구강 위생과 에너지 발산에 도움을 줍니다.' },
        { tag: 'POINT 03 · 안전한 급여', title: '보호자 관찰 하에 급여 권장', desc: '작아진 끝부분은 삼키지 않도록 확인해 주세요.' }
      ]
    },
    'DF-SM001': {
      ingredients: '노르웨이산 생연어 100% (무첨가)',
      originMethod: '노르웨이산 · 국내 제조 · 영하 40℃ 동결건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 바삭',
      recommend: '피부·모질 관리가 필요한 반려견 · 육류 알러지견',
      highlights: [
        { tag: 'POINT 01 · 노르웨이 생연어', title: '풍부한 오메가3 & 아스타잔틴', desc: '건조한 피부와 윤기 있는 피모 케어에 도움을 줍니다.' },
        { tag: 'POINT 02 · 육류 대체 단백질', title: '어류 100% 단일 원료', desc: '육류 단백질에 민감한 반려견의 첫 어류 간식으로 추천합니다.' },
        { tag: 'POINT 03 · 1cm 한 입 큐브', title: '사료 토핑으로도 딱 좋은 크기', desc: '바삭한 식감 그대로 급여하거나 사료 위에 토핑해 보세요.' }
      ]
    },
    'DF-SM002': {
      ingredients: '노르웨이산 연어껍질 100%',
      originMethod: '노르웨이산 · 국내 제조 · 저온 열풍 건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 오독·질깃',
      recommend: '피모·관절 케어견 · 오독한 스틱형 츄를 좋아하는 아이',
      highlights: [
        { tag: 'POINT 01 · 마린 콜라겐', title: '연어껍질 100% 천연 츄', desc: '오메가3와 마린 콜라겐이 풍부해 피부·모질 건강에 도움을 줍니다.' },
        { tag: 'POINT 02 · 오독·질깃 식감', title: '씹는 재미가 살아있는 스틱형', desc: '오래 씹을 수 있어 치석 관리 간식으로도 인기입니다.' },
        { tag: 'POINT 03 · 무첨가 건조', title: '비린내를 줄인 깔끔한 저온 건조', desc: '첨가물 없이 고소한 연어 향만 남겼습니다.' }
      ]
    },
    'DF-PL001': {
      ingredients: '무염 황태 100% (염분 제거 공정 완료)',
      originMethod: '러시아산 원물 · 국내 염분제거 및 동결건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 바삭',
      recommend: '산책 후 보양 · 기력 회복 · 저지방 식단 관리견',
      highlights: [
        { tag: 'POINT 01 · 철저한 염분 제거', title: '안심 무염 황태 100%', desc: '반려견 신장에 부담 없는 무염 공정으로 매일 급여해도 안심됩니다.' },
        { tag: 'POINT 02 · 고단백 저지방', title: '다이어트·시니어견 보양 간식', desc: '지방 함량이 낮고 아미노산이 풍부해 기력 회복에 좋습니다.' },
        { tag: 'POINT 03 · 3-WAY 활용', title: '트릿 · 사료 토핑 · 황태국', desc: '따뜻한 물에 2분만 불리면 향긋한 황태 보양식이 완성됩니다.' }
      ]
    },
    'DF-PL002': {
      ingredients: '무염 황태 100% (가시·염분 제거)',
      originMethod: '러시아산 원물 · 국내 제조 · 염분 제거 후 저온 건조',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 쫄깃·찢어먹는',
      recommend: '결대로 찢어먹는 식감을 좋아하는 반려견 · 보양 간식',
      highlights: [
        { tag: 'POINT 01 · 가시·염분 제거', title: '안심하고 급여하는 무염 황태채', desc: '수작업 검수로 잔가시와 염분을 꼼꼼히 제거했습니다.' },
        { tag: 'POINT 02 · 쫄깃한 결', title: '손으로 찢어 나누는 교감 간식', desc: '아이 크기에 맞춰 원하는 길이로 찢어 급여할 수 있어요.' },
        { tag: 'POINT 03 · 고소한 풍미', title: '기호성 높은 천연 보양 간식', desc: '기력이 떨어졌을 때나 산책 후 보상으로 챙겨주세요.' }
      ]
    },
    'DF-SP001': {
      ingredients: '국내산 꿀고구마 100%',
      originMethod: '국내산 (해남 · 여주) · 스팀 찜 후 저온 반건조 공법',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 쫄깃',
      recommend: '쫄깃한 식감 선호견 · 배변 활동·장 건강 케어견',
      highlights: [
        { tag: 'POINT 01 · 국내산 꿀고구마', title: '설탕 무첨가 자연 그대로의 단맛', desc: '숙성 꿀고구마 본연의 은은한 단맛으로 기호성이 뛰어납니다.' },
        { tag: 'POINT 02 · 쫄깃한 스틱형', title: '손에 묻지 않는 깔끔한 반건조', desc: '산책이나 이동 중에도 간편하게 급여할 수 있어요.' },
        { tag: 'POINT 03 · 장 건강 케어', title: '풍부한 식이섬유와 베타카로틴', desc: '건강한 배변 리듬 유지에 도움을 줍니다.' }
      ]
    },
    'DF-SP002': {
      ingredients: '국내산 꿀고구마 100% (무첨가 · 무방부제)',
      originMethod: '국내산 (해남 · 여주) · 저온 열풍 건조 (48시간)',
      weightTexture: '20g (FIRST BITE) / 80g (DAILY BITE) · 바삭·오독',
      recommend: '육류 알러지 탐색견 · 바삭한 식감을 좋아하는 소·중·대형견',
      highlights: [
        { tag: 'POINT 01 · 원물 100%', title: '국내산 꿀고구마 단일 원료', desc: '육류 알러지 걱정 없이 안심하고 급여할 수 있는 100% 식물성 간식입니다.' },
        { tag: 'POINT 02 · 바삭·오독 식감', title: '한 입 크기로 손쉽게 쪼개지는 칩', desc: '바삭하고 가벼운 식감으로 훈련용 보상 간식으로도 좋습니다.' },
        { tag: 'POINT 03 · 장 건강 케어', title: '풍부한 식이섬유', desc: '일상 속 건강한 배변 활동에 도움을 줍니다.' }
      ]
    }
  };

  function renderSnackDetail() {
    const snack = Store.getSnack(ui.activeSnackId);
    const wali = Store.getWali(snack.waliId);
    const logs = Store.getLogsBySnack(snack.id);
    const pref = Store.getSnackPreference(snack.id);
    const pet = Store.getActivePet();

    const logsHtml = logs.length === 0
      ? `<div class="timeline-item"><p class="timeline-item__memo">아직 급여 기록이 없어요. 첫 한 입을 기록해 보세요!</p></div>`
      : logs.map((l, idx) => `
          <div class="timeline-item">
            <span class="pill ${l.safe === false ? 'pill--danger' : (idx === 0 ? 'pill--yellow' : 'pill--cream')} pill--sm">${formatShortMD(l.date)}</span>
            <div style="flex:1; min-width:0;">
              <p class="timeline-item__title">${escapeHtml(l.taste)} ${l.safe === false ? `· ${WARN_ICON} 이상 반응` : ''}</p>
              <p class="timeline-item__memo">${escapeHtml(l.memo)}</p>
            </div>
            ${l.photo ? `<img class="log-photo-thumb" src="${l.photo}" alt="기록 사진" data-snack-photo="${l.id}" />` : ''}
          </div>
        `).join('');

    const prefBarCls = pref.hasWarning ? 'pref-bar-fill--danger' : (pref.scorePct >= 80 ? '' : 'pref-bar-fill--blue');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight screen-body--snack-detail">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="snackBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">간식 상세</h1>
          <div class="top-actions">
            ${renderHomeIconBtn('cream')}
            ${renderCartIconBtn('snackCartTopBtn')}
          </div>
        </div>

        <div class="snack-hero-card">
          <div class="snack-hero-photo-wrap">
            <button type="button" class="snack-hero-photo-btn" id="snackHeroPhotoBtn" aria-label="실물 패키지 사진 크게 보기">
              <img src="${snack.realPhoto || snack.image}" alt="${escapeHtml(snack.name)}" decoding="async" fetchpriority="high" />
            </button>
            <button type="button" class="circle-btn circle-btn--white circle-btn--heart snack-hero-like ${snack.liked ? 'is-liked' : 'is-unliked'}" id="snackLikeBtn" aria-label="찜하기">
              <img src="assets/icon-heart.png" alt="" />
            </button>
          </div>
          <h2 class="display-title snack-hero-name">${escapeHtml(snack.name)}</h2>
          <div class="snack-tags">
            <span class="pill pill--yellow pill--sm">${escapeHtml(snack.ingredient)}</span>
            <span class="pill pill--blue pill--sm">${escapeHtml(snack.texture)}</span>
            ${pref.hasWarning ? `<span class="pill pill--danger pill--sm" style="display:inline-flex; align-items:center; gap:3px;">${WARN_ICON} 주의</span>` : ''}
          </div>
        </div>

        <div class="pref-summary-card ${pref.hasWarning ? 'is-warning' : ''}">
          <div class="pref-summary-top">
            <div>
              <p class="related-card__sub" style="margin-bottom:2px;">${escapeHtml(pet.name)}의 이 간식 선호도</p>
              <span class="pref-score-big">${pref.count > 0 ? `${pref.scorePct}%` : '아직 미경험'}</span>
            </div>
            <span class="pill pill--${pref.badgeTone} pill--sm">${pref.badge}</span>
          </div>
          <div class="pref-bar-track">
            <div class="pref-bar-fill ${prefBarCls}" style="width:${pref.count > 0 ? Math.max(10, pref.scorePct) : 0}%;"></div>
          </div>
          <div class="pref-metrics">
            <span class="pill pill--white pill--xs">완식률 ${pref.finishRate}%</span>
            <span class="pill pill--white pill--xs">바로 먹음 ${pref.immediateRate}%</span>
            <span class="pill ${pref.hasWarning ? 'pill--danger' : 'pill--white'} pill--xs" style="display:inline-flex; align-items:center; gap:3px;">${pref.hasWarning ? `${WARN_ICON} 이상반응 ${pref.warningCount}회` : '안심 기록'}</span>
          </div>
        </div>

        <button type="button" class="connected-wali-banner ${wali.collected ? '' : 'is-locked'}" id="snackGoWali">
          <div class="connected-wali-avatar">
            <img src="${wali.avatar}" alt="${escapeHtml(wali.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__sub" style="font-size:10px;">${wali.collected ? '연결된 왈이 도감' : '연결된 왈이 도감 · 미발견'}</p>
            <p class="log-row-card__title" style="font-size:13px;">${escapeHtml(wali.name)}</p>
          </div>
          <span class="circle-btn circle-btn--34 circle-btn--white">${ARROW_R_SM}</span>
        </button>

        <div class="timeline-card">
          <div class="section-header">
            <h2 class="section-header__title" style="font-size:14px;">${escapeHtml(pet.name)}의 반응 기록</h2>
            <span class="pill pill--blue pill--sm">${logs.length}회 만나봤어요</span>
          </div>
          ${logsHtml}
        </div>

        ${(() => {
          const spec = SNACK_DETAIL_SPECS[snack.code] || {
            ingredients: snack.ingredient || '100% 단일 원료',
            originMethod: '국내산 · 저온 건조 공법',
            weightTexture: `20g / 80g · ${snack.texture || '단일 원료'}`,
            recommend: '첫 취향 탐색 중인 모든 반려견',
            highlights: []
          };
          return `
            <div class="snack-spec-card" id="snackSpecCard">
              <button type="button" class="snack-spec-toggle" id="snackSpecToggleBtn" aria-expanded="false">
                <span class="snack-spec-toggle__label">상세 정보 더보기</span>
                <span class="snack-spec-toggle__chev" aria-hidden="true">▾</span>
              </button>
              <div class="snack-spec-body" id="snackSpecBody" hidden>
                <div class="snack-spec-section">
                  <p class="snack-spec-heading">PRODUCT SPECIFICATIONS</p>
                  <dl class="snack-spec-table">
                    <div class="snack-spec-row">
                      <dt>원재료 구성</dt>
                      <dd>${escapeHtml(spec.ingredients)}</dd>
                    </div>
                    <div class="snack-spec-row">
                      <dt>원산지 · 공법</dt>
                      <dd>${escapeHtml(spec.originMethod)}</dd>
                    </div>
                    <div class="snack-spec-row">
                      <dt>중량 · 식감</dt>
                      <dd>${escapeHtml(spec.weightTexture).replace(' · ', ' ·<br />')}</dd>
                    </div>
                    <div class="snack-spec-row">
                      <dt>추천 대상</dt>
                      <dd>${escapeHtml(spec.recommend)}</dd>
                    </div>
                  </dl>
                </div>
                ${spec.highlights.length > 0 ? `
                  <div class="snack-spec-section">
                    <p class="snack-spec-heading">WHY THIS TREAT</p>
                    <div class="snack-hl-list">
                      ${spec.highlights.map((h, i) => `
                        <div class="snack-hl-row">
                          <span class="snack-hl-num">0${i + 1}</span>
                          <div class="snack-hl-text">
                            <span class="snack-hl-tag">${escapeHtml(h.tag)}</span>
                            <h4 class="snack-hl-title">${escapeHtml(h.title)}</h4>
                            <p class="snack-hl-desc">${escapeHtml(h.desc)}</p>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        })()}

        <div class="snack-detail-sticky-cta">
          <div class="cta-row-2">
            <button type="button" class="cta-btn cta-btn--cream" id="snackReorderBtn">${logs.length > 0 ? '다시 구매하기' : '구매하기'}</button>
            <button type="button" class="cta-btn cta-btn--yellow" id="snackAddLogBtn">${PLUS_SM}반응 기록하기</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('snackBackBtn').addEventListener('click', () => {
      if (ui.snackFromTab) navigate('home', { replace: true });
      else goBack();
    });

    document.getElementById('snackCartTopBtn').addEventListener('click', () => navigate('cart'));

    document.getElementById('snackLikeBtn').addEventListener('click', () => {
      const liked = Store.toggleSnackLike(snack.id);
      render();
      showToast(liked ? `${snack.name}을 찜했어요 ♥` : '찜을 취소했어요');
    });

    const snackHeroPhotoBtn = document.getElementById('snackHeroPhotoBtn');
    if (snackHeroPhotoBtn) {
      snackHeroPhotoBtn.addEventListener('click', () => {
        openPhotoPreview(snack.realPhoto || snack.image, `${snack.name} · 실물 패키지`);
      });
    }

    const snackSpecToggleBtn = document.getElementById('snackSpecToggleBtn');
    const snackSpecBody = document.getElementById('snackSpecBody');
    if (snackSpecToggleBtn && snackSpecBody) {
      snackSpecToggleBtn.addEventListener('click', () => {
        const isOpen = !snackSpecBody.hidden;
        snackSpecBody.hidden = isOpen;
        snackSpecToggleBtn.classList.toggle('is-open', !isOpen);
        snackSpecToggleBtn.setAttribute('aria-expanded', String(!isOpen));
        const lbl = snackSpecToggleBtn.querySelector('.snack-spec-toggle__label');
        if (lbl) lbl.textContent = !isOpen ? '상세 정보 접기' : '상세 정보 더보기';
      });
    }

    document.getElementById('snackGoWali').addEventListener('click', () => {
      if (wali.collected) {
        navigate('dex-detail', { waliId: wali.id });
      } else {
        const walis = Store.getWalis();
        const idx = walis.findIndex(w => w.id === wali.id);
        navigate('dex', { dexIndex: idx >= 0 ? idx : 0 });
      }
    });

    document.getElementById('snackAddLogBtn').addEventListener('click', () => {
      navigate('record', { snackId: snack.id });
    });

    screenRoot.querySelectorAll('[data-snack-photo]').forEach(img => {
      img.addEventListener('click', () => {
        const found = logs.find(l => l.id === img.dataset.snackPhoto);
        if (found && found.photo) {
          openPhotoPreview(found.photo, `${formatShortMD(found.date)} · ${snack.name}`);
        }
      });
    });

    document.getElementById('snackReorderBtn').addEventListener('click', () => {
      let pickedSize = 'sampler';
      const renderBuySheet = () => {
        openSheet(`
          <h3 class="sheet-title">${escapeHtml(snack.name)} 구매 옵션</h3>
          <p class="sheet-sub">${escapeHtml(snack.code)} · ${escapeHtml(snack.ingredient)} · ${escapeHtml(snack.texture)}</p>
          <div class="sheet-list" style="margin-bottom:16px;">
            <button type="button" class="log-row-card ${pickedSize === 'sampler' ? 'log-row-card--cta' : ''}" id="optSampler">
              <div class="log-row-card__thumb"><img src="${snack.image}" alt="" /></div>
              <div class="log-row-card__info">
                <p class="log-row-card__title">20g 샘플러 (첫 입 테스트용)</p>
                <p class="log-row-card__sub">RE:BITE -25% 적용 가능</p>
              </div>
              <span class="price-text" style="font-size:13.5px;">${formatWon(snack.priceSampler || 4900)}</span>
            </button>
            <button type="button" class="log-row-card ${pickedSize === 'full' ? 'log-row-card--cta' : ''}" id="optFull">
              <div class="log-row-card__thumb"><img src="${snack.image}" alt="" /></div>
              <div class="log-row-card__info">
                <p class="log-row-card__title">80g 본품 패키지</p>
                <p class="log-row-card__sub">기호성 확인 후 대용량 급여 추천</p>
              </div>
              <span class="price-text" style="font-size:13.5px;">${formatWon(snack.priceFull || 12900)}</span>
            </button>
          </div>
          <div class="cta-row-2">
            <button type="button" class="cta-btn cta-btn--cream" id="addToCartSheetBtn">장바구니 담기</button>
            <button type="button" class="cta-btn cta-btn--yellow" id="buyNowSheetBtn">바로 주문하기 ${ARROW_R_SM}</button>
          </div>
        `, container => {
          container.querySelector('#optSampler').addEventListener('click', () => { pickedSize = 'sampler'; renderBuySheet(); });
          container.querySelector('#optFull').addEventListener('click', () => { pickedSize = 'full'; renderBuySheet(); });
          container.querySelector('#addToCartSheetBtn').addEventListener('click', () => {
            Store.addToCart({ snackId: snack.id, sizeType: pickedSize, qty: 1, rebite: pickedSize === 'sampler' });
            closeSheet();
            render();
            showToast('장바구니에 담았어요!');
          });
          container.querySelector('#buyNowSheetBtn').addEventListener('click', () => {
            Store.addToCart({ snackId: snack.id, sizeType: pickedSize, qty: 1, rebite: pickedSize === 'sampler' });
            closeSheet();
            navigate('cart');
          });
        });
      };
      renderBuySheet();
    });

    screenRoot.querySelectorAll('[data-switch-snack]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.activeSnackId = btn.dataset.switchSnack;
        render();
      });
    });
  }

  // --------------------------------------------------------------------------
  // 07 PRODUCT QR SCAN SCREEN (REAL CAMERA + LIVE DECODER)
  // --------------------------------------------------------------------------
  function renderQR() {
    screenRoot.innerHTML = `
      <div class="screen-body screen-body--qr">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="qrBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">제품 QR 스캔</h1>
          ${renderHomeIconBtn('cream')}
        </div>

        <div class="qr-center-stage">
          <div class="qr-copy">
            <h2 class="display-title">패키지 QR을 맞춰주세요</h2>
            <p>스캔하면 간식 정보와 캘린더 기록이 바로 연결돼요</p>
          </div>

          <div class="qr-viewfinder" id="qrViewfinder">
            <video class="qr-video" id="qrVideo" playsinline autoplay muted></video>
            <img class="qr-freeze-frame" id="qrFreezeFrame" alt="인식된 QR 화면" />
            <div class="qr-viewfinder__shade"></div>

            <div class="qr-viewfinder__top">
              <button type="button" class="pill pill--white pill--xs" id="qrFlipBtn">AUTO FOCUS</button>
              <button type="button" class="circle-btn circle-btn--34 circle-btn--blue" id="qrFlashBtn" aria-label="플래시 토글">
                <img src="assets/icon-bolt.png" alt="플래시" width="15" height="18" style="object-fit:contain;" />
              </button>
            </div>

            <div class="qr-target-box" id="qrTargetBox">
              <span class="qr-corner qr-corner--tl"></span>
              <span class="qr-corner qr-corner--tr"></span>
              <span class="qr-corner qr-corner--bl"></span>
              <span class="qr-corner qr-corner--br"></span>
              <div class="qr-focusing-badge" id="qrFocusingBadge">
                <span class="qr-focus-ring" aria-hidden="true"></span>
                <span class="qr-focus-label">포커스 맞추는 중...</span>
              </div>
              <div class="qr-detected-badge" id="qrDetectedBadge">
                <span class="qr-detected-check">✓</span>
                <span class="qr-detected-label" id="qrDetectedLabel">QR 인식 완료!</span>
              </div>
              <div class="qr-target-idle" id="qrIdleOverlay">
                <span class="pill pill--blue pill--sm">FIRST BITE QR</span>
                <p class="qr-target-idle__title">패키지 QR 코드 정렬</p>
                <p class="qr-target-idle__sub" id="qrStatusSub">카메라를 시작하는 중...</p>
              </div>
            </div>

            <div class="qr-viewfinder__foot">
              <span class="qr-status-pill" id="qrBottomStatus">사각형 안에 QR 코드를 맞춰주세요</span>
            </div>
          </div>

          <div class="qr-manual-card" style="width:100%;">
            <p class="qr-manual-card__title">QR을 찾기 어렵나요? 코드를 입력하세요</p>
            <div class="qr-input-row">
              <input type="text" class="qr-code-input" id="qrManualInput" placeholder="예: DF-SP002 입력" autocomplete="off" />
              <button type="button" class="qr-register-btn" id="qrManualSubmit">등록</button>
            </div>
          </div>
        </div>

        <div class="cta-row-2">
          <label class="cta-btn cta-btn--cream" for="qrImageUpload" style="cursor:pointer;">
            QR 사진으로 스캔
            <input type="file" id="qrImageUpload" accept="image/*" hidden />
          </label>
          <button type="button" class="cta-btn cta-btn--yellow" id="qrShowSamplesBtn">테스트 QR 보기</button>
        </div>
      </div>
    `;

    const viewfinder = document.getElementById('qrViewfinder');
    const videoEl = document.getElementById('qrVideo');
    const freezeImg = document.getElementById('qrFreezeFrame');
    const detectedLabel = document.getElementById('qrDetectedLabel');
    const statusSub = document.getElementById('qrStatusSub');
    const bottomStatus = document.getElementById('qrBottomStatus');
    const flashBtn = document.getElementById('qrFlashBtn');

    const handleQRDetected = (rawText, snapshotUrl) => {
      QR.stop();
      const matched = Store.findSnackByQR(rawText);
      viewfinder.classList.remove('is-focusing');
      detectedLabel.textContent = matched ? `${matched.name} 인식 완료!` : 'QR 인식 완료!';
      bottomStatus.textContent = '인식 완료 · 제품 정보를 불러오는 중...';

      if (snapshotUrl && freezeImg) {
        freezeImg.src = snapshotUrl;
        viewfinder.classList.add('is-live', 'is-detected');
        setTimeout(() => {
          viewfinder.classList.remove('is-live', 'is-detected');
          openQRResultSheet(rawText);
        }, 1650);
      } else {
        viewfinder.classList.add('is-detected');
        setTimeout(() => {
          viewfinder.classList.remove('is-live', 'is-detected');
          openQRResultSheet(rawText);
        }, 950);
      }
    };

    const startCameraNow = () => {
      QR.start(videoEl, {
        onResult: handleQRDetected,
        onStateChange: (status, msg) => {
          if (status === 'live') {
            viewfinder.classList.remove('is-focusing');
            viewfinder.classList.add('is-live');
            bottomStatus.textContent = '사각형 안에 패키지 QR을 맞춰주세요';
          } else if (status === 'focusing') {
            viewfinder.classList.add('is-live', 'is-focusing');
            bottomStatus.textContent = 'QR 감지됨 · 포커스를 맞추고 있어요...';
          } else if (status === 'starting') {
            viewfinder.classList.remove('is-live', 'is-focusing');
            statusSub.textContent = msg;
            bottomStatus.textContent = msg;
          } else {
            viewfinder.classList.remove('is-live', 'is-focusing');
            statusSub.textContent = '카메라 연결 대기 중';
            bottomStatus.textContent = '카메라 미연결 · 아래 코드 입력 또는 사진 스캔';
            showToast(msg);
          }
        }
      });
    };

    startCameraNow();

    document.getElementById('qrBackBtn').addEventListener('click', goBack);

    const handleFlashToggle = async () => {
      const res = await QR.toggleFlash();
      if (flashBtn) {
        flashBtn.classList.toggle('circle-btn--yellow', res.isOn);
        flashBtn.classList.toggle('circle-btn--blue', !res.isOn);
      }
      if (res.simulated) {
        viewfinder.style.filter = res.isOn ? 'brightness(1.18)' : '';
      }
      if (res.reason) showToast(res.reason);
      else showToast(res.isOn ? '플래시를 켰어요 ⚡' : '플래시를 껐어요');
    };

    flashBtn.addEventListener('click', handleFlashToggle);

    // AUTO FOCUS button triggers hardware autofocus (does NOT flip camera)
    const triggerAutoFocus = async () => {
      const ok = await QR.refocus();
      showToast(ok ? '초점을 다시 맞췄어요' : '자동 초점이 활성화되어 있어요');
    };
    document.getElementById('qrFlipBtn').addEventListener('click', triggerAutoFocus);
    document.getElementById('qrTargetBox').addEventListener('click', triggerAutoFocus);

    // Manual code registration
    const manualInput = document.getElementById('qrManualInput');
    const submitManual = () => {
      const val = manualInput.value.trim();
      if (!val) return showToast('제품 코드를 입력해 주세요 (예: DF-SP002)');
      handleQRDetected(val);
    };
    document.getElementById('qrManualSubmit').addEventListener('click', submitManual);
    manualInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') submitManual();
    });

    // Decode QR from uploaded image file
    document.getElementById('qrImageUpload').addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const decoded = await QR.decodeImageFile(file);
        handleQRDetected(decoded);
      } catch (err) {
        showToast(err.message || 'QR 인식에 실패했어요.');
      }
      e.target.value = '';
    });

    // Show real scannable test QR codes (all 12 official product serial numbers)
    document.getElementById('qrShowSamplesBtn').addEventListener('click', () => {
      const sampleList = Store.getSnacks().map(s => ({
        code: s.code,
        label: s.name,
        sub: `${Store.getWali(s.waliId).name} 해금`
      }));

      const gridHtml = sampleList.map(item => {
        const qrImg = QR.createQRDataURL(item.code);
        return `
          <button type="button" class="sheet-qr-card" data-sim-qr="${item.code}">
            <div class="sheet-qr-card__code-img">
              ${qrImg ? `<img src="${qrImg}" alt="${item.code} QR" />` : `<span style="font-size:11px;font-weight:700;">${item.code}</span>`}
            </div>
            <p class="related-card__name" style="font-size:12px;">${item.label}</p>
            <p class="related-card__sub">${item.code} · ${item.sub}</p>
          </button>
        `;
      }).join('');

      openSheet(`
        <h3 class="sheet-title">테스트용 패키지 QR 코드</h3>
        <p class="sheet-sub">실제 카메라로 비춰서 스캔하거나, 카드를 탭해 즉시 인식 결과를 체험할 수 있어요.</p>
        <div class="sheet-qr-grid">${gridHtml}</div>
      `, container => {
        container.querySelectorAll('[data-sim-qr]').forEach(btn => {
          btn.addEventListener('click', () => {
            const code = btn.dataset.simQr;
            closeSheet();
            handleQRDetected(code);
          });
        });
      });
    });
  }

  function openQRResultSheet(rawText) {
    const matched = Store.findSnackByQR(rawText);

    if (matched) {
      const wali = Store.getWali(matched.waliId);
      openSheet(`
        <span class="pill pill--yellow" style="margin-bottom:8px;">QR 인식 완료</span>
        <h3 class="sheet-title">${escapeHtml(matched.name)}</h3>
        <p class="sheet-sub">인식된 코드: ${escapeHtml(rawText)} · 연결 도감: ${escapeHtml(wali.name)}</p>

        <div class="log-row-card" style="margin-bottom:16px;">
          <div class="log-row-card__thumb">
            <img src="${matched.image}" alt="${escapeHtml(matched.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__title">${escapeHtml(matched.name)}</p>
            <p class="log-row-card__sub">${escapeHtml(matched.shortMeta)}</p>
          </div>
          <span class="pill pill--blue pill--xs">${matched.code}</span>
        </div>

        <div class="cta-row-2">
          <button type="button" class="cta-btn cta-btn--cream" id="qrResSnackBtn">간식 상세 보기</button>
          <button type="button" class="cta-btn cta-btn--yellow" id="qrResLogBtn">${PLUS_SM}바로 기록하기</button>
        </div>
      `, container => {
        container.querySelector('#qrResSnackBtn').addEventListener('click', () => {
          closeSheet();
          navigate('snack-detail', { snackId: matched.id, snackFromTab: false });
        });
        container.querySelector('#qrResLogBtn').addEventListener('click', () => {
          closeSheet();
          navigate('record', { snackId: matched.id, date: ui.selectedDate });
        });
      });
    } else {
      // Any general QR code scanned! Still works gracefully!
      openSheet(`
        <span class="pill pill--blue" style="margin-bottom:8px;">일반 QR 인식됨</span>
        <h3 class="sheet-title">QR 코드를 읽었어요!</h3>
        <p class="sheet-sub" style="word-break:break-all;">내용: ${escapeHtml(rawText)}</p>
        <p class="sheet-sub">DEAR FIRST 패키지 코드(예: DF-SP002)가 아니지만, 원하시는 간식으로 바로 기록을 연결할 수 있어요.</p>
        <div class="cta-row-2">
          <button type="button" class="cta-btn cta-btn--cream" id="qrResRetryBtn">다시 스캔</button>
          <button type="button" class="cta-btn cta-btn--yellow" id="qrResRecordAnyBtn">기록 화면 열기</button>
        </div>
      `, container => {
        container.querySelector('#qrResRetryBtn').addEventListener('click', () => {
          closeSheet();
          render();
        });
        container.querySelector('#qrResRecordAnyBtn').addEventListener('click', () => {
          closeSheet();
          navigate('record', { date: ui.selectedDate });
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 08 CART SCREEN (Figma v3 장바구니)
  // --------------------------------------------------------------------------
  function renderCart() {
    const cart = Store.getCart();
    const totals = Store.getCartTotals();
    const allChecked = cart.length > 0 && totals.selectedCount === cart.length;

    const itemsHtml = cart.length === 0
      ? `
        <div class="snack-hero-card" style="padding:36px 20px;">
          <p class="bento-card__name">장바구니가 비어 있어요</p>
          <p class="bento-card__desc" style="margin-bottom:8px;">간식 상세에서 마음에 드는 간식을 담아보세요</p>
          <button type="button" class="pill pill--yellow" id="cartGoSnacksBtn">간식 둘러보기 ${ARROW_R_SM}</button>
        </div>
      `
      : cart.map(item => {
          const snack = Store.getSnack(item.snackId);
          return `
            <div class="cart-card">
              <div class="cart-card__row">
                <button type="button" class="cart-check-circle ${item.selected ? 'is-checked' : ''}" data-cart-toggle="${item.id}" aria-label="선택">
                  ${item.selected ? '✓' : ''}
                </button>
                <div class="cart-thumb">
                  <img src="${snack.image}" alt="${escapeHtml(snack.name)}" />
                </div>
                <div class="log-row-card__info">
                  <p class="log-row-card__title" style="font-size:13.5px;">${escapeHtml(snack.name)}</p>
                  <p class="log-row-card__sub">${escapeHtml(item.optionLabel)}</p>
                  ${item.rebite ? `<span class="pill pill--yellow pill--xs" style="margin-top:4px;">RE:BITE -25%</span>` : ''}
                </div>
                <button type="button" style="font-size:12px; color:var(--ink-45); padding:4px;" data-cart-remove="${item.id}" aria-label="삭제">✕</button>
              </div>

              <div class="cart-card__bottom">
                <div class="qty-stepper">
                  <button type="button" data-cart-dec="${item.id}" style="color:var(--ink-60); font-weight:700;">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-inc="${item.id}" style="font-weight:700;">+</button>
                </div>
                <span class="price-text">${formatWon(item.unitPrice * item.qty)}</span>
              </div>
            </div>
          `;
        }).join('');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="cartBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">장바구니</h1>
          <div class="top-actions">
            <span class="pill pill--yellow pill--sm">${cart.length}개</span>
            ${renderHomeIconBtn('cream')}
          </div>
        </div>

        ${cart.length > 0 ? `
          <div class="cart-select-row">
            <button type="button" style="display:flex; align-items:center; gap:8px; font-size:12px; font-weight:700;" id="cartToggleAllBtn">
              <span class="cart-check-circle ${allChecked ? 'is-checked' : ''}">${allChecked ? '✓' : ''}</span>
              <span>전체 선택 (${totals.selectedCount} / ${totals.totalCount})</span>
            </button>
            <button type="button" style="font-size:11px; color:var(--ink-55);" id="cartDeleteSelBtn">선택 삭제</button>
          </div>
        ` : ''}

        ${itemsHtml}

        ${cart.length > 0 ? `
          <div class="price-summary-card">
            <div class="price-summary-row">
              <span>총 상품 금액</span>
              <strong>${formatWon(totals.subtotal)}</strong>
            </div>
            <div class="price-summary-row">
              <span>배송비</span>
              <strong>${totals.shipping === 0 ? '무료' : formatWon(totals.shipping)}</strong>
            </div>
            <div class="price-summary-total">
              <span>결제 예정 금액</span>
              <strong>${formatWon(totals.total)}</strong>
            </div>
          </div>

          <button type="button" class="primary-cta" id="cartOrderBtn">
            ${totals.selectedCount > 0 ? `${formatWon(totals.total)} 주문하기 ${ARROW_R_SM}` : '주문할 상품을 선택해 주세요'}
          </button>
        ` : ''}
      </div>
    `;

    document.getElementById('cartBackBtn').addEventListener('click', goBack);
    const goSnacksBtn = document.getElementById('cartGoSnacksBtn');
    if (goSnacksBtn) {
      goSnacksBtn.addEventListener('click', () => navigate('snacks'));
    }

    const toggleAllBtn = document.getElementById('cartToggleAllBtn');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        Store.toggleAllCart(!allChecked);
        render();
      });
    }

    const delSelBtn = document.getElementById('cartDeleteSelBtn');
    if (delSelBtn) {
      delSelBtn.addEventListener('click', () => {
        Store.removeSelectedCart();
        render();
        showToast('선택한 상품을 삭제했어요');
      });
    }

    screenRoot.querySelectorAll('[data-cart-toggle]').forEach(btn => {
      btn.addEventListener('click', () => { Store.toggleCartItem(btn.dataset.cartToggle); render(); });
    });
    screenRoot.querySelectorAll('[data-cart-inc]').forEach(btn => {
      btn.addEventListener('click', () => { Store.updateCartQty(btn.dataset.cartInc, 1); render(); });
    });
    screenRoot.querySelectorAll('[data-cart-dec]').forEach(btn => {
      btn.addEventListener('click', () => { Store.updateCartQty(btn.dataset.cartDec, -1); render(); });
    });
    screenRoot.querySelectorAll('[data-cart-remove]').forEach(btn => {
      btn.addEventListener('click', () => { Store.removeCartItem(btn.dataset.cartRemove); render(); });
    });

    const orderBtn = document.getElementById('cartOrderBtn');
    if (orderBtn) {
      orderBtn.addEventListener('click', () => {
        if (totals.selectedCount === 0) return showToast('주문할 상품을 1개 이상 선택해 주세요');
        navigate('checkout');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 09 CHECKOUT SCREEN (Figma v3 주문 / 결제)
  // --------------------------------------------------------------------------
  function renderCheckout() {
    const totals = Store.getCartTotals();
    const addr = Store.getAddress();
    const firstItem = totals.selectedItems[0];
    const firstSnack = firstItem ? Store.getSnack(firstItem.snackId) : Store.getSnack('sweetpotato-chip');
    const summaryLabel = totals.selectedCount > 1
      ? `${firstSnack.name} 외 ${totals.selectedCount - 1}건`
      : firstSnack.name;

    const payMethods = ['카카오페이', '신용 · 체크카드', '토스페이', '네이버페이'];
    const memoPresets = [
      '문 앞에 놓아주세요 (왈이가 짖을 수 있어요)',
      '경비실에 맡겨주세요',
      '배송 전 연락 부탁드려요',
      '직접 수령할게요'
    ];

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="chkBackBtn">${ARROW_L}</button>
          <h1 class="top-bar__title">주문 / 결제</h1>
          <div class="top-actions">
            <span class="pill pill--cream pill--sm">${totals.selectedCount}건</span>
            ${renderHomeIconBtn('cream')}
          </div>
        </div>

        <div class="delivery-card">
          <div class="section-header">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-size:13px; font-weight:700;">배송지</span>
              <span class="pill pill--yellow pill--xs">기본 배송지</span>
            </div>
            <button type="button" class="pill pill--white pill--xs" id="chkEditAddrBtn">변경</button>
          </div>
          <p class="log-row-card__title" style="font-size:12.5px;">${escapeHtml(addr.recipient)} · ${escapeHtml(addr.phone)}</p>
          <p class="log-row-card__sub" style="font-size:11px;">${escapeHtml(addr.address)}</p>
          <button type="button" class="delivery-memo-select" id="chkMemoBtn">
            <span>${escapeHtml(addr.memo)}</span>
            <span>▾</span>
          </button>
        </div>

        <div class="log-row-card" style="padding:12px 16px;">
          <div class="log-row-card__thumb">
            <img src="${firstSnack.image}" alt="${escapeHtml(firstSnack.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__title">주문 상품 (${totals.selectedCount}건)</p>
            <p class="log-row-card__sub">${escapeHtml(summaryLabel)}</p>
          </div>
          <span class="price-text" style="font-size:13.5px;">${formatWon(totals.subtotal)}</span>
        </div>

        <div class="form-field">
          <p class="form-field__label">결제 수단</p>
          <div class="pay-grid">
            ${payMethods.map(pm => `
              <button type="button" class="pay-option ${ui.paymentMethod === pm ? 'is-selected' : ''}" data-pay-method="${pm}">
                <span>${pm}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="price-summary-card">
          <div class="price-summary-row">
            <span>총 상품 금액</span>
            <strong>${formatWon(totals.subtotal)}</strong>
          </div>
          <div class="price-summary-row">
            <span>배송비</span>
            <strong>${totals.shipping === 0 ? '무료' : formatWon(totals.shipping)}</strong>
          </div>
          <div class="checkout-final-box">
            <span>최종 결제 금액</span>
            <strong>${formatWon(totals.total)}</strong>
          </div>
        </div>

        <p style="font-size:10px; color:var(--ink-55); text-align:center; margin:auto 0 0;">
          주문 내용을 확인했으며 결제 진행에 동의합니다
        </p>

        <button type="button" class="primary-cta" id="chkPayBtn" style="margin-top:0;">
          ${formatWon(totals.total)} 결제하기
        </button>
      </div>
    `;

    document.getElementById('chkBackBtn').addEventListener('click', goBack);

    document.getElementById('chkEditAddrBtn').addEventListener('click', () => {
      openSheet(`
        <h3 class="sheet-title">배송지 변경</h3>
        <p class="sheet-sub">받으실 분 정보와 주소를 수정해 주세요.</p>
        <div class="sheet-list" style="margin-bottom:14px;">
          <input type="text" class="qr-code-input" id="addrRecip" value="${escapeHtml(addr.recipient)}" placeholder="받는 분" style="background:var(--bg-cream);" />
          <input type="text" class="qr-code-input" id="addrPhone" value="${escapeHtml(addr.phone)}" placeholder="연락처" style="background:var(--bg-cream);" />
          <input type="text" class="qr-code-input" id="addrLine" value="${escapeHtml(addr.address)}" placeholder="주소" style="background:var(--bg-cream);" />
        </div>
        <button type="button" class="primary-cta" id="saveAddrBtn">배송지 저장</button>
      `, container => {
        container.querySelector('#saveAddrBtn').addEventListener('click', () => {
          Store.updateAddress({
            recipient: container.querySelector('#addrRecip').value.trim() || addr.recipient,
            phone: container.querySelector('#addrPhone').value.trim() || addr.phone,
            address: container.querySelector('#addrLine').value.trim() || addr.address
          });
          closeSheet();
          render();
          showToast('배송지를 변경했어요');
        });
      });
    });

    document.getElementById('chkMemoBtn').addEventListener('click', () => {
      openSheet(`
        <h3 class="sheet-title">배송 요청사항</h3>
        <p class="sheet-sub">기사님께 전달할 메모를 선택해 주세요.</p>
        <div class="sheet-list">
          ${memoPresets.map(m => `
            <button type="button" class="log-row-card ${addr.memo === m ? 'log-row-card--cta' : ''}" data-pick-memo="${escapeHtml(m)}">
              <span class="log-row-card__title">${escapeHtml(m)}</span>
            </button>
          `).join('')}
        </div>
      `, container => {
        container.querySelectorAll('[data-pick-memo]').forEach(btn => {
          btn.addEventListener('click', () => {
            Store.updateAddress({ memo: btn.dataset.pickMemo });
            closeSheet();
            render();
          });
        });
      });
    });

    screenRoot.querySelectorAll('[data-pay-method]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.paymentMethod = btn.dataset.payMethod;
        screenRoot.querySelectorAll('[data-pay-method]').forEach(b => {
          b.classList.toggle('is-selected', b.dataset.payMethod === ui.paymentMethod);
        });
      });
    });

    document.getElementById('chkPayBtn').addEventListener('click', () => {
      const paidTotal = formatWon(totals.total);
      const paidMethod = ui.paymentMethod;
      Store.completeCheckout();
      openSheet(`
        <div style="text-align:center; padding:8px 0 4px;">
          <span class="pill pill--yellow" style="margin-bottom:10px;">ORDER COMPLETE</span>
          <h3 class="sheet-title" style="font-size:21px;">주문이 완료되었어요!</h3>
          <p class="sheet-sub">${escapeHtml(paidMethod)} · ${paidTotal} 결제가 완료되었습니다.<br>간식이 도착하면 패키지 QR을 찍어 첫 입을 기록해 보세요!</p>
          <button type="button" class="primary-cta" id="doneOrderHomeBtn" style="margin-top:12px;">홈으로 돌아가기</button>
        </div>
      `, container => {
        container.querySelector('#doneOrderHomeBtn').addEventListener('click', () => {
          closeSheet();
          ui.history = [];
          navigate('home', { replace: true });
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // Master Render
  // --------------------------------------------------------------------------
  function render() {
    const trans = ui.transition;
    ui.transition = 'none';

    syncChrome();
    switch (ui.route) {
      case 'home':
        renderHome();
        break;
      case 'calendar':
        renderCalendar();
        break;
      case 'record':
        renderRecord();
        break;
      case 'dex':
        renderDex();
        break;
      case 'dex-detail':
        renderDexDetail();
        break;
      case 'snacks':
        renderSnacksList();
        break;
      case 'snack-detail':
        renderSnackDetail();
        break;
      case 'qr':
        renderQR();
        break;
      case 'cart':
        renderCart();
        break;
      case 'checkout':
        renderCheckout();
        break;
      default:
        renderHome();
    }

    ui.calSlideDir = '';
    const bodyEl = screenRoot.querySelector('.screen-body');
    if (bodyEl && trans && trans !== 'none') {
      bodyEl.classList.add(`anim-${trans}`);
    }
  }

  // Init
  render();

  // App Splash Loading Screen (plays 1-play animated WebP once for 2.88s, works on all iOS/Safari modes)
  (function initAppSplash() {
    const splash = document.getElementById('appSplash');
    if (!splash) return;

    const urlQrParam = new URLSearchParams(window.location.search).get('qr');
    if (urlQrParam) {
      splash.remove();
      return;
    }

    const img = document.getElementById('appSplashImg');
    const SPLASH_DURATION_MS = 2950;
    let dismissed = false;
    let timerStarted = false;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('is-hidden');
      setTimeout(() => splash.remove(), 260);
    };

    const startPlaybackTimer = () => {
      if (timerStarted || dismissed) return;
      timerStarted = true;
      setTimeout(dismiss, SPLASH_DURATION_MS);
    };

    splash.addEventListener('click', dismiss);

    if (!img) {
      dismiss();
      return;
    }

    if (img.complete && img.naturalWidth > 0) {
      startPlaybackTimer();
    } else {
      img.addEventListener('load', startPlaybackTimer, { once: true });
      img.addEventListener('error', dismiss, { once: true });
    }

    // Safety fallback in case the image fails to load on a very slow network
    setTimeout(dismiss, 7000);
  })();

  // Support deep-link QR scan from native phone camera (e.g. ?qr=DF-BF501)
  const urlQr = new URLSearchParams(window.location.search).get('qr');
  if (urlQr) {
    setTimeout(() => openQRResultSheet(urlQr), 180);
  }
})(window, document);
