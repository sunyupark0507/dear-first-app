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

  // App UI State
  const ui = {
    route: 'home',         // home | calendar | record | dex | dex-detail | snack-detail | qr
    history: [],
    transition: 'none',    // none | push | pop | modal | tab
    calSlideDir: '',       // '' | next | prev
    calYear: 2026,
    calMonth: 11,          // 1-12
    selectedDate: '2026-11-21',
    dexIndex: 0,
    activeWaliId: 'sweetpotato',
    dexDetailTab: 'stats', // stats | snacks | logs
    activeSnackId: 'sweetpotato-chip',
    snackFromTab: false,
    recordForm: {
      date: '2026-11-21',
      snackId: 'sweetpotato-chip',
      taste: '다 먹었어요',
      attitude: '냄새 맡고 바로 먹음',
      safe: true,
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

  // --------------------------------------------------------------------------
  // Navigation & Sheets
  // --------------------------------------------------------------------------
  function navigate(route, opts = {}) {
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
    if (opts.snackId) ui.activeSnackId = opts.snackId;
    if (typeof opts.snackFromTab === 'boolean') ui.snackFromTab = opts.snackFromTab;

    if (route === 'record') {
      ui.recordForm = {
        date: opts.date || ui.selectedDate || '2026-11-21',
        snackId: opts.snackId || ui.activeSnackId || 'sweetpotato-chip',
        taste: '다 먹었어요',
        attitude: '냄새 맡고 바로 먹음',
        safe: true,
        memo: '',
        photo: null
      };
    }

    if (route === 'dex-detail') {
      ui.dexDetailTab = 'stats';
    }

    if (opts.transition) {
      ui.transition = opts.transition;
    } else if (route === 'qr' || route === 'record') {
      ui.transition = 'modal';
    } else if (opts.replace) {
      ui.transition = 'tab';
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
    const showDock = ['home', 'calendar', 'dex'].includes(ui.route) ||
      (ui.route === 'snack-detail' && ui.snackFromTab);
    bottomDockWrap.hidden = !showDock;

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', ui.route === 'dex-detail' ? '#FFF099' : '#FFFFFF');
    }

    const activeTab = ui.route === 'snack-detail' ? 'snack' : ui.route;
    document.querySelectorAll('.dock-tab').forEach(btn => {
      const isAct = btn.dataset.tab === activeTab;
      btn.classList.toggle('is-active', isAct);
      const icon = btn.querySelector('.dock-tab__icon');
      if (icon) {
        icon.src = isAct ? icon.dataset.activeSrc : icon.dataset.inactiveSrc;
      }
    });
  }

  // Bind Dock Buttons once
  document.querySelectorAll('.dock-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      ui.history = [];
      if (tab === 'snack') {
        navigate('snack-detail', { snackFromTab: true, replace: true });
      } else {
        navigate(tab, { snackFromTab: false, replace: true });
      }
    });
  });

  document.getElementById('dockCameraBtn').addEventListener('click', () => {
    navigate('qr');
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

    // Weekly strip: 2026-11-17 (월) ~ 2026-11-23 (일)
    const weekDates = [
      { dow: '월', day: 17, date: '2026-11-17' },
      { dow: '화', day: 18, date: '2026-11-18' },
      { dow: '수', day: 19, date: '2026-11-19' },
      { dow: '목', day: 20, date: '2026-11-20' },
      { dow: '금', day: 21, date: '2026-11-21', isToday: true },
      { dow: '토', day: 22, date: '2026-11-22' },
      { dow: '일', day: 23, date: '2026-11-23' }
    ];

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

    const newestWali = walis.find(w => w.collected);
    const heroPillText = newestWali ? `${newestWali.name} NEW` : 'QR 찍고 첫 변신!';
    const recentBadgeText = latestLog
      ? `${formatShortMD(latestLog.date)} ${latestLog.taste === '다 먹었어요' ? '완식' : '기록'}`
      : '첫 도전';
    const recentDescText = latestLog ? latestLog.memo : 'QR 스캔 후 첫 반응을 남겨요';

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--home">
        <div class="home-top-group">
          <div class="top-bar">
            <img class="brand-logo" src="assets/logo-dearfirst.png" alt="DEAR FIRST" />
            <div class="top-actions">
              <button type="button" class="pill pill--cream" id="homeQrBtn">QR 스캔</button>
              <button type="button" class="pill pill--yellow" id="homePetBtn">${escapeHtml(pet.name)} ▾</button>
            </div>
          </div>

          <h1 class="display-title home-greeting">${escapeHtml(pet.name)}의 취향 공간</h1>
        </div>

        <div class="weekly-strip">${weekHtml}</div>

        <section class="home-section">
          <div class="section-header">
            <h2 class="section-header__title">${escapeHtml(pet.name)}의 첫 입 탐험</h2>
            <button type="button" class="section-header__link" id="homeGoDexLink">도감 전체보기 →</button>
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
                <span class="circle-btn circle-btn--30 circle-btn--white">→</span>
              </div>
            </button>

            <button type="button" class="hero-peek-log" id="homeQuickLog">
              <span class="circle-btn circle-btn--32 circle-btn--white">+</span>
              <span class="hero-peek-log__label">오늘<br>기록</span>
              <span class="hero-peek-log__date">11.21</span>
            </button>
          </div>
        </section>

        <section class="home-section">
          <div class="section-header">
            <h2 class="section-header__title">최근 기록 &amp; 추천 간식</h2>
            <button type="button" class="section-header__link" id="homeGoSnacks">전체 →</button>
          </div>

          <div class="bento-grid">
            <button type="button" class="bento-card bento-card--cream" id="homeRecentSnack">
              <div class="bento-card__top">
                <span class="pill pill--white pill--xs">${escapeHtml(recentBadgeText)}</span>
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
                <span>→</span>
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
                <span>→</span>
              </div>
            </button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('homeQrBtn').addEventListener('click', () => navigate('qr'));
    document.getElementById('homePetBtn').addEventListener('click', openPetSheet);
    document.getElementById('homeGoDexLink').addEventListener('click', () => navigate('dex'));
    document.getElementById('homeHeroWali').addEventListener('click', () => navigate('dex'));
    document.getElementById('homeQuickLog').addEventListener('click', () => navigate('record', { date: '2026-11-21' }));
    document.getElementById('homeGoSnacks').addEventListener('click', () => navigate('snack-detail', { snackFromTab: true }));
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
    const listHtml = state.pets.map(p => `
      <button type="button" class="log-row-card ${p.id === active.id ? 'log-row-card--cta' : ''}" data-pick-pet="${p.id}">
        <span class="circle-btn circle-btn--38 circle-btn--white">🐶</span>
        <div class="log-row-card__info">
          <p class="log-row-card__title">${escapeHtml(p.name)}</p>
          <p class="log-row-card__sub">${escapeHtml(p.breed)}</p>
        </div>
        ${p.id === active.id ? '<span class="pill pill--white pill--xs">선택됨</span>' : ''}
      </button>
    `).join('');

    openSheet(`
      <h3 class="sheet-title">반려견 프로필 선택</h3>
      <p class="sheet-sub">함께 취향을 기록할 반려견을 선택하거나 새로 등록하세요.</p>
      <div class="sheet-list">${listHtml}</div>
      <div style="margin-top:14px; display:flex; gap:8px;">
        <input type="text" class="qr-code-input" id="newPetNameInput" placeholder="새 반려견 이름 입력 (예: 두부)" style="background:var(--bg-cream);" />
        <button type="button" class="qr-register-btn" id="addPetSubmitBtn">추가</button>
      </div>
      <button type="button" class="cta-btn cta-btn--cream" id="resetDemoBtn" style="width:100%; margin-top:12px; font-size:11.5px;">도감 · 기록 모두 초기화 (발표 리허설용)</button>
    `, container => {
      container.querySelectorAll('[data-pick-pet]').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.setActivePet(btn.dataset.pickPet);
          closeSheet();
          render();
          showToast(`${Store.getActivePet().name}의 공간으로 전환했어요!`);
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

  // --------------------------------------------------------------------------
  // 02 MONTHLY CALENDAR SCREEN
  // --------------------------------------------------------------------------
  function renderCalendar() {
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
      return `
        <button type="button" class="log-row-card" data-log-snack="${snack.id}">
          <div class="log-row-card__thumb">
            <img src="${snack.image}" alt="${escapeHtml(snack.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__title">${escapeHtml(snack.name)} · ${escapeHtml(log.taste)}</p>
            <p class="log-row-card__sub">${escapeHtml(log.memo)}</p>
          </div>
          <span class="circle-btn circle-btn--34 circle-btn--white">→</span>
        </button>
      `;
    }).join('');

    const selLabel = formatMonthDay(ui.selectedDate);

    screenRoot.innerHTML = `
      <div class="screen-body">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--38 circle-btn--cream" id="calBackBtn">←</button>
          <h1 class="top-bar__title">한 입 캘린더</h1>
          <button type="button" class="circle-btn circle-btn--38 circle-btn--yellow" id="calAddTopBtn">+</button>
        </div>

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
          <button type="button" class="section-header__link" id="calHeaderAddBtn">날짜를 눌러 상세 입력 →</button>
        </div>

        <div class="log-row-list">
          ${dayLogsHtml}
          <button type="button" class="log-row-card log-row-card--cta" id="calAddNewLogBtn">
            <span class="circle-btn circle-btn--38 circle-btn--white">+</span>
            <div class="log-row-card__info">
              <p class="log-row-card__title">${selLabel} 새 간식 기록하기</p>
              <p class="log-row-card__sub">간식 · 기호도 · 접근 태도 · 메모 입력</p>
            </div>
            <span class="circle-btn circle-btn--34 circle-btn--white">→</span>
          </button>
        </div>
      </div>
    `;

    document.getElementById('calBackBtn').addEventListener('click', () => navigate('home', { replace: true }));
    document.getElementById('calAddTopBtn').addEventListener('click', () => navigate('record', { date: ui.selectedDate }));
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

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--38 circle-btn--cream" id="recBackBtn">←</button>
          <h1 class="top-bar__title">오늘의 기록</h1>
          <button type="button" class="circle-btn circle-btn--38 circle-btn--yellow" id="recQrQuickBtn" title="QR로 간식 찾기">+</button>
        </div>

        <div class="record-banner">
          <div class="record-banner__top">
            <button type="button" class="circle-btn circle-btn--32 circle-btn--white" id="recCloseBtn">✕</button>
            <span class="pill pill--white">${formatDateDot(f.date)}</span>
            <span class="pill pill--white pill--sm">1 / 2</span>
          </div>
          <div class="record-banner__copy">
            <h2 class="display-title record-banner__title">오늘의 한 입 기록</h2>
            <p class="record-banner__sub">${escapeHtml(pet.name)}의 첫 반응을 남겨주세요</p>
          </div>
          <div class="record-banner__mascot">
            <img src="assets/wali-basic.png" alt="기본 왈이" />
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

        <button type="button" class="safety-toggle ${f.safe ? 'is-checked' : ''}" id="recSafetyToggle">
          <span class="safety-toggle__check">${f.safe ? '✓' : ''}</span>
          <span class="safety-toggle__text">먹은 뒤 이상 반응 없었어요 (안심 원료)</span>
        </button>

        <div class="form-field">
          <p class="form-field__label">4. 사진 &amp; 한 줄 메모 (선택)</p>
          <div class="photo-memo-row">
            <label class="photo-add-box" for="recPhotoInput" style="cursor:pointer;">
              ${f.photo
                ? `<img class="photo-preview" src="${f.photo}" alt="첨부 사진" />`
                : `<span class="circle-btn circle-btn--30 circle-btn--white">+</span><span class="photo-add-box__label">사진 추가</span>`
              }
              <input type="file" id="recPhotoInput" accept="image/*" hidden />
            </label>
            <textarea class="memo-textarea" id="recMemoInput" placeholder="길쭉한 코로 3초 킁킁 맡더니 꼬리를 흔들며 첫 한 입을 맛있게 먹었어요.">${escapeHtml(f.memo)}</textarea>
          </div>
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
      render();
    });

    document.getElementById('recMemoInput').addEventListener('input', e => {
      ui.recordForm.memo = e.target.value;
    });

    document.getElementById('recPhotoInput').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        ui.recordForm.photo = reader.result;
        render();
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('recSaveBtn').addEventListener('click', () => {
      const { unlockedWali } = Store.addLog(ui.recordForm);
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

  function showWaliUnlockSheet(wali) {
    openSheet(`
      <div style="text-align:center; padding:8px 0 4px;">
        <span class="pill pill--yellow" style="margin-bottom:10px;">NEW WALI UNLOCKED!</span>
        <h3 class="sheet-title" style="font-size:22px;">${escapeHtml(wali.name)} 변신 완료!</h3>
        <p class="sheet-sub">${escapeHtml(wali.ingredient)} 첫 입을 기록해 새로운 왈이가 도감에 등록되었어요.</p>
        <div style="background:var(--accent-yellow); border-radius:26px; padding:18px; margin:12px 0 16px; display:flex; justify-content:center;">
          <img src="${wali.image}" alt="${escapeHtml(wali.name)}" style="width:136px; height:136px; object-fit:contain;" />
        </div>
        <div class="cta-row-2">
          <button type="button" class="cta-btn cta-btn--cream" id="unlockGoCal">캘린더 보기</button>
          <button type="button" class="cta-btn cta-btn--yellow" id="unlockGoDex">도감 확인 →</button>
        </div>
      </div>
    `, container => {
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
    const collected = Store.getCollectedCount();
    const pct = Math.round((collected / walis.length) * 100);
    const activeWali = walis[ui.dexIndex] || walis[0];

    const barsHtml = walis.map((w, idx) => {
      const cls = ['dex-progress-bar'];
      if (idx === ui.dexIndex) cls.push('is-active');
      else if (w.collected) cls.push('is-collected');
      return `<div class="${cls.join(' ')}" data-dex-bar="${idx}"></div>`;
    }).join('');

    const cardsHtml = walis.map((w, idx) => {
      const lockedCls = w.collected ? '' : 'is-locked';
      return `
        <div class="dex-card ${idx === ui.dexIndex ? 'is-active' : ''} ${lockedCls}" data-dex-card="${idx}">
          <div class="dex-card__top">
            <span class="pill pill--white pill--sm" data-dex-badge="${idx}">#${w.num} · ${w.collected ? '수집 완료' : '미발견'}</span>
            <button type="button" class="circle-btn circle-btn--34 circle-btn--white circle-btn--heart dex-card__active-only ${w.liked ? 'is-liked' : 'is-unliked'}" data-dex-like="${w.id}" aria-label="좋아요">
              <img src="assets/icon-heart.png" alt="" />
            </button>
          </div>
          <div class="dex-card__img-wrap">
            <img class="dex-card__img" src="${w.image}" alt="${escapeHtml(w.name)}" />
          </div>
          <div class="dex-card__copy">
            <p class="dex-card__name">${w.collected ? escapeHtml(w.name) : '??? 왈이'}</p>
            <p class="dex-card__meta dex-card__active-only">${escapeHtml(w.meta)}</p>
          </div>
          <span class="pill pill--white dex-card__active-only">${escapeHtml(w.quote)}</span>
        </div>
      `;
    }).join('');

    const dotsHtml = walis.map((_, idx) => `
      <button type="button" class="dex-dot ${idx === ui.dexIndex ? 'is-active' : ''}" data-dex-dot="${idx}" aria-label="${idx + 1}번 카드"></button>
    `).join('');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--flush">
        <div class="top-bar top-bar--padded">
          <img class="brand-logo" src="assets/logo-dearfirst.png" alt="DEAR FIRST" />
          <span class="pill pill--cream">수집 ${collected} / ${walis.length} · ${pct}%</span>
        </div>

        <div class="dex-progress-bars">${barsHtml}</div>

        <div class="dex-header-copy">
          <h1 class="display-title">왈이 도감</h1>
          <p>카드를 옆으로 넘겨 변신한 왈이를 만나보세요</p>
        </div>

        <div class="dex-carousel-viewport" id="dexViewport">
          ${cardsHtml}
        </div>

        <div class="dex-footer">
          <div class="dex-dots">${dotsHtml}</div>
          <button type="button" class="primary-cta primary-cta--blue" id="dexOpenDetailBtn">
            ${activeWali.collected ? `${escapeHtml(activeWali.name)} 자세히 보기 →` : `${escapeHtml(activeWali.ingredient)} 첫 입 기록하고 해금하기 →`}
          </button>
        </div>
      </div>
    `;

    const viewport = document.getElementById('dexViewport');
    const cardEls = Array.from(viewport.querySelectorAll('[data-dex-card]'));
    const barEls = Array.from(screenRoot.querySelectorAll('[data-dex-bar]'));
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
          const w = walis[idx];
          badge.textContent = idx === ui.dexIndex
            ? `#${w.num} · ${w.collected ? '수집 완료' : '미발견'}`
            : `#${w.num}`;
        }
      });

      barEls.forEach((b, idx) => {
        b.classList.toggle('is-active', idx === ui.dexIndex);
        b.classList.toggle('is-collected', idx !== ui.dexIndex && walis[idx].collected);
      });

      dotEls.forEach((d, idx) => {
        d.classList.toggle('is-active', idx === ui.dexIndex);
      });

      const curr = walis[ui.dexIndex] || walis[0];
      ctaBtn.textContent = curr.collected
        ? `${curr.name} 자세히 보기 →`
        : `${curr.ingredient} 첫 입 기록하고 해금하기 →`;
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
      if ((ui.dexIndex === 0 && dx > 0) || (ui.dexIndex === walis.length - 1 && dx < 0)) {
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

      if (currentDx < -threshold && ui.dexIndex < walis.length - 1) {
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
          openActiveDexAction(walis[idx]);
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
      openActiveDexAction(walis[ui.dexIndex] || walis[0]);
    });
  }

  function openActiveDexAction(wali) {
    if (wali.collected) {
      navigate('dex-detail', { waliId: wali.id });
    } else {
      const related = Store.getSnacksByWali(wali.id);
      navigate('record', { snackId: related[0] ? related[0].id : 'beef-jerky' });
    }
  }

  // --------------------------------------------------------------------------
  // 05 WALI DEX DETAIL SCREEN
  // --------------------------------------------------------------------------
  function renderDexDetail() {
    const wali = Store.getWali(ui.activeWaliId);
    const snacks = Store.getSnacksByWali(wali.id);
    const logs = Store.getLogsByWali(wali.id);

    let tabBodyHtml = '';
    if (ui.dexDetailTab === 'stats') {
      const statsHtml = wali.stats.map(st => {
        const dots = [1, 2, 3, 4, 5].map(n => {
          const filled = n <= st.value;
          const cls = filled ? (st.color === 'blue' ? 'is-blue' : 'is-yellow') : '';
          return `<span class="stat-dot ${cls}"></span>`;
        }).join('');
        return `
          <div class="stat-row">
            <span class="stat-row__label">${escapeHtml(st.label)}</span>
            <div class="stat-dots">${dots}</div>
            <span class="stat-row__val">${st.value} / 5</span>
          </div>
        `;
      }).join('');

      const relatedHtml = snacks.map(s => {
        const sLogs = Store.getLogsBySnack(s.id);
        const subText = sLogs.length > 0 ? `기록 ${sLogs.length}회 · ${sLogs[0].taste === '다 먹었어요' ? '완식' : '기록됨'}` : `${s.texture.split(' ')[0]} · 미경험`;
        return `
          <button type="button" class="related-card" data-open-snack="${s.id}">
            <div class="related-card__thumb">
              <img src="${s.image}" alt="${escapeHtml(s.name)}" />
            </div>
            <div style="min-width:0;">
              <p class="related-card__name">${escapeHtml(s.name)}</p>
              <p class="related-card__sub">${escapeHtml(subText)}</p>
            </div>
          </button>
        `;
      }).join('');

      tabBodyHtml = `
        <div class="stats-list">${statsHtml}</div>
        <p class="form-field__label" style="font-size:13.5px; margin-top:2px;">이 재료가 들어간 간식</p>
        <div class="related-grid">${relatedHtml}</div>
      `;
    } else if (ui.dexDetailTab === 'snacks') {
      tabBodyHtml = `
        <div class="log-row-list">
          ${snacks.map(s => `
            <button type="button" class="log-row-card" data-open-snack="${s.id}">
              <div class="log-row-card__thumb"><img src="${s.image}" alt="${escapeHtml(s.name)}" /></div>
              <div class="log-row-card__info">
                <p class="log-row-card__title">${escapeHtml(s.name)}</p>
                <p class="log-row-card__sub">${escapeHtml(s.shortMeta)}</p>
              </div>
              <span class="circle-btn circle-btn--34 circle-btn--white">→</span>
            </button>
          `).join('')}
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
                  <span class="pill ${idx === 0 ? 'pill--yellow' : 'pill--cream'} pill--sm">${formatShortMD(l.date)}</span>
                  <div style="min-width:0;">
                    <p class="timeline-item__title">${escapeHtml(s.name)} · ${escapeHtml(l.taste)}</p>
                    <p class="timeline-item__memo">${escapeHtml(l.memo)}</p>
                  </div>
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
            <button type="button" class="circle-btn circle-btn--white" id="dexDetBack">←</button>
            <button type="button" class="circle-btn circle-btn--white circle-btn--heart ${wali.liked ? 'is-liked' : 'is-unliked'}" id="dexDetLike" aria-label="좋아요">
              <img src="assets/icon-heart.png" alt="" />
            </button>
          </div>

          <div class="dex-detail-title-row">
            <div>
              <h1 class="display-title dex-detail-name">${escapeHtml(wali.name)}</h1>
              <div class="dex-detail-tags">
                ${wali.tags.map(t => `<span class="pill pill--white pill--sm">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <span class="dex-detail-num">${wali.num3}</span>
          </div>

          <div class="dex-detail-art">
            <img src="${wali.image}" alt="${escapeHtml(wali.name)}" />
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

          <button type="button" class="primary-cta" id="dexDetAddRecord">+ ${escapeHtml(wali.ingredient)} 간식 기록하기</button>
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

    screenRoot.querySelectorAll('[data-open-snack]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate('snack-detail', { snackId: btn.dataset.openSnack, snackFromTab: false });
      });
    });

    document.getElementById('dexDetAddRecord').addEventListener('click', () => {
      navigate('record', { snackId: snacks[0] ? snacks[0].id : 'sweetpotato-chip' });
    });
  }

  // --------------------------------------------------------------------------
  // 06 SNACK DETAIL SCREEN
  // --------------------------------------------------------------------------
  function renderSnackDetail() {
    const snack = Store.getSnack(ui.activeSnackId);
    const wali = Store.getWali(snack.waliId);
    const logs = Store.getLogsBySnack(snack.id);
    const allSnacks = Store.getSnacks();
    const pet = Store.getActivePet();

    const switcherHtml = ui.snackFromTab ? `
      <div class="snack-switcher">
        ${allSnacks.map(s => `
          <button type="button" class="pill ${s.id === snack.id ? 'pill--yellow' : 'pill--cream'} pill--sm" data-switch-snack="${s.id}">
            ${escapeHtml(s.name)}
          </button>
        `).join('')}
      </div>
    ` : '';

    const logsHtml = logs.length === 0
      ? `<div class="timeline-item"><p class="timeline-item__memo">아직 급여 기록이 없어요. 첫 한 입을 기록해 보세요!</p></div>`
      : logs.map((l, idx) => `
          <div class="timeline-item">
            <span class="pill ${idx === 0 ? 'pill--yellow' : 'pill--cream'} pill--sm">${formatShortMD(l.date)}</span>
            <div style="min-width:0;">
              <p class="timeline-item__title">${escapeHtml(l.taste)}</p>
              <p class="timeline-item__memo">${escapeHtml(l.memo)}</p>
            </div>
          </div>
        `).join('');

    screenRoot.innerHTML = `
      <div class="screen-body screen-body--tight">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="snackBackBtn">←</button>
          <span class="pill pill--cream">FIRST BITE</span>
          <button type="button" class="circle-btn circle-btn--yellow circle-btn--heart ${snack.liked ? 'is-liked' : 'is-unliked'}" id="snackLikeBtn" aria-label="찜하기">
            <img src="assets/icon-heart.png" alt="" />
          </button>
        </div>

        ${switcherHtml}

        <div class="snack-hero-card">
          <div class="snack-hero-circle">
            <img src="${snack.image}" alt="${escapeHtml(snack.name)}" />
          </div>
          <h1 class="display-title snack-hero-name">${escapeHtml(snack.name)}</h1>
          <div class="snack-tags">
            <span class="pill pill--yellow pill--sm">${escapeHtml(snack.ingredient)}</span>
            <span class="pill pill--blue pill--sm">${escapeHtml(snack.texture)}</span>
          </div>
        </div>

        <button type="button" class="connected-wali-banner" id="snackGoWali">
          <div class="connected-wali-avatar">
            <img src="${wali.avatar}" alt="${escapeHtml(wali.name)}" />
          </div>
          <div class="log-row-card__info">
            <p class="log-row-card__sub" style="font-size:10px;">연결된 왈이 도감</p>
            <p class="log-row-card__title" style="font-size:13px;">${escapeHtml(wali.name)}</p>
          </div>
          <span class="circle-btn circle-btn--34 circle-btn--white">→</span>
        </button>

        <div class="timeline-card">
          <div class="section-header">
            <h2 class="section-header__title" style="font-size:14px;">${escapeHtml(pet.name)}의 반응 기록</h2>
            <span class="pill pill--blue pill--sm">${logs.length}회 만나봤어요</span>
          </div>
          ${logsHtml}
        </div>

        <div class="cta-row-2">
          <button type="button" class="cta-btn cta-btn--cream" id="snackReorderBtn">다시 구매하기</button>
          <button type="button" class="cta-btn cta-btn--yellow" id="snackAddLogBtn">+ 반응 기록하기</button>
        </div>
      </div>
    `;

    document.getElementById('snackBackBtn').addEventListener('click', () => {
      if (ui.snackFromTab) navigate('home', { replace: true });
      else goBack();
    });

    document.getElementById('snackLikeBtn').addEventListener('click', () => {
      const liked = Store.toggleSnackLike(snack.id);
      render();
      showToast(liked ? `${snack.name}을 찜했어요 ♥` : '찜을 취소했어요');
    });

    document.getElementById('snackGoWali').addEventListener('click', () => {
      navigate('dex-detail', { waliId: wali.id });
    });

    document.getElementById('snackAddLogBtn').addEventListener('click', () => {
      navigate('record', { snackId: snack.id });
    });

    document.getElementById('snackReorderBtn').addEventListener('click', () => {
      openSheet(`
        <h3 class="sheet-title">DEAR FIRST 다시 구매하기</h3>
        <p class="sheet-sub">${escapeHtml(snack.name)} (${snack.code}) 20g 소분 단일 원료 패키지</p>
        <div class="log-row-card" style="margin-bottom:14px;">
          <div class="log-row-card__thumb"><img src="${snack.image}" alt="" /></div>
          <div class="log-row-card__info">
            <p class="log-row-card__title">${escapeHtml(snack.name)} · 1팩 (20g)</p>
            <p class="log-row-card__sub">RE:BITE 정기구독 시 15% 할인</p>
          </div>
        </div>
        <button type="button" class="primary-cta" id="confirmReorderBtn">장바구니에 담기</button>
      `, container => {
        container.querySelector('#confirmReorderBtn').addEventListener('click', () => {
          closeSheet();
          showToast(`${snack.name}을 장바구니에 담았어요!`);
        });
      });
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
      <div class="screen-body">
        <div class="top-bar">
          <button type="button" class="circle-btn circle-btn--cream" id="qrBackBtn">←</button>
          <h1 class="top-bar__title">제품 QR 스캔</h1>
          <button type="button" class="circle-btn circle-btn--blue" id="qrFlashTopBtn" aria-label="플래시 토글">
            <img src="assets/icon-bolt.png" alt="플래시" width="16" height="19" style="object-fit:contain;" />
          </button>
        </div>

        <div class="qr-copy">
          <h2 class="display-title">패키지 QR을 맞춰주세요</h2>
          <p>스캔하면 간식 정보와 캘린더 기록이 바로 연결돼요</p>
        </div>

        <div class="qr-viewfinder" id="qrViewfinder">
          <video class="qr-video" id="qrVideo" playsinline autoplay muted></video>
          <div class="qr-viewfinder__shade"></div>

          <div class="qr-viewfinder__top">
            <button type="button" class="pill pill--white pill--xs" id="qrFlipBtn">AUTO FOCUS</button>
            <button type="button" class="pill pill--white pill--xs" id="qrFlashPill">플래시 OFF</button>
          </div>

          <div class="qr-target-box" id="qrTargetBox">
            <span class="qr-corner qr-corner--tl"></span>
            <span class="qr-corner qr-corner--tr"></span>
            <span class="qr-corner qr-corner--bl"></span>
            <span class="qr-corner qr-corner--br"></span>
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

        <div class="qr-manual-card">
          <p class="qr-manual-card__title">QR을 찾기 어렵나요? 코드를 입력하세요</p>
          <div class="qr-input-row">
            <input type="text" class="qr-code-input" id="qrManualInput" placeholder="예: DF-SP002 입력" autocomplete="off" />
            <button type="button" class="qr-register-btn" id="qrManualSubmit">등록</button>
          </div>
        </div>

        <div class="qr-helper-row">
          <label class="qr-helper-btn" for="qrImageUpload" style="cursor:pointer;">
            QR 사진으로 스캔
            <input type="file" id="qrImageUpload" accept="image/*" hidden />
          </label>
          <button type="button" class="qr-helper-btn qr-helper-btn--blue" id="qrShowSamplesBtn">테스트 QR 보기</button>
        </div>
      </div>
    `;

    const viewfinder = document.getElementById('qrViewfinder');
    const videoEl = document.getElementById('qrVideo');
    const statusSub = document.getElementById('qrStatusSub');
    const bottomStatus = document.getElementById('qrBottomStatus');
    const flashPill = document.getElementById('qrFlashPill');

    const handleQRDetected = rawText => {
      QR.stop();
      viewfinder.classList.add('is-detected');
      setTimeout(() => {
        viewfinder.classList.remove('is-live', 'is-detected');
        openQRResultSheet(rawText);
      }, 160);
    };

    const startCameraNow = () => {
      QR.start(videoEl, {
        onResult: handleQRDetected,
        onStateChange: (status, msg) => {
          if (status === 'live') {
            viewfinder.classList.add('is-live');
            bottomStatus.textContent = '사각형 안에 패키지 QR을 맞춰주세요';
          } else if (status === 'starting') {
            viewfinder.classList.remove('is-live');
            statusSub.textContent = msg;
            bottomStatus.textContent = msg;
          } else {
            viewfinder.classList.remove('is-live');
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
      flashPill.textContent = res.isOn ? '플래시 ON' : '플래시 OFF';
      if (res.simulated) {
        viewfinder.style.filter = res.isOn ? 'brightness(1.18)' : '';
      }
      if (res.reason) showToast(res.reason);
      else showToast(res.isOn ? '플래시를 켰어요 ⚡' : '플래시를 껐어요');
    };

    document.getElementById('qrFlashTopBtn').addEventListener('click', handleFlashToggle);
    flashPill.addEventListener('click', handleFlashToggle);

    document.getElementById('qrFlipBtn').addEventListener('click', () => {
      QR.flipCamera(videoEl);
      showToast('카메라 전환을 시도했어요');
    });

    // Tap viewfinder to trigger hardware autofocus
    document.getElementById('qrTargetBox').addEventListener('click', async () => {
      const ok = await QR.refocus();
      if (ok) showToast('초점을 다시 맞췄어요');
    });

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
          <button type="button" class="cta-btn cta-btn--yellow" id="qrResLogBtn">+ 바로 기록하기</button>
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
      case 'snack-detail':
        renderSnackDetail();
        break;
      case 'qr':
        renderQR();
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

  // Support deep-link QR scan from native phone camera (e.g. ?qr=DF-BF501)
  const urlQr = new URLSearchParams(window.location.search).get('qr');
  if (urlQr) {
    setTimeout(() => openQRResultSheet(urlQr), 180);
  }
})(window, document);
