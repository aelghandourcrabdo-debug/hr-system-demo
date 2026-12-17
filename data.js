/* ============================================================
   Delta Food Industries — HR demo. Seed data (in-memory only).
   No network, no storage: every reload starts from this file.
   ============================================================ */
(function () {
  'use strict';

  var DEPTS = {
    sales:   { ar: 'المبيعات',            en: 'Sales' },
    finance: { ar: 'المحاسبة والمالية',    en: 'Finance' },
    hr:      { ar: 'الموارد البشرية',      en: 'Human Resources' },
    it:      { ar: 'تكنولوجيا المعلومات',  en: 'IT' },
    prod:    { ar: 'الإنتاج',              en: 'Production' },
    proc:    { ar: 'المشتريات',            en: 'Procurement' },
    cs:      { ar: 'خدمة العملاء',         en: 'Customer Service' },
    qa:      { ar: 'الجودة',               en: 'Quality' }
  };

  var TYPES = {
    permanent:  { ar: 'دائم',            en: 'Permanent' },
    fixed:      { ar: 'محدد المدة',      en: 'Fixed-term' },
    probation:  { ar: 'تحت التجربة',     en: 'Probation' },
    part:       { ar: 'دوام جزئي',       en: 'Part-time' },
    consultant: { ar: 'استشاري',         en: 'Consultant' }
  };

  var LEAVE_TYPES = {
    annual:  { ar: 'إجازة سنوية',   en: 'Annual leave' },
    sick:    { ar: 'إجازة مرضية',   en: 'Sick leave' },
    casual:  { ar: 'إجازة عارضة',   en: 'Casual leave' },
    unpaid:  { ar: 'بدون أجر',      en: 'Unpaid leave' }
  };

  /* name-ar, name-en, title-ar, title-en, dept, type, hire, basic, allowances, insured, phone, birth, gender, leave-used(annual,sick,casual) */
  var RAW = [
    ['دينا مصطفى', 'Dina Mostafa', 'مدير موارد بشرية', 'HR Manager', 'hr', 'permanent', '2017-02-05', 30000, 6500, true, '0100 412 8890', '1987-06-14', 'f', [8, 2, 1]],
    ['منى سعيد الشاذلي', 'Mona Said Elshazly', 'مدير مالي', 'Finance Manager', 'finance', 'permanent', '2018-07-15', 32000, 7000, true, '0122 305 7714', '1985-11-02', 'f', [12, 4, 0]],
    ['أحمد محمود عبد الرحمن', 'Ahmed Mahmoud Abdelrahman', 'مدير مبيعات', 'Sales Manager', 'sales', 'permanent', '2019-03-04', 28000, 6000, true, '0106 884 2210', '1988-01-23', 'm', [5, 0, 2]],
    ['حسام الدين رمزي', 'Hossam Eldin Ramzy', 'مدير تقنية المعلومات', 'IT Manager', 'it', 'permanent', '2018-10-01', 26000, 5500, true, '0111 220 4487', '1986-04-19', 'm', [10, 1, 0]],
    ['شريف عادل', 'Sherif Adel', 'مدير مشتريات', 'Procurement Manager', 'proc', 'permanent', '2019-12-02', 22000, 4500, true, '0109 771 3025', '1989-09-08', 'm', [7, 0, 1]],
    ['سارة إبراهيم', 'Sara Ibrahim', 'محاسب أول', 'Senior Accountant', 'finance', 'permanent', '2019-09-22', 18000, 3000, true, '0128 664 1103', '1992-03-30', 'f', [14, 3, 2]],
    ['كريم عبد العزيز', 'Karim Abdelaziz', 'مهندس شبكات', 'Network Engineer', 'it', 'fixed', '2022-09-01', 16500, 2500, true, '0101 553 9082', '1994-07-12', 'm', [6, 0, 0]],
    ['مصطفى كامل حسن', 'Mostafa Kamel Hassan', 'مشرف إنتاج', 'Production Supervisor', 'prod', 'permanent', '2020-01-12', 14500, 2500, true, '0115 338 7741', '1990-12-05', 'm', [9, 5, 3]],
    ['عمرو حسنين', 'Amr Hassanein', 'أخصائي مشتريات', 'Procurement Specialist', 'proc', 'permanent', '2020-11-08', 13500, 2000, true, '0102 990 6634', '1993-05-17', 'm', [11, 2, 1]],
    ['إيمان السيد', 'Eman Elsayed', 'مشرف خدمة عملاء', 'CS Supervisor', 'cs', 'permanent', '2020-04-27', 13000, 1900, true, '0127 441 8823', '1995-02-11', 'f', [4, 6, 2]],
    ['هبة الله فتحي', 'Hebatullah Fathy', 'أخصائي موارد بشرية', 'HR Specialist', 'hr', 'permanent', '2021-05-03', 12000, 1800, true, '0114 220 5519', '1996-08-25', 'f', [6, 1, 1]],
    ['نهى فؤاد', 'Noha Fouad', 'مسؤول جودة', 'Quality Officer', 'qa', 'permanent', '2021-08-16', 11000, 1600, true, '0100 337 4412', '1994-10-09', 'f', [8, 0, 0]],
    ['مي عبد الحميد', 'Mai Abdelhamid', 'أخصائي تسويق', 'Marketing Specialist', 'sales', 'fixed', '2024-01-15', 10500, 1800, true, '0122 118 7745', '1998-04-21', 'f', [3, 0, 1]],
    ['محمد صلاح الدين', 'Mohamed Salah Eldin', 'مندوب مبيعات', 'Sales Representative', 'sales', 'fixed', '2024-04-01', 9500, 2500, true, '0111 664 2213', '1997-01-14', 'm', [5, 2, 0]],
    ['نورا حمدي', 'Nourhan Hamdy', 'أخصائي جودة', 'Quality Specialist', 'qa', 'probation', '2026-12-01', 9500, 1500, true, '0106 220 8891', '2000-03-07', 'f', [0, 0, 0]],
    ['رانيا إبراهيم', 'Rania Ibrahim', 'محاسب', 'Accountant', 'finance', 'probation', '2026-11-02', 9000, 1400, true, '0128 991 4402', '1999-06-28', 'f', [1, 0, 0]],
    ['وليد سمير', 'Walid Samir', 'فني صيانة', 'Maintenance Technician', 'prod', 'permanent', '2021-03-30', 8800, 1100, true, '0109 552 7730', '1991-11-16', 'm', [12, 7, 2]],
    ['ياسمين طارق', 'Yasmine Tarek', 'ممثل خدمة عملاء', 'Customer Service Rep', 'cs', 'permanent', '2023-02-19', 8500, 1200, true, '0101 778 3345', '1999-09-03', 'f', [7, 1, 0]],
    ['طارق الجندي', 'Tarek Elgendy', 'عامل إنتاج', 'Production Operator', 'prod', 'fixed', '2023-06-11', 7200, 900, true, '0115 442 9908', '1996-12-22', 'm', [9, 3, 1]],
    ['خالد أنور', 'Khaled Anwar', 'مندوب مبيعات', 'Sales Representative', 'sales', 'part', '2025-07-06', 6000, 800, true, '0102 331 5567', '2001-02-18', 'm', [2, 0, 0]],
    ['سامح عبد اللطيف', 'Sameh Abdel Latif', 'استشاري أمن معلومات', 'Information Security Consultant', 'it', 'consultant', '2026-02-01', 20000, 0, false, '0114 887 2231', '1983-08-30', 'm', [0, 0, 0]]
  ];

  var COMPANY = {
    ar: 'شركة الدلتا للصناعات الغذائية',
    en: 'Delta Food Industries',
    shortAr: 'الدلتا للأغذية',
    shortEn: 'Delta Foods',
    addrAr: 'المنطقة الصناعية الأولى، طنطا، الغربية',
    addrEn: 'First Industrial Zone, Tanta, Gharbia',
    taxId: '٢٤٧-٨٩١-٤٤٣',
    taxIdEn: '247-891-443',
    crn: '١٤٢٨٧ طنطا',
    hr: { ar: 'دينا مصطفى', en: 'Dina Mostafa' },
    hrTitle: { ar: 'مدير الموارد البشرية', en: 'HR Manager' }
  };

  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }

  function build() {
    var emps = RAW.map(function (r, i) {
      var id = 'EMP-' + (1001 + i);
      var first = r[1].split(' ')[0].toLowerCase();
      var last = r[1].split(' ').slice(-1)[0].toLowerCase().replace(/[^a-z]/g, '');
      return {
        id: id,
        name: { ar: r[0], en: r[1] },
        title: { ar: r[2], en: r[3] },
        dept: r[4],
        type: r[5],
        hire: r[6],
        basic: r[7],
        allow: r[8],
        insured: r[9],
        phone: r[10],
        birth: r[11],
        gender: r[12],
        email: first + '.' + last + '@deltafoods.com.eg',
        nationalId: '2' + (r[11].slice(2, 4)) + (r[11].slice(5, 7)) + (r[11].slice(8, 10)) + '19' + pad(i + 120, 4) + '4',
        address: 'شارع ' + ['البحر', 'الجيش', 'سعيد', 'المدينة المنورة', 'الجلاء'][i % 5] + '، طنطا',
        emergency: { ar: ['والدته', 'والده', 'زوجته', 'شقيقه', 'شقيقته'][i % 5], en: ['Mother', 'Father', 'Spouse', 'Brother', 'Sister'][i % 5] },
        bank: ['البنك الأهلي المصري', 'بنك مصر', 'بنك القاهرة', 'بنك الإسكندرية'][i % 4],
        iban: 'EG38 0019 0005 0000 0001 ' + pad(2340 + i * 37, 6),
        leave: {
          annual: { total: 21, used: r[13][0] },
          sick: { total: 14, used: r[13][1] },
          casual: { total: 7, used: r[13][2] }
        },
        status: 'active',
        marital: r[11] < '1996' ? 'married' : 'single'
      };
    });

    var byId = {};
    emps.forEach(function (e) { byId[e.id] = e; });

    /* ---- contracts ---- */
    var contracts = emps.map(function (e, i) {
      var end = null;
      if (e.type === 'fixed') {
        var d = new Date(e.hire);
        d.setFullYear(d.getFullYear() + 2);
        end = d.toISOString().slice(0, 10);
        if (e.id === 'EMP-1007') end = '2027-01-31';
        if (e.id === 'EMP-1014') end = '2026-12-31';
        if (e.id === 'EMP-1019') end = '2027-06-10';
      }
      if (e.type === 'consultant') end = '2027-01-31';
      var probationEnd = null;
      if (e.type === 'probation') {
        var p = new Date(e.hire); p.setMonth(p.getMonth() + 3); probationEnd = p.toISOString().slice(0, 10);
      }
      return {
        id: 'CT-' + (4101 + i),
        empId: e.id,
        type: e.type,
        start: e.hire,
        end: end,
        probationEnd: probationEnd,
        basic: e.basic,
        allow: e.allow,
        notice: e.type === 'consultant' ? 15 : 30,
        hours: e.type === 'part' ? 24 : 48,
        signed: true,
        annualDays: 21
      };
    });

    /* ---- documents ---- */
    var docs = [];
    emps.forEach(function (e, i) {
      var base = 2020 + (i % 6);
      docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'contract', title: { ar: 'عقد العمل', en: 'Employment contract' }, no: 'CT-' + (4101 + i), issued: e.hire, expires: null, status: 'valid', size: '412 KB' });
      docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'id', title: { ar: 'بطاقة الرقم القومي', en: 'National ID card' }, no: e.nationalId, issued: base + '-04-18', expires: (base + 7) + '-04-17', status: 'valid', size: '1.1 MB' });
      docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'degree', title: { ar: 'شهادة المؤهل الدراسي', en: 'University certificate' }, no: 'GR-' + (3000 + i), issued: (Number(e.birth.slice(0, 4)) + 22) + '-07-15', expires: null, status: 'valid', size: '680 KB' });
      docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'insurance', title: { ar: 'شهادة التأمينات الاجتماعية', en: 'Social insurance certificate' }, no: 'INS-' + (7000 + i), issued: e.hire, expires: '2027-03-31', status: i === 15 ? 'expiring' : 'valid', size: '295 KB' });
      if (e.dept === 'prod') docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'health', title: { ar: 'الشهادة الصحية', en: 'Health certificate' }, no: 'HC-' + (1200 + i), issued: '2026-05-12', expires: '2026-12-28', status: 'expiring', size: '240 KB' });
      if (i % 4 === 1) docs.push({ id: 'DOC-' + (9000 + docs.length), empId: e.id, kind: 'bank', title: { ar: 'إقرار بيانات البنك', en: 'Bank details form' }, no: 'BNK-' + (5100 + i), issued: '2025-02-11', expires: null, status: 'valid', size: '150 KB' });
    });

    /* ---- leave requests ---- */
    var leaves = [
      { id: 'LR-2201', empId: 'EMP-1018', type: 'annual', from: '2026-12-22', to: '2026-12-24', days: 3, status: 'pending', submitted: '2026-12-14', note: { ar: 'سفر عائلي إلى الإسكندرية', en: 'Family trip to Alexandria' } },
      { id: 'LR-2202', empId: 'EMP-1014', type: 'annual', from: '2026-12-28', to: '2026-12-31', days: 4, status: 'pending', submitted: '2026-12-15', note: { ar: 'إجازة نهاية العام', en: 'Year-end break' } },
      { id: 'LR-2203', empId: 'EMP-1019', type: 'sick', from: '2026-12-20', to: '2026-12-21', days: 2, status: 'pending', submitted: '2026-12-16', note: { ar: 'إجازة مرضية بتقرير طبي', en: 'Sick leave with medical report' } },
      { id: 'LR-2198', empId: 'EMP-1007', type: 'annual', from: '2026-11-23', to: '2026-11-25', days: 3, status: 'approved', submitted: '2026-11-10', decided: '2026-11-11', note: { ar: 'ظروف عائلية', en: 'Family circumstances' } },
      { id: 'LR-2197', empId: 'EMP-1004', type: 'sick', from: '2026-11-09', to: '2026-11-09', days: 1, status: 'approved', submitted: '2026-11-09', decided: '2026-11-09', note: { ar: 'نزلة برد', en: 'Flu' } },
      { id: 'LR-2195', empId: 'EMP-1013', type: 'casual', from: '2026-11-16', to: '2026-11-16', days: 1, status: 'rejected', submitted: '2026-11-15', decided: '2026-11-15', note: { ar: 'ارتباط شخصي', en: 'Personal errand' } }
    ];

    /* ---- attendance: last 24 days + today, deterministic ---- */
    var seed = 20261217;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    var attendance = {}; // date -> { empId: {in, out, status} }
    var today = new Date();
    function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    for (var back = 24; back >= 0; back--) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
      var dow = d.getDay();
      if (dow === 5 || dow === 6) continue; // Fri/Sat weekend
      var day = {};
      emps.forEach(function (e) {
        var r = rnd();
        var onLeave = false;
        if (e.id === 'EMP-1018' && back === 0) onLeave = true;
        if (e.id === 'EMP-1014' && back === 0) onLeave = true;
        if (e.id === 'EMP-1019' && back === 0) onLeave = true;
        if (onLeave) { day[e.id] = { status: 'leave', in: null, out: null }; return; }
        if (e.type === 'consultant' && dow !== 1) { day[e.id] = { status: 'remote', in: null, out: null }; return; }
        if (r < 0.045) { day[e.id] = { status: 'absent', in: null, out: null }; return; }
        var lateMin = r < 0.2 ? Math.floor(8 + rnd() * 34) : 0;
        var inMin = 9 * 60 + lateMin - (lateMin ? 0 : Math.floor(rnd() * 12));
        var outMin = 17 * 60 + Math.floor(rnd() * 48);
        day[e.id] = {
          status: lateMin > 15 ? 'late' : 'present',
          in: pad(Math.floor(inMin / 60)) + ':' + pad(inMin % 60),
          out: back === 0 ? null : pad(Math.floor(outMin / 60)) + ':' + pad(outMin % 60)
        };
      });
      attendance[iso(d)] = day;
    }
    /* today: a few still not checked in */
    var todayKey = iso(today);
    ['EMP-1015', 'EMP-1016', 'EMP-1021'].forEach(function (id) {
      if (attendance[todayKey] && attendance[todayKey][id] && attendance[todayKey][id].status !== 'remote') {
        attendance[todayKey][id] = { status: 'pending', in: null, out: null };
      }
    });
    if (attendance[todayKey]) {
      ['EMP-1001', 'EMP-1002', 'EMP-1003'].forEach(function (id) {
        if (attendance[todayKey][id]) { attendance[todayKey][id].out = null; attendance[todayKey][id].status = attendance[todayKey][id].status === 'late' ? 'late' : 'present'; }
      });
    }

    /* ---- payroll settings (defaults per Egyptian law, editable) ---- */
    var settings = {
      exemption: 20000,
      brackets: [
        { upTo: 40000, rate: 0 },
        { upTo: 55000, rate: 10 },
        { upTo: 70000, rate: 15 },
        { upTo: 200000, rate: 20 },
        { upTo: 400000, rate: 22.5 },
        { upTo: 1200000, rate: 25 },
        { upTo: null, rate: 27.5 }
      ],
      eeRate: 11,
      erRate: 18.75,
      insMin: 2700,
      insMax: 16700,
      capEnabled: true,
      dailyHours: 8,
      workDays: 6,
      graceMin: 15,
      lateDeduct: 0.5,
      otRate: 1.5,
      autoInsurance: true
    };

    /* ---- previous payroll runs ---- */
    function monthKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
    var prev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    var runs = {};
    runs[monthKey(prev)] = { month: monthKey(prev), at: iso(new Date(today.getFullYear(), today.getMonth() - 1, 28)), by: 'دينا مصطفى', status: 'paid' };

    /* ---- activity feed ---- */
    var activity = [
      { at: '2026-12-17 09:04', who: { ar: 'أحمد محمود', en: 'Ahmed Mahmoud' }, what: { ar: 'سجّل الحضور', en: 'checked in' }, tag: 'att' },
      { at: '2026-12-16 14:22', who: { ar: 'دينا مصطفى', en: 'Dina Mostafa' }, what: { ar: 'اعتمدت طلب إجازة لـ كريم عبد العزيز', en: 'approved a leave request for Karim Abdelaziz' }, tag: 'leave' },
      { at: '2026-12-16 11:10', who: { ar: 'دينا مصطفى', en: 'Dina Mostafa' }, what: { ar: 'أضافت الموظف نورا حمدي', en: 'added employee Nourhan Hamdy' }, tag: 'emp' },
      { at: '2026-12-15 16:45', who: { ar: 'منى سعيد', en: 'Mona Said' }, what: { ar: 'صدّرت تقرير مرتبات نوفمبر', en: 'exported the November payroll report' }, tag: 'pay' },
      { at: '2026-12-15 10:02', who: { ar: 'هبة الله فتحي', en: 'Hebatullah Fathy' }, what: { ar: 'حدّثت مستندات ٣ موظفين', en: 'updated documents for 3 employees' }, tag: 'doc' }
    ];

    return {
      company: COMPANY,
      depts: DEPTS,
      types: TYPES,
      leaveTypes: LEAVE_TYPES,
      employees: emps,
      byId: byId,
      contracts: contracts,
      documents: docs,
      leaves: leaves,
      attendance: attendance,
      settings: settings,
      payrollRuns: runs,
      activity: activity,
      today: todayKey,
      monthKey: monthKey
    };
  }

  window.DB = build();
  window.DB.rebuild = build;
})();
