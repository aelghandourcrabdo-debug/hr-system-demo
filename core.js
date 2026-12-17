/* ============================================================
   Core: state, i18n helpers, payroll math, shell, actions
   ============================================================ */
(function () {
  'use strict';

  var DB = window.DB;

  /* ---------------- icons ---------------- */
  var I = {
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    users: '<path d="M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.2"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.6-3.4"/><path d="M15.5 5.2a3.2 3.2 0 0 1 0 5.9"/>',
    clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5V12l3 1.8"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.2"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>',
    file: '<path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5z"/><path d="M14 3.5V7a1 1 0 0 0 1 1h3"/><path d="M9 12.5h6M9 16h4"/>',
    folder: '<path d="M3.8 7.5A1.8 1.8 0 0 1 5.6 5.7h3.3l1.6 2h7.9a1.8 1.8 0 0 1 1.8 1.8v7.6a1.8 1.8 0 0 1-1.8 1.8H5.6a1.8 1.8 0 0 1-1.8-1.8z"/>',
    wallet: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.4"/><path d="M3.5 10h17"/><circle cx="16.5" cy="14" r="1.2"/>',
    chart: '<path d="M4 20h16"/><rect x="6" y="11" width="3.2" height="6" rx="1"/><rect x="11.4" y="7" width="3.2" height="10" rx="1"/><rect x="16.8" y="4" width="3.2" height="13" rx="1"/>',
    settings: '<circle cx="12" cy="12" r="2.8"/><path d="M19.4 14.2a7.6 7.6 0 0 0 0-4.4l1.7-1.2-1.8-3.1-2 .8a7.5 7.5 0 0 0-3.8-2.2L13.2 2h-3.6l-.3 2.1a7.5 7.5 0 0 0-3.8 2.2l-2-.8L1.7 8.6l1.7 1.2a7.6 7.6 0 0 0 0 4.4l-1.7 1.2 1.8 3.1 2-.8a7.5 7.5 0 0 0 3.8 2.2l.3 2.1h3.6l.3-2.1a7.5 7.5 0 0 0 3.8-2.2l2 .8 1.8-3.1z"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M20 20l-4.4-4.4"/>',
    check: '<path d="M5 12.8l4.4 4.2L19 7.4"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    chev: '<path d="M9.5 6l6 6-6 6"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
    printer: '<path d="M7 8.5V4h10v4.5"/><rect x="4" y="8.5" width="16" height="7.5" rx="1.8"/><path d="M7 14h10v6H7z"/>',
    globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.2 2.3 3.3 5.2 3.3 8.4s-1.1 6.1-3.3 8.4c-2.2-2.3-3.3-5.2-3.3-8.4S9.8 5.9 12 3.6z"/>',
    bell: '<path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15z"/><path d="M9.8 21a2.4 2.4 0 0 0 4.4 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2M12 8.1v.1"/>',
    alert: '<path d="M12 4.5l8 14H4z"/><path d="M12 10v4M12 16.6v.1"/>',
    briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.2"/><path d="M9 7.5V6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 6v1.5"/><path d="M3.5 12.5h17"/>',
    shield: '<path d="M12 3.5l7 2.6v5.2c0 4.2-2.9 7.6-7 9.2-4.1-1.6-7-5-7-9.2V6.1z"/><path d="M9 12.2l2.2 2.2 4-4.2"/>',
    user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M5 20.2c.6-3.5 3.4-5.6 7-5.6s6.4 2.1 7 5.6"/>',
    logIn: '<path d="M13 4.5h4.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H13"/><path d="M9 8l4 4-4 4"/><path d="M13 12H4"/>',
    logOut: '<path d="M11 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H11"/><path d="M15 8l4 4-4 4"/><path d="M19 12H10"/>',
    eye: '<path d="M2.8 12S6 6.5 12 6.5 21.2 12 21.2 12 18 17.5 12 17.5 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.6"/>',
    edit: '<path d="M16.4 4.6l3 3-9.6 9.6-4 1 1-4z"/><path d="M4 20.5h16"/>',
    doc: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5V8a1 1 0 0 0 1 1h4"/>',
    arrowR: '<path d="M5 12h13M13 6.5l5.5 5.5L13 17.5"/>',
    arrowL: '<path d="M19 12H6M11 6.5L5.5 12 11 17.5"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.5v4.2h-4.2"/>',
    building: '<path d="M4 20.5V6.2l7-3v17.3"/><path d="M11 10h9v10.5"/><path d="M7 9h.1M7 13h.1M7 17h.1M15 13.5h.1M15 17h.1"/><path d="M3 20.5h18"/>',
    checkCircle: '<circle cx="12" cy="12" r="8.4"/><path d="M8.4 12.3l2.5 2.4 4.6-4.9"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    phone: '<path d="M8.5 4.5l2 3.5-1.8 1.6a10 10 0 0 0 5.2 5.2l1.6-1.8 3.5 2v2.2a2 2 0 0 1-2.2 2 15.5 15.5 0 0 1-13.6-13.6 2 2 0 0 1 2-2.2z"/>'
  };
  function icon(n, cls) {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + (I[n] || '') + '</svg>';
  }
  window.icon = icon;

  /* ---------------- state ---------------- */
  var state = {
    lang: 'ar',
    screen: 'dashboard',
    empId: null,
    empTab: 'personal',
    empQuery: '',
    deptFilter: 'all',
    typeFilter: 'all',
    attDate: DB.today,
    attQuery: '',
    payrollMonth: DB.monthKey(new Date()),
    payrollResult: null,
    payrollBusy: false,
    leaveTab: 'pending',
    settingsDraft: null,
    modules: {},
    reportTab: 'payroll',
    reportMonth: null,
    drawer: false
  };
  window.state = state;

  /* ---------------- i18n + format ---------------- */
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function L(o) {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[state.lang] != null ? o[state.lang] : (o.ar || o.en || '');
  }
  window.L = L;

  function num(n, dec) {
    if (n == null || isNaN(n)) n = 0;
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  }
  window.num = num;

  function egp(n, dec) {
    var v = num(Math.round(n * 100) / 100, dec || 0);
    return state.lang === 'ar' ? v + ' ج.م' : 'EGP ' + v;
  }
  window.egp = egp;

  function dateFmt(iso, opts) {
    if (!iso) return '—';
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    var mon = state.lang === 'ar' ? AR_MONTHS[d.getMonth()] : EN_MONTHS[d.getMonth()];
    if (opts && opts.short) return d.getDate() + ' ' + mon;
    if (opts && opts.day) return (state.lang === 'ar' ? AR_DAYS[d.getDay()] : EN_DAYS[d.getDay()]) + '، ' + d.getDate() + ' ' + mon + ' ' + d.getFullYear();
    return d.getDate() + ' ' + mon + ' ' + d.getFullYear();
  }
  window.dateFmt = dateFmt;

  function dayName(iso) {
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    return state.lang === 'ar' ? AR_DAYS[d.getDay()] : EN_DAYS[d.getDay()];
  }
  window.dayName = dayName;

  function monthLabel(key) {
    var p = key.split('-').map(Number);
    return (state.lang === 'ar' ? AR_MONTHS[p[1] - 1] : EN_MONTHS[p[1] - 1]) + ' ' + p[0];
  }
  window.monthLabel = monthLabel;

  function timeFmt(t) {
    if (!t) return '—';
    return t;
  }
  window.timeFmt = timeFmt;

  function initials(e) {
    var n = L(e.name).split(' ').filter(Boolean);
    return (n[0] ? n[0][0] : '') + (n[1] ? n[1][0] : '');
  }
  window.initials = initials;

  function daysBetween(a, b) {
    var A = new Date(a), B = new Date(b);
    return Math.round((B - A) / 86400000) + 1;
  }
  window.daysBetween = daysBetween;

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  window.todayISO = todayISO;

  /* ---------------- payroll math ---------------- */
  function otHours(emp) {
    if (emp.type === 'consultant' || /Manager|مدير/.test(emp.title.en)) return 0;
    var h = 0;
    var n = 0;
    for (var i = 0; i < emp.id.length; i++) n += emp.id.charCodeAt(i);
    if (emp.dept === 'prod') h = 6 + (n % 8);
    else if (emp.dept === 'cs' || emp.dept === 'sales') h = n % 5;
    return h;
  }
  window.otHours = otHours;

  function penaltiesOf(emp) {
    if (!(state.modules && state.modules.penalties) || !DB.penalties) return 0;
    return DB.penalties.filter(function (p) { return p.empId === emp.id; }).reduce(function (a, p) {
      return a + (p.kind === 'penalty' ? p.amount : -p.amount);
    }, 0);
  }
  window.penaltiesOf = penaltiesOf;

  function advanceOf(emp) {
    if (emp.id === 'EMP-1014') return 500;
    if (emp.id === 'EMP-1019') return 400;
    if (emp.id === 'EMP-1013') return 300;
    return 0;
  }
  window.advanceOf = advanceOf;

  function calcPay(emp, s, opts) {
    opts = opts || {};
    var hourly = emp.basic / (30 * (s.dailyHours || 8));
    var ot = Math.round(hourly * otHours(emp) * (s.otRate || 1.5));
    var gross = emp.basic + emp.allow + (opts.noOt ? 0 : ot);
    var base = emp.insured ? Math.max(s.insMin || 0, s.capEnabled ? Math.min(gross, s.insMax || gross) : gross) : 0;
    var ee = Math.round(base * (s.eeRate || 0) / 100);
    var er = Math.round(base * (s.erRate || 0) / 100);
    var annualGross = (gross - ee) * 12;
    var taxable = Math.max(0, Math.floor((annualGross - (s.exemption || 0)) / 10) * 10);
    var tax = 0, prev = 0;
    for (var i = 0; i < s.brackets.length; i++) {
      var b = s.brackets[i];
      var top = b.upTo == null ? Infinity : b.upTo;
      if (taxable > prev) tax += (Math.min(taxable, top) - prev) * (b.rate / 100);
      prev = top;
      if (taxable <= top) break;
    }
    var monthlyTax = Math.round(tax / 12);
    var ded = advanceOf(emp) + penaltiesOf(emp);
    var net = gross - ee - monthlyTax - ded;
    return {
      emp: emp, basic: emp.basic, allow: emp.allow, ot: opts.noOt ? 0 : ot, gross: gross,
      insBase: base, ee: ee, er: er, tax: monthlyTax, ded: ded, net: net, cost: gross + er
    };
  }
  window.calcPay = calcPay;

  function computePayroll(monthKey, s) {
    s = s || DB.settings;
    var p = monthKey.split('-').map(Number);
    var monthEnd = new Date(p[0], p[1], 0);
    var rows = DB.employees.filter(function (e) {
      return new Date(e.hire) <= monthEnd;
    }).map(function (e) { return calcPay(e, s); });
    var t = { gross: 0, ee: 0, er: 0, tax: 0, ded: 0, net: 0, cost: 0, ot: 0, basic: 0, allow: 0 };
    rows.forEach(function (r) {
      t.gross += r.gross; t.ee += r.ee; t.er += r.er; t.tax += r.tax; t.ded += r.ded; t.net += r.net; t.cost += r.cost; t.ot += r.ot; t.basic += r.basic; t.allow += r.allow;
    });
    return { month: monthKey, rows: rows, totals: t, at: todayISO() };
  }
  window.computePayroll = computePayroll;

  function payrollFor(monthKey) {
    if (state.payrollResult && state.payrollResult.month === monthKey) return state.payrollResult;
    if (DB.payrollRuns[monthKey]) return computePayroll(monthKey);
    return null;
  }
  window.payrollFor = payrollFor;

  /* ---------------- toast + modal ---------------- */
  function toast(msg, kind) {
    var root = document.getElementById('toast-root');
    var el = document.createElement('div');
    el.className = 'toast' + (kind === 'warn' ? ' warn' : '');
    el.innerHTML = icon(kind === 'warn' ? 'alert' : 'checkCircle') + '<span>' + msg + '</span>';
    root.appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; }, 2600);
    setTimeout(function () { el.remove(); }, 2950);
  }
  window.toast = toast;

  function openModal(o) {
    closeModal();
    var root = document.getElementById('modal-root');
    var wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML =
      '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-h"><div><h3>' + o.title + '</h3>' + (o.sub ? '<div class="mh-sub">' + o.sub + '</div>' : '') + '</div>' +
        '<button class="mh-close" data-close aria-label="close">' + icon('x') + '</button></div>' +
        '<div class="modal-b">' + o.body + '</div>' +
        (o.footer ? '<div class="modal-f">' + o.footer + '</div>' : '') +
      '</div>';
    root.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap || ev.target.closest('[data-close]')) closeModal();
    });
    if (o.after) o.after(wrap);
    return wrap;
  }
  function closeModal() {
    var root = document.getElementById('modal-root');
    root.innerHTML = '';
    document.body.style.overflow = '';
  }
  window.openModal = openModal;
  window.closeModal = closeModal;

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); state.drawer = false; renderShell(); }
  });

  /* ---------------- shell ---------------- */
  var NAV = [
    { k: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', ico: 'grid' },
    { k: 'employees', ar: 'الموظفون', en: 'Employees', ico: 'users' },
    { k: 'attendance', ar: 'الحضور والانصراف', en: 'Attendance', ico: 'clock' },
    { k: 'leave', ar: 'الإجازات', en: 'Leave', ico: 'calendar' },
    { k: 'contracts', ar: 'العقود', en: 'Contracts', ico: 'file' },
    { k: 'documents', ar: 'المستندات', en: 'Documents', ico: 'folder' },
    { k: 'payroll', ar: 'المرتبات', en: 'Payroll', ico: 'wallet' },
    { k: 'reports', ar: 'التقارير', en: 'Reports', ico: 'chart' },
    { k: 'modules', ar: 'وحدات النظام', en: 'Modules', ico: 'grid' }
  ];
  window.NAV = NAV;

  function navCount(k) {
    if (k === 'leave') {
      var p = DB.leaves.filter(function (l) { return l.status === 'pending'; }).length;
      return p || null;
    }
    if (k === 'employees') return DB.employees.length;
    return null;
  }

  function renderShell() {
    var s = state;
    var dir = s.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = s.lang;
    document.documentElement.dir = dir;

    var navList = NAV.slice();
    if (state.modules && state.modules.penalties) {
      navList.splice(4, 0, { k: 'penalties', ar: 'الجزاءات والمكافآت', en: 'Penalties & bonuses', ico: 'alert' });
    }
    var navHtml = navList.map(function (n) {
      var c = navCount(n.k);
      return '<button class="nav-item' + (s.screen === n.k || (s.screen === 'employee' && n.k === 'employees') ? ' active' : '') + '" data-nav="' + n.k + '">' +
        icon(n.ico) + '<span>' + L({ ar: n.ar, en: n.en }) + '</span>' + (c ? '<span class="count">' + c + '</span>' : '') + '</button>';
    }).join('');

    document.getElementById('sidebar').innerHTML =
      '<div class="brand"><div class="brand-mark">' + icon('building') + '</div>' +
        '<div><div class="brand-name">' + L({ ar: 'الدلتا للأغذية', en: 'Delta Foods' }) + '</div>' +
        '<div class="brand-sub">' + L({ ar: 'نظام شؤون الموظفين', en: 'Employee Affairs' }) + '</div></div></div>' +
      '<nav class="nav">' +
        '<div class="nav-label">' + L({ ar: 'العمليات اليومية', en: 'DAILY OPERATIONS' }) + '</div>' +
        navHtml.slice(0, navHtml.indexOf('data-nav="leave"')) + navHtml.slice(navHtml.indexOf('data-nav="leave"')) +
      '</nav>' +
      '<div class="side-foot">' +
        '<button class="nav-item' + (s.screen === 'settings' ? ' active' : '') + '" data-nav="settings">' + icon('settings') + '<span>' + L({ ar: 'الإعدادات واللوائح', en: 'Settings & rules' }) + '</span></button>' +
        '<div class="divider" style="background:rgba(255,255,255,.08);margin:10px 4px"></div>' +
        '<button class="user-chip" data-nav="settings"><div class="avatar">' + initials({ name: DB.company.hr }) + '</div><div><div class="u-name">' + L(DB.company.hr) + '</div><div class="u-role">' + L(DB.company.hrTitle) + '</div></div></button>' +
      '</div>';

    var titles = {
      dashboard: { ar: 'لوحة التحكم', en: 'Dashboard', sub: { ar: 'نظرة سريعة على اليوم والشهر', en: 'Today at a glance' } },
      employees: { ar: 'الموظفون', en: 'Employees', sub: { ar: DB.employees.length + ' موظف مسجّل', en: DB.employees.length + ' registered employees' } },
      employee: { ar: 'ملف الموظف', en: 'Employee file', sub: { ar: 'البيانات والعقد والمستندات', en: 'Profile, contract and documents' } },
      attendance: { ar: 'الحضور والانصراف', en: 'Attendance', sub: { ar: 'تسجيل الحضور اليومي', en: 'Daily check-in board' } },
      leave: { ar: 'الإجازات', en: 'Leave', sub: { ar: 'الأرصدة والطلبات والموافقات', en: 'Balances, requests, approvals' } },
      contracts: { ar: 'العقود', en: 'Contracts', sub: { ar: 'أنواع العقود وتواريخ الانتهاء', en: 'Contract types and end dates' } },
      documents: { ar: 'المستندات', en: 'Documents', sub: { ar: 'أوراق الموظفين الرسمية', en: 'Official employee papers' } },
      payroll: { ar: 'المرتبات', en: 'Payroll', sub: { ar: 'تشغيل مرتب الشهر وكشوف المرتب', en: 'Run the month and review payslips' } },
      reports: { ar: 'التقارير', en: 'Reports', sub: { ar: 'تقارير المرتبات والحضور والإجازات', en: 'Payroll, attendance and leave reports' } },
      settings: { ar: 'الإعدادات واللوائح', en: 'Settings & rules', sub: { ar: 'الضرائب والتأمينات وسياسات العمل', en: 'Tax, insurance and work policies' } },
      modules: { ar: 'وحدات النظام', en: 'System modules', sub: { ar: 'وحدات منفصلة قابلة للإضافة', en: 'Separate modules you can add later' } },
      penalties: { ar: 'الجزاءات والمكافآت', en: 'Penalties & bonuses', sub: { ar: 'وحدة مضافة حديثًا', en: 'a newly added module' } }
    };
    var t = titles[s.screen] || titles.dashboard;
    var today = new Date();
    var dateLine = (s.lang === 'ar' ? AR_DAYS[today.getDay()] : EN_DAYS[today.getDay()]) + '، ' + today.getDate() + ' ' + (s.lang === 'ar' ? AR_MONTHS[today.getMonth()] : EN_MONTHS[today.getMonth()]) + ' ' + today.getFullYear();

    document.getElementById('topbar').innerHTML =
      '<button class="icon-btn hamburger" data-drawer aria-label="menu">' + icon('menu') + '</button>' +
      '<div><div class="tb-title">' + L({ ar: t.ar, en: t.en }) + '</div><div class="tb-sub">' + dateLine + ' · ' + L({ ar: 'الفرع الرئيسي — طنطا', en: 'Head office — Tanta' }) + '</div></div>' +
      '<div class="tb-tools">' +
        '<label class="search">' + icon('search') + '<input type="search" id="global-search" placeholder="' + L({ ar: 'ابحث عن موظف…', en: 'Search an employee…' }) + '" value="' + (state.screen === 'employees' ? state.empQuery.replace(/"/g, '&quot;') : '') + '"></label>' +
        '<button class="lang-btn" data-lang>' + icon('globe') + (s.lang === 'ar' ? 'English' : 'عربي') + '</button>' +
        '<button class="icon-btn" data-bell aria-label="notifications">' + icon('bell') + '<span class="dot"></span></button>' +
        '<div class="avatar" title="' + L(DB.company.hr) + '">' + initials({ name: DB.company.hr }) + '</div>' +
      '</div>';

    document.getElementById('demo-bar').innerHTML =
      icon('info') +
      '<div><b>' + L({ ar: 'نسخة تجريبية', en: 'Demo build' }) + '</b> — ' +
      L({ ar: 'البيانات كلها داخل الصفحة ومؤقتة: أي تحديث للصفحة يرجّعها لحالتها الأولى، ولا يوجد خادم أو قاعدة بيانات. جرّب أي زر بحرية.', en: 'All data lives inside the page and is temporary: reloading resets it, and there is no server or database. Click anything freely.' }) +
      ' <span style="white-space:nowrap;font-weight:600">' + L({ ar: '· الكود المصدري يُسلَّم كاملًا للعميل.', en: '· Full source code is handed to the client.' }) + '</span></div>';

    var scrim = document.getElementById('scrim');
    scrim.hidden = !state.drawer;
    document.getElementById('sidebar').classList.toggle('open', !!state.drawer);
  }
  window.renderShell = renderShell;

  function render() {
    renderShell();
    var v = document.getElementById('view');
    var fn = (window.Views || {})[state.screen] || window.Views.dashboard;
    v.innerHTML = fn();
    v.scrollTop = 0;
    window.scrollTo(0, 0);
    if (window.Views.afterRender) window.Views.afterRender();
  }
  window.render = render;

  function go(screen, opts) {
    opts = opts || {};
    state.screen = screen;
    if (opts.empId) { state.empId = opts.empId; state.empTab = opts.tab || 'personal'; }
    if (opts.query != null) state.empQuery = opts.query;
    state.drawer = false;
    render();
  }
  window.go = go;

  function setLang(l) {
    state.lang = l;
    render();
  }
  window.setLang = setLang;

  /* ---------------- global events ---------------- */
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-nav]'))) { go(el.getAttribute('data-nav')); return; }
    if (e.target.closest('[data-lang]')) { setLang(state.lang === 'ar' ? 'en' : 'ar'); return; }
    if (e.target.closest('[data-drawer]')) { state.drawer = !state.drawer; renderShell(); return; }
    if (e.target.closest('#scrim')) { state.drawer = false; renderShell(); return; }
    if (e.target.closest('[data-bell]')) {
      var pend = DB.leaves.filter(function (l) { return l.status === 'pending'; });
      openModal({
        title: L({ ar: 'التنبيهات', en: 'Notifications' }),
        sub: L({ ar: pend.length + ' طلب في انتظار قرارك', en: pend.length + ' requests waiting for you' }),
        body: pend.length ? pend.map(function (l) {
          var emp = DB.byId[l.empId];
          return '<div class="list-row"><div class="avatar sm">' + initials(emp) + '</div><div style="flex:1"><div class="t-strong t-sm">' + L(emp.name) + '</div><div class="t-xs t-muted">' + L(DB.leaveTypes[l.type]) + ' · ' + dateFmt(l.from, { short: true }) + ' — ' + dateFmt(l.to, { short: true }) + '</div></div><button class="btn btn-sm" data-nav="leave">' + L({ ar: 'مراجعة', en: 'Review' }) + '</button></div>';
        }).join('') : '<p class="t-muted">' + L({ ar: 'لا توجد تنبيهات.', en: 'Nothing to review.' }) + '</p>',
        footer: '<button class="btn" data-close>' + L({ ar: 'إغلاق', en: 'Close' }) + '</button>'
      });
      return;
    }
    if ((el = e.target.closest('[data-go]'))) {
      var parts = el.getAttribute('data-go').split(':');
      go(parts[0], { empId: parts[1] || null, tab: parts[2] });
      return;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'global-search') {
      state.empQuery = e.target.value;
      if (state.screen !== 'employees') { state.screen = 'employees'; }
      var v = document.getElementById('view');
      v.innerHTML = window.Views.employees();
      renderShell();
      var inp = document.getElementById('global-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    render();
    setInterval(function () {
      var c = document.getElementById('live-clock');
      if (!c) return;
      var d = new Date();
      c.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
    }, 1000);
  });
})();
