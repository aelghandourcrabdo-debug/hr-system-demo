/* ============================================================
   Views B: attendance, leave, contracts, documents
   ============================================================ */
(function () {
  'use strict';
  var DB = window.DB, S = window.state, L = window.L, icon = window.icon;
  var Views = window.Views = window.Views || {};

  /* ---------------- attendance ---------------- */
  Views.attendance = function () {
    var today = window.todayISO();
    var isToday = S.attDate === today;
    var keys = Object.keys(DB.attendance).sort();
    var st = window.attStats(S.attDate);
    var total = DB.employees.length;

    var dateOpts = keys.slice().reverse().map(function (k) {
      return '<option value="' + k + '"' + (k === S.attDate ? ' selected' : '') + '>' + window.dateFmt(k, { short: true }) + ' — ' + window.dayName(k) + (k === today ? ' (' + L({ ar: 'اليوم', en: 'today' }) + ')' : '') + '</option>';
    }).join('');

    var board = '';
    if (isToday) {
      var day = DB.attendance[S.attDate] || {};
      board = '<div class="att-grid">' + DB.employees.map(function (e) {
        var rec = day[e.id] || { status: 'pending' };
        var stMap = {
          present: ['ok', { ar: 'حاضر', en: 'Present' }], late: ['warn', { ar: 'متأخر', en: 'Late' }],
          absent: ['danger', { ar: 'غائب', en: 'Absent' }], leave: ['info', { ar: 'إجازة', en: 'On leave' }],
          remote: ['neutral', { ar: 'عن بُعد', en: 'Remote' }], pending: ['neutral', { ar: 'لم يسجّل', en: 'Not checked in' }]
        };
        var s = stMap[rec.status] || stMap.pending;
        var action = '';
        if (rec.status === 'pending' || rec.status === 'absent') {
          action = '<button class="btn btn-sm btn-primary btn-block" data-act="check-in" data-emp="' + e.id + '">' + icon('logIn') + L({ ar: 'تسجيل حضور', en: 'Check in' }) + '</button>';
        } else if (rec.in && !rec.out) {
          action = '<button class="btn btn-sm btn-block" data-act="check-out" data-emp="' + e.id + '">' + icon('logOut') + L({ ar: 'تسجيل انصراف', en: 'Check out' }) + '</button>';
        } else if (rec.out) {
          action = '<div class="t-xs t-muted" style="text-align:center;padding:6px 0">' + L({ ar: 'اكتمل اليوم', en: 'Day complete' }) + '</div>';
        } else {
          action = '<div class="t-xs t-muted" style="text-align:center;padding:6px 0">' + L({ ar: rec.status === 'leave' ? 'إجازة معتمدة' : 'لا ينطبق', en: rec.status === 'leave' ? 'Approved leave' : 'N/A' }) + '</div>';
        }
        return '<div class="att-card"><div class="ac-top"><div class="avatar sm">' + window.initials(e) + '</div>' +
          '<div style="flex:1;min-width:0"><div class="ac-name">' + L(e.name) + '</div><div class="ac-role">' + L(e.title) + '</div></div>' + window.badge(s[0], L(s[1])) + '</div>' +
          '<div class="ac-times"><div>' + L({ ar: 'حضور', en: 'In' }) + '<b>' + (rec.in ? window.timeFmt(rec.in) : '—') + '</b></div>' +
          '<div>' + L({ ar: 'انصراف', en: 'Out' }) + '<b>' + (rec.out ? window.timeFmt(rec.out) : '—') + '</b></div>' +
          '<div>' + L({ ar: 'ساعات', en: 'Hours' }) + '<b>' + (rec.in && rec.out ? hoursWorked(rec.in, rec.out) : '—') + '</b></div></div>' + action + '</div>';
      }).join('') + '</div>';
    } else {
      var day2 = DB.attendance[S.attDate] || {};
      board = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'الإدارة', en: 'Department' }) + '</th><th>' + L({ ar: 'الحضور', en: 'Check-in' }) + '</th><th>' + L({ ar: 'الانصراف', en: 'Check-out' }) + '</th><th>' + L({ ar: 'الساعات', en: 'Hours' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th></tr></thead><tbody>' +
        DB.employees.map(function (e) {
          var rec = day2[e.id] || { status: 'absent' };
          var stMap = { present: ['ok', { ar: 'حاضر', en: 'Present' }], late: ['warn', { ar: 'متأخر', en: 'Late' }], absent: ['danger', { ar: 'غائب', en: 'Absent' }], leave: ['info', { ar: 'إجازة', en: 'Leave' }], remote: ['neutral', { ar: 'عن بُعد', en: 'Remote' }] };
          var s = stMap[rec.status] || stMap.absent;
          return '<tr><td>' + window.empCell(e, e.id) + '</td><td class="hide-sm">' + L(DB.depts[e.dept]) + '</td><td class="num">' + (rec.in ? window.timeFmt(rec.in) : '—') + '</td><td class="num">' + (rec.out ? window.timeFmt(rec.out) : '—') + '</td><td class="num">' + (rec.in && rec.out ? hoursWorked(rec.in, rec.out) : '—') + '</td><td>' + window.badge(s[0], L(s[1])) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    function hoursWorked(a, b) {
      var A = a.split(':').map(Number), B = b.split(':').map(Number);
      var m = (B[0] * 60 + B[1]) - (A[0] * 60 + A[1]);
      if (m < 0) m += 1440;
      return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
    }

    var now = new Date();
    var clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');

    return window.head(L({ ar: 'الحضور والانصراف', en: 'Attendance' }), L({ ar: 'تسجيل الحضور بضغطة، والاحتساب يتحدّث في لوحة التحكم والتقارير', en: 'One click to check in, and the numbers update across the dashboard and reports' }),
      '<button class="btn" data-act="export" data-what="attendance">' + icon('download') + L({ ar: 'تصدير', en: 'Export' }) + '</button>' +
      '<button class="btn btn-primary" data-act="check-all">' + icon('logIn') + L({ ar: 'تسجيل حضور المتأخرين', en: 'Check in everyone pending' }) + '</button>') +
      '<div class="grid g-side" style="margin-bottom:16px">' +
        '<div class="card"><div class="card-b" style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">' +
          '<div><div class="clock" id="live-clock">' + clock + '</div><div class="clock-sub">' + window.dateFmt(today, { day: true }) + ' · ' + L({ ar: 'الوردية الصباحية ', en: 'Morning shift ' }) + '<span dir="ltr">09:00 — 17:00</span>' + '</div></div>' +
          '<div style="margin-inline-start:auto"><select class="input" data-att-date style="width:auto">' + dateOpts + '</select></div>' +
        '</div></div>' +
        '<div class="card"><div class="card-b" style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">' +
          '<div><div class="t-xs t-muted">' + L({ ar: 'حاضر', en: 'Present' }) + '</div><div class="kpi-val" style="font-size:20px;color:#0F6B5C">' + st.present + '</div></div>' +
          '<div><div class="t-xs t-muted">' + L({ ar: 'متأخر', en: 'Late' }) + '</div><div class="kpi-val" style="font-size:20px;color:#9A6300">' + st.late + '</div></div>' +
          '<div><div class="t-xs t-muted">' + L({ ar: 'إجازة', en: 'On leave' }) + '</div><div class="kpi-val" style="font-size:20px;color:#1F5D8C">' + st.leave + '</div></div>' +
          '<div><div class="t-xs t-muted">' + L({ ar: 'غياب / لم يسجّل', en: 'Absent / not in' }) + '</div><div class="kpi-val" style="font-size:20px;color:#B93B33">' + (st.absent + st.pending) + '</div></div>' +
          '<div style="grid-column:span 2;border-top:1px solid var(--line-2);padding-top:10px" class="t-xs t-muted">' + L({ ar: 'سماح التأخير ' + DB.settings.graceMin + ' دقيقة · خصم نصف يوم بعدها', en: 'Late grace ' + DB.settings.graceMin + ' min · half-day deduction after that' }) + '</div>' +
        '</div></div>' +
      '</div>' +
      '<div class="card"><div class="card-h"><div><h3>' + L({ ar: isToday ? 'تسجيل اليوم' : 'سجل يوم ' + window.dateFmt(S.attDate), en: isToday ? "Today's board" : 'Record for ' + window.dateFmt(S.attDate) }) + '</h3>' +
        '<div class="ch-sub">' + L({ ar: 'اضغط على أي موظف لتسجيل حضوره أو انصرافه', en: 'Click any employee to record check-in or check-out' }) + '</div></div>' +
        '<div class="ch-actions"><div class="chip">' + icon('users') + total + ' ' + L({ ar: 'موظف', en: 'employees' }) + '</div></div></div>' +
        '<div class="card-b">' + board + '</div></div>';
  };

  /* ---------------- leave ---------------- */
  Views.leave = function () {
    var pend = DB.leaves.filter(function (l) { return l.status === 'pending'; });
    var list = DB.leaves.filter(function (l) { return S.leaveTab === 'all' ? true : l.status === S.leaveTab; })
      .sort(function (a, b) { return a.submitted < b.submitted ? 1 : -1; });

    var statusBadge = function (s) {
      return s === 'approved' ? window.badge('ok', L({ ar: 'معتمدة', en: 'Approved' })) : s === 'pending' ? window.badge('warn', L({ ar: 'معلّقة', en: 'Pending' })) : window.badge('danger', L({ ar: 'مرفوضة', en: 'Rejected' }));
    };

    var rows = list.length ? list.map(function (l) {
      var e = DB.byId[l.empId];
      var bal = e.leave[l.type] || { total: 0, used: 0 };
      var left = bal.total - bal.used;
      var act = l.status === 'pending'
        ? '<div class="row" style="gap:6px;justify-content:flex-end"><button class="btn btn-sm btn-primary" data-act="approve-leave" data-id="' + l.id + '">' + icon('check') + L({ ar: 'موافقة', en: 'Approve' }) + '</button><button class="btn btn-sm btn-danger" data-act="reject-leave" data-id="' + l.id + '">' + L({ ar: 'رفض', en: 'Reject' }) + '</button></div>'
        : '<div class="t-xs t-muted">' + (l.decided ? L({ ar: 'قرار في', en: 'Decided' }) + ' ' + window.dateFmt(l.decided, { short: true }) : '—') + '</div>';
      return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td>' +
        '<td>' + L(DB.leaveTypes[l.type]) + '</td>' +
        '<td class="num">' + window.dateFmt(l.from, { short: true }) + ' → ' + window.dateFmt(l.to, { short: true }) + '</td>' +
        '<td class="num t-strong">' + l.days + '</td>' +
        '<td class="num t-sm t-muted">' + left + ' ' + L({ ar: 'متبقٍ', en: 'left' }) + '</td>' +
        '<td>' + statusBadge(l.status) + '</td>' +
        '<td class="ta-end">' + act + '</td></tr>';
    }).join('') : '<tr><td colspan="7"><div class="empty">' + icon('calendar') + '<div>' + L({ ar: 'لا توجد طلبات في هذا القسم', en: 'No requests in this tab' }) + '</div></div></td></tr>';

    var tabs = [['pending', { ar: 'معلّقة', en: 'Pending' }], ['approved', { ar: 'معتمدة', en: 'Approved' }], ['rejected', { ar: 'مرفوضة', en: 'Rejected' }], ['all', { ar: 'الكل', en: 'All' }]];

    var approvedDays = DB.leaves.filter(function (l) { return l.status === 'approved'; }).reduce(function (a, l) { return a + l.days; }, 0);

    var balances = DB.employees.slice(0, 8).map(function (e) {
      var b = e.leave.annual;
      var left = b.total - b.used;
      var pct = Math.round(b.used / b.total * 100);
      return '<div style="margin-bottom:10px"><div class="row between" style="margin-bottom:4px"><span class="t-sm">' + L(e.name) + '</span><span class="t-xs t-muted num">' + left + '/' + b.total + '</span></div><div class="bar ' + (pct > 80 ? 'danger' : pct > 55 ? 'warn' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
    }).join('');

    var empOpts = DB.employees.map(function (e) { return '<option value="' + e.id + '">' + L(e.name) + ' — ' + L(e.title) + '</option>'; }).join('');
    var typeOpts = Object.keys(DB.leaveTypes).map(function (k) { return '<option value="' + k + '">' + L(DB.leaveTypes[k]) + '</option>'; }).join('');

    return window.head(L({ ar: 'الإجازات', en: 'Leave' }), L({ ar: 'طلبات، موافقات، وأرصدة تتحدّث لحظيًا', en: 'Requests, approvals and balances that update live' }),
      '<button class="btn btn-primary" data-act="new-leave">' + icon('plus') + L({ ar: 'طلب إجازة', en: 'New request' }) + '</button>') +
      '<div class="kpis">' +
      window.kpi({ ico: 'file', label: L({ ar: 'طلبات معلّقة', en: 'Pending requests' }), value: pend.length, foot: L({ ar: 'بانتظار قرار الموارد البشرية', en: 'waiting on HR' }) }) +
      window.kpi({ ico: 'checkCircle', label: L({ ar: 'أيام معتمدة', en: 'Approved days' }), value: approvedDays, foot: L({ ar: 'هذا الربع', en: 'this quarter' }) }) +
      window.kpi({ ico: 'calendar', label: L({ ar: 'الرصيد السنوي المتاح', en: 'Annual days available' }), value: DB.employees.reduce(function (a, e) { return a + (e.leave.annual.total - e.leave.annual.used); }, 0), foot: L({ ar: 'لكل الموظفين', en: 'across all employees' }) }) +
      '</div>' +
      '<div class="grid g-side">' +
        '<div class="card"><div class="card-h" style="padding-bottom:0;border-bottom:none"><h3>' + L({ ar: 'الطلبات', en: 'Requests' }) + '</h3></div>' +
          '<div class="tabs" style="margin-bottom:0">' + tabs.map(function (t) {
            return '<button class="tab' + (S.leaveTab === t[0] ? ' active' : '') + '" data-leave-tab="' + t[0] + '">' + L(t[1]) + (t[0] === 'pending' && pend.length ? ' (' + pend.length + ')' : '') + '</button>';
          }).join('') + '</div>' +
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'النوع', en: 'Type' }) + '</th><th>' + L({ ar: 'الفترة', en: 'Period' }) + '</th><th>' + L({ ar: 'أيام', en: 'Days' }) + '</th><th class="hide-sm">' + L({ ar: 'الرصيد', en: 'Balance' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
        '<div class="stack">' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'الأرصدة السنوية', en: 'Annual balances' }) + '</h3></div><div class="card-b">' + balances + '<div class="t-xs t-muted">' + L({ ar: 'الاعتماد يخصم الأيام من الرصيد فورًا.', en: 'Approving deducts the days right away.' }) + '</div></div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'طلب جديد', en: 'Quick request' }) + '</h3></div><div class="card-b">' +
            '<div class="field"><label>' + L({ ar: 'الموظف', en: 'Employee' }) + '</label><select class="input" id="ql-emp">' + empOpts + '</select></div>' +
            '<div class="field"><label>' + L({ ar: 'نوع الإجازة', en: 'Leave type' }) + '</label><select class="input" id="ql-type">' + typeOpts + '</select></div>' +
            '<div class="grid2"><div class="field"><label>' + L({ ar: 'من', en: 'From' }) + '</label><input class="input" type="date" id="ql-from" value="2026-12-27"></div>' +
            '<div class="field"><label>' + L({ ar: 'إلى', en: 'To' }) + '</label><input class="input" type="date" id="ql-to" value="2026-12-29"></div></div>' +
            '<button class="btn btn-primary btn-block" data-act="submit-leave">' + L({ ar: 'إرسال الطلب', en: 'Submit request' }) + '</button>' +
            '<div class="t-xs t-muted" style="margin-top:8px">' + L({ ar: 'الطلب يدخل قائمة المعلّقة، وتقدر تعتمده من الجدول على الشمال.', en: 'The request lands in the pending list, and you can approve it from the table.' }) + '</div>' +
          '</div></div>' +
        '</div>' +
      '</div>';
  };

  /* ---------------- contracts ---------------- */
  Views.contracts = function () {
    var today = window.todayISO();
    var list = DB.contracts.filter(function (c) { return S.typeFilter === 'all' || c.type === S.typeFilter; });
    var perm = DB.contracts.filter(function (c) { return c.type === 'permanent'; }).length;
    var fixed = DB.contracts.filter(function (c) { return c.type === 'fixed' || c.type === 'consultant'; }).length;
    var prob = DB.contracts.filter(function (c) { return c.type === 'probation'; }).length;
    var ending = DB.contracts.filter(function (c) { return c.end && Math.round((new Date(c.end) - new Date(today)) / 86400000) <= 90; }).length;

    var rows = list.map(function (c) {
      var e = DB.byId[c.empId];
      var d = c.end ? Math.round((new Date(c.end) - new Date(today)) / 86400000) : null;
      var status = d == null ? window.badge('ok', L({ ar: 'ساري', en: 'Active' })) : d < 0 ? window.badge('danger', L({ ar: 'منتهي', en: 'Expired' })) : d < 60 ? window.badge('warn', L({ ar: 'ينتهي قريبًا', en: 'Ending soon' })) : window.badge('ok', L({ ar: 'ساري', en: 'Active' }));
      return '<tr class="clickable" data-go="employee:' + e.id + ':contract">' +
        '<td>' + window.empCell(e, e.id) + '</td>' +
        '<td class="mono t-sm">' + c.id + '</td>' +
        '<td>' + window.typeBadge(c.type) + '</td>' +
        '<td class="num">' + window.dateFmt(c.start, { short: true }) + '</td>' +
        '<td class="num">' + (c.end ? window.dateFmt(c.end, { short: true }) : L({ ar: 'غير محدد', en: 'Open' })) + '</td>' +
        '<td class="num t-strong">' + window.num(c.basic + c.allow) + '</td>' +
        '<td>' + status + '</td>' +
        '<td class="ta-end"><button class="btn btn-sm" data-act="open-contract" data-emp="' + e.id + '">' + icon('eye') + L({ ar: 'عرض', en: 'View' }) + '</button></td></tr>';
    }).join('');

    var typeOpts = '<option value="all">' + L({ ar: 'كل الأنواع', en: 'All types' }) + '</option>' + Object.keys(DB.types).map(function (k) {
      return '<option value="' + k + '"' + (S.typeFilter === k ? ' selected' : '') + '>' + L(DB.types[k]) + '</option>';
    }).join('');

    return window.head(L({ ar: 'العقود', en: 'Contracts' }), L({ ar: 'كل عقد بتاريخ بداية ونهاية وفترة تجربة واضحة', en: 'Every contract with clear start, end and probation dates' }),
      '<button class="btn" data-act="export" data-what="contracts">' + icon('download') + L({ ar: 'تصدير', en: 'Export' }) + '</button>') +
      '<div class="kpis">' +
      window.kpi({ ico: 'file', label: L({ ar: 'دائم', en: 'Permanent' }), value: perm }) +
      window.kpi({ ico: 'briefcase', label: L({ ar: 'محدد المدة / استشاري', en: 'Fixed-term / consultant' }), value: fixed }) +
      window.kpi({ ico: 'user', label: L({ ar: 'تحت التجربة', en: 'On probation' }), value: prob, foot: L({ ar: '٣ أشهر من تاريخ التعيين', en: '3 months from hire' }) }) +
      window.kpi({ ico: 'alert', label: L({ ar: 'ينتهي خلال ٩٠ يومًا', en: 'Ending in 90 days' }), value: ending, tint: 'background:#FCF2DF;color:#9A6300' }) +
      '</div>' +
      '<div class="card"><div class="card-h"><h3>' + L({ ar: 'سجل العقود', en: 'Contract register' }) + '</h3>' +
        '<div class="ch-actions"><select class="input" style="width:auto" data-filter="type">' + typeOpts + '</select></div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'رقم العقد', en: 'Contract' }) + '</th><th>' + L({ ar: 'النوع', en: 'Type' }) + '</th><th>' + L({ ar: 'البداية', en: 'Start' }) + '</th><th>' + L({ ar: 'النهاية', en: 'End' }) + '</th><th>' + L({ ar: 'الإجمالي', en: 'Gross' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  };

  /* ---------------- documents ---------------- */
  Views.documents = function () {
    var today = window.todayISO();
    var docs = DB.documents.slice();
    var expiring = docs.filter(function (d) { return d.expires && Math.round((new Date(d.expires) - new Date(today)) / 86400000) < 45; });
    var byKind = {};
    docs.forEach(function (d) { byKind[d.kind] = (byKind[d.kind] || 0) + 1; });

    var rows = docs.slice(0, 40).map(function (d) {
      var e = DB.byId[d.empId];
      return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td>' +
        '<td><div class="row" style="gap:8px">' + icon('doc') + '<span>' + L(d.title) + '</span></div></td>' +
        '<td class="mono t-sm">' + d.no + '</td>' +
        '<td class="num hide-sm">' + window.dateFmt(d.issued, { short: true }) + '</td>' +
        '<td class="num">' + (d.expires ? window.dateFmt(d.expires, { short: true }) : '—') + '</td>' +
        '<td>' + (d.status === 'expiring' ? window.badge('warn', L({ ar: 'ينتهي قريبًا', en: 'Expiring' })) : window.badge('ok', L({ ar: 'ساري', en: 'Valid' }))) + '</td>' +
        '<td class="ta-end"><button class="btn btn-sm" data-act="open-doc" data-id="' + d.id + '">' + icon('eye') + L({ ar: 'عرض', en: 'View' }) + '</button></td></tr>';
    }).join('');

    return window.head(L({ ar: 'المستندات', en: 'Documents' }), L({ ar: 'أوراق الموظفين الرسمية في مكان واحد، مع تنبيه قبل انتهاء صلاحيتها', en: 'Official employee papers in one place, with expiry warnings' }),
      '<button class="btn" data-act="export" data-what="documents">' + icon('download') + L({ ar: 'تصدير', en: 'Export' }) + '</button>' +
      '<button class="btn btn-primary" data-act="upload-doc">' + icon('plus') + L({ ar: 'رفع مستند', en: 'Upload' }) + '</button>') +
      '<div class="kpis">' +
      window.kpi({ ico: 'folder', label: L({ ar: 'إجمالي المستندات', en: 'Total documents' }), value: docs.length }) +
      window.kpi({ ico: 'file', label: L({ ar: 'عقود عمل', en: 'Employment contracts' }), value: byKind.contract || 0 }) +
      window.kpi({ ico: 'shield', label: L({ ar: 'شهادات تأمينات', en: 'Insurance certificates' }), value: byKind.insurance || 0 }) +
      window.kpi({ ico: 'alert', label: L({ ar: 'تنتهي خلال ٤٥ يومًا', en: 'Expiring in 45 days' }), value: expiring.length, tint: 'background:#FCF2DF;color:#9A6300' }) +
      '</div>' +
      '<div class="card"><div class="card-h"><h3>' + L({ ar: 'أرشيف المستندات', en: 'Document archive' }) + '</h3><div class="ch-actions t-xs t-muted">' + L({ ar: 'أحدث ٤٠ مستندًا', en: 'latest 40 documents' }) + '</div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'المستند', en: 'Document' }) + '</th><th>' + L({ ar: 'الرقم', en: 'Number' }) + '</th><th class="hide-sm">' + L({ ar: 'الإصدار', en: 'Issued' }) + '</th><th>' + L({ ar: 'الانتهاء', en: 'Expires' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  };
})();
