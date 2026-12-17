/* ============================================================
   Views A: dashboard, employees list, employee file
   ============================================================ */
(function () {
  'use strict';
  var DB = window.DB, S = window.state, L = window.L, icon = window.icon;
  var Views = window.Views = window.Views || {};

  /* ---------------- small helpers ---------------- */
  function badge(kind, text) { return '<span class="badge ' + kind + '">' + text + '</span>'; }
  window.badge = badge;

  function typeBadge(t) {
    var map = { permanent: 'ok', fixed: 'info', probation: 'warn', part: 'neutral', consultant: 'gold' };
    return badge(map[t] || 'neutral', L(DB.types[t]));
  }
  window.typeBadge = typeBadge;

  function kpi(o) {
    return '<div class="kpi"><div class="kpi-top"><div class="kpi-ico" style="' + (o.tint || '') + '">' + icon(o.ico) + '</div>' +
      '<div class="kpi-label">' + o.label + '</div></div>' +
      '<div class="kpi-val">' + o.value + (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div>' +
      (o.foot ? '<div class="kpi-foot">' + o.foot + '</div>' : '') + '</div>';
  }
  window.kpi = kpi;

  function head(title, sub, actions) {
    return '<div class="page-head"><div><h2>' + title + '</h2>' + (sub ? '<div class="ph-sub">' + sub + '</div>' : '') + '</div>' +
      (actions ? '<div class="ph-actions">' + actions + '</div>' : '') + '</div>';
  }
  window.head = head;

  function empCell(e, sub) {
    return '<div class="cell-user"><div class="avatar sm">' + window.initials(e) + '</div><div><div class="cu-name">' + L(e.name) + '</div><div class="cu-sub">' + (sub || e.id) + '</div></div></div>';
  }
  window.empCell = empCell;

  function attStats(key) {
    var day = DB.attendance[key] || {};
    var s = { present: 0, late: 0, absent: 0, leave: 0, remote: 0, pending: 0 };
    Object.keys(day).forEach(function (id) {
      var st = day[id].status;
      if (s[st] != null) s[st]++;
    });
    return s;
  }
  window.attStats = attStats;

  /* ---------------- charts ---------------- */
  function attChart(keys) {
    var W = 660, H = 210, padL = 30, padB = 34, padT = 12, padR = 6;
    var max = 0;
    keys.forEach(function (k) { var s = attStats(k); max = Math.max(max, s.present + s.late + s.absent + s.leave + s.pending + s.remote); });
    max = Math.max(4, Math.ceil(max / 4) * 4);
    var iw = W - padL - padR, ih = H - padT - padB;
    var bw = iw / keys.length;
    var g = '';
    for (var i = 0; i <= 4; i++) {
      var y = padT + ih - (ih * i / 4);
      g += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y + '" y2="' + y + '" stroke="#EDF0F4" stroke-width="1"/>' +
        '<text x="' + (W - padR + 4) + '" y="' + (y + 3.5) + '" text-anchor="start">' + Math.round(max * i / 4) + '</text>';
    }
    var bars = keys.map(function (k, idx) {
      var s = attStats(k);
      var x = padL + idx * bw + bw * 0.22;
      var w = bw * 0.56;
      var hP = (s.present / max) * ih, hL = (s.late / max) * ih, hA = (s.absent / max) * ih, hV = (s.leave / max) * ih, hN = (s.pending + s.remote) / max * ih;
      var y = padT + ih;
      var out = '';
      y -= hP; out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(0, hP) + '" rx="3" fill="#0F6B5C"/>';
      y -= hL; out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(0, hL) + '" rx="2" fill="#D9A03A"/>';
      y -= hV; out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(0, hV) + '" rx="2" fill="#B9C6D6"/>';
      y -= hA; out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(0, hA) + '" rx="2" fill="#CE6A5F"/>';
      y -= hN; out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(0, hN) + '" rx="2" fill="#DDE3EA"/>';
      var d = new Date(k.split('-').map(Number)[0], k.split('-').map(Number)[1] - 1, k.split('-').map(Number)[2]);
      out += '<text x="' + (x + w / 2) + '" y="' + (H - 12) + '" text-anchor="middle">' + (S.lang === 'ar' ? window.dayName(k).replace('ال', '') : window.dayName(k).slice(0, 3)) + '</text>';
      return out;
    }).join('');
    return '<div dir="ltr"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:210px">' + g + bars + '</svg></div>';
  }

  /* ---------------- dashboard ---------------- */
  Views.dashboard = function () {
    var today = window.todayISO();
    var st = attStats(today);
    var pend = DB.leaves.filter(function (l) { return l.status === 'pending'; });
    var curMonth = DB.monthKey(new Date());
    var run = window.payrollFor(curMonth);
    var est = run || window.computePayroll(curMonth);
    var onLeaveToday = st.leave;
    var total = DB.employees.length;
    var probation = DB.employees.filter(function (e) { return e.type === 'probation'; }).length;

    var kpis =
      kpi({ ico: 'users', label: L({ ar: 'إجمالي الموظفين', en: 'Total employees' }), value: total, foot: L({ ar: probation + ' تحت التجربة · ' + DB.employees.filter(function (e) { return e.type !== 'permanent'; }).length + ' بعقود محددة', en: probation + ' on probation · ' + DB.employees.filter(function (e) { return e.type !== 'permanent'; }).length + ' non-permanent' }) }) +
      kpi({ ico: 'logIn', label: L({ ar: 'حاضر اليوم', en: 'Checked in today' }), value: st.present + st.late, foot: '<span class="up">' + st.late + '</span> ' + L({ ar: 'متأخر · ' + st.pending + ' لم يسجّل بعد', en: 'late · ' + st.pending + ' not yet' }) }) +
      kpi({ ico: 'calendar', label: L({ ar: 'في إجازة اليوم', en: 'On leave today' }), value: onLeaveToday, foot: L({ ar: 'من إجمالي ' + total + ' موظف', en: 'out of ' + total }) }) +
      kpi({ ico: 'file', label: L({ ar: 'طلبات إجازة معلّقة', en: 'Pending leave requests' }), value: pend.length, foot: L({ ar: 'تحتاج قرار من الموارد البشرية', en: 'need an HR decision' }) }) +
      kpi({ ico: 'wallet', label: L({ ar: 'صافي مرتبات ' + window.monthLabel(curMonth), en: 'Net payroll ' + window.monthLabel(curMonth) }), value: window.num(Math.round(est.totals.net)), unit: L({ ar: 'ج.م', en: 'EGP' }), foot: run ? badge('ok', L({ ar: 'تم التشغيل', en: 'Run completed' })) : L({ ar: 'تقديري — لم يُشغَّل بعد', en: 'estimate — not run yet' }), tint: 'background:#FBF3E4;color:#9A6B1E' });

    var workKeys = Object.keys(DB.attendance).sort().slice(-7);

    var pendRows = pend.length ? pend.map(function (l) {
      var e = DB.byId[l.empId];
      return '<div class="list-row">' + '<div class="avatar sm">' + window.initials(e) + '</div>' +
        '<div style="flex:1;min-width:0"><div class="t-strong t-sm">' + L(e.name) + '</div>' +
        '<div class="t-xs t-muted">' + L(DB.leaveTypes[l.type]) + ' · ' + window.dateFmt(l.from, { short: true }) + ' → ' + window.dateFmt(l.to, { short: true }) + ' · ' + l.days + ' ' + L({ ar: 'يوم', en: 'days' }) + '</div></div>' +
        '<div class="row" style="gap:6px"><button class="btn btn-sm btn-primary" data-act="approve-leave" data-id="' + l.id + '">' + icon('check') + L({ ar: 'موافقة', en: 'Approve' }) + '</button>' +
        '<button class="btn btn-sm btn-danger" data-act="reject-leave" data-id="' + l.id + '">' + L({ ar: 'رفض', en: 'Reject' }) + '</button></div></div>';
    }).join('') : '<div class="empty">' + icon('checkCircle') + '<div>' + L({ ar: 'لا توجد طلبات معلّقة', en: 'No pending requests' }) + '</div></div>';

    var soon = DB.contracts.filter(function (c) {
      if (!c.end) return false;
      var d = Math.round((new Date(c.end) - new Date(today)) / 86400000);
      return d >= -30 && d <= 90;
    }).sort(function (a, b) { return a.end < b.end ? -1 : 1; });

    var soonRows = soon.length ? soon.slice(0, 4).map(function (c) {
      var e = DB.byId[c.empId];
      var d = Math.round((new Date(c.end) - new Date(today)) / 86400000);
      return '<div class="list-row"><div class="avatar sm">' + window.initials(e) + '</div>' +
        '<div style="flex:1;min-width:0"><div class="t-strong t-sm">' + L(e.name) + '</div><div class="t-xs t-muted">' + L(DB.types[c.type]) + ' · ' + L({ ar: 'ينتهي', en: 'ends' }) + ' ' + window.dateFmt(c.end) + '</div></div>' +
        (d < 0 ? badge('danger', L({ ar: 'منتهي', en: 'expired' })) : badge(d < 30 ? 'danger' : 'warn', d + ' ' + L({ ar: 'يوم', en: 'days' }))) + '</div>';
    }).join('') : '<div class="empty">' + L({ ar: 'لا توجد عقود تنتهي قريبًا', en: 'No contracts expiring soon' }) + '</div>';

    var deptCounts = Object.keys(DB.depts).map(function (k) {
      return { k: k, n: DB.employees.filter(function (e) { return e.dept === k; }).length };
    }).sort(function (a, b) { return b.n - a.n; });
    var maxDept = Math.max.apply(null, deptCounts.map(function (d) { return d.n; }));

    var deptHtml = deptCounts.map(function (d) {
      return '<div style="margin-bottom:11px"><div class="row between" style="margin-bottom:5px"><span class="t-sm">' + L(DB.depts[d.k]) + '</span><span class="t-sm t-muted num">' + d.n + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.round(d.n / maxDept * 100) + '%"></i></div></div>';
    }).join('');

    var actHtml = DB.activity.map(function (a) {
      return '<div class="list-row" style="align-items:flex-start"><div class="kpi-ico" style="width:26px;height:26px;border-radius:8px;flex:0 0 auto">' + icon(a.tag === 'pay' ? 'wallet' : a.tag === 'leave' ? 'calendar' : a.tag === 'doc' ? 'folder' : a.tag === 'att' ? 'clock' : 'users') + '</div>' +
        '<div style="flex:1"><div class="t-sm"><b>' + L(a.who) + '</b> ' + L(a.what) + '</div><div class="t-xs t-muted">' + a.at.replace('-', '/').replace('-', '/') + '</div></div></div>';
    }).join('');

    var curRun = run ? '<div class="hr-note" style="display:flex;align-items:center;gap:10px;background:#E8F5EE;border-color:#CDEBDD;color:#146B46">' + icon('checkCircle') +
      '<div style="flex:1">' + L({ ar: 'مرتب ' + window.monthLabel(curMonth) + ' تم تشغيله', en: window.monthLabel(curMonth) + ' payroll has been run' }) + '</div>' +
      '<button class="btn btn-sm" data-nav="reports">' + L({ ar: 'التقرير', en: 'Report' }) + '</button></div>'
      : '<div class="hr-note" style="display:flex;align-items:center;gap:10px">' + icon('info') +
      '<div style="flex:1">' + L({ ar: 'مرتب ' + window.monthLabel(curMonth) + ' جاهز للتشغيل — ' + total + ' موظف بإجمالي تقديري ' + window.egp(est.totals.net), en: window.monthLabel(curMonth) + ' payroll is ready — ' + total + ' employees, about ' + window.egp(est.totals.net) + ' net' }) + '</div>' +
      '<button class="btn btn-sm btn-primary" data-nav="payroll">' + L({ ar: 'فتح المرتبات', en: 'Open payroll' }) + '</button></div>';

    return head(L({ ar: 'لوحة التحكم', en: 'Dashboard' }), L({ ar: 'كل ما يهم الموارد البشرية اليوم في شاشة واحدة', en: 'Everything HR needs today, on one screen' }),
      '<button class="btn" data-act="add-employee">' + icon('plus') + L({ ar: 'موظف جديد', en: 'New employee' }) + '</button>' +
      '<button class="btn btn-primary" data-nav="payroll">' + icon('wallet') + L({ ar: 'تشغيل المرتبات', en: 'Run payroll' }) + '</button>') +
      '<div class="kpis">' + kpis + '</div>' +
      curRun +
      '<div class="grid g-side" style="margin-top:16px">' +
        '<div class="stack">' +
          '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'الحضور في آخر ٧ أيام عمل', en: 'Attendance — last 7 working days' }) + '</h3><div class="ch-sub">' + L({ ar: 'عدد الموظفين حسب حالة الحضور', en: 'Headcount by attendance status' }) + '</div></div>' +
            '<div class="ch-actions"><div class="legend"><span><i style="background:#0F6B5C"></i>' + L({ ar: 'حاضر', en: 'Present' }) + '</span><span><i style="background:#D9A03A"></i>' + L({ ar: 'متأخر', en: 'Late' }) + '</span><span><i style="background:#B9C6D6"></i>' + L({ ar: 'إجازة', en: 'Leave' }) + '</span><span><i style="background:#CE6A5F"></i>' + L({ ar: 'غياب', en: 'Absent' }) + '</span><span><i style="background:#DDE3EA"></i>' + L({ ar: 'لم يسجّل', en: 'Not in' }) + '</span></div></div></div>' +
            '<div class="card-b">' + attChart(workKeys) + '</div></div>' +
          '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'طلبات إجازة في انتظار قرارك', en: 'Leave requests waiting for you' }) + '</h3><div class="ch-sub">' + L({ ar: 'الموافقة تخصم من رصيد الموظف فورًا', en: 'Approving deducts from the balance immediately' }) + '</div></div>' +
            '<div class="ch-actions"><button class="btn btn-sm btn-ghost" data-nav="leave">' + L({ ar: 'كل الطلبات', en: 'All requests' }) + '</button></div></div>' +
            '<div class="card-b" style="padding-top:4px;padding-bottom:6px">' + pendRows + '</div></div>' +
        '</div>' +
        '<div class="stack">' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'توزيع الموظفين', en: 'Headcount by department' }) + '</h3></div><div class="card-b">' + deptHtml + '</div></div>' +
          '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'عقود تحتاج متابعة', en: 'Contracts to watch' }) + '</h3><div class="ch-sub">' + L({ ar: 'تنتهي خلال ٩٠ يومًا', en: 'ending within 90 days' }) + '</div></div>' +
            '<div class="ch-actions"><button class="btn btn-sm btn-ghost" data-nav="contracts">' + L({ ar: 'الكل', en: 'All' }) + '</button></div></div>' +
            '<div class="card-b" style="padding-top:4px;padding-bottom:6px">' + soonRows + '</div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'آخر النشاطات', en: 'Recent activity' }) + '</h3></div><div class="card-b" style="padding-top:4px;padding-bottom:6px">' + actHtml + '</div></div>' +
        '</div>' +
      '</div>';
  };

  /* ---------------- employees ---------------- */
  Views.employees = function () {
    var q = (S.empQuery || '').trim().toLowerCase();
    var list = DB.employees.filter(function (e) {
      if (S.deptFilter !== 'all' && e.dept !== S.deptFilter) return false;
      if (S.typeFilter !== 'all' && e.type !== S.typeFilter) return false;
      if (!q) return true;
      return (L(e.name) + ' ' + e.name.en + ' ' + L(e.title) + ' ' + e.id + ' ' + L(DB.depts[e.dept])).toLowerCase().indexOf(q) >= 0;
    });

    var rows = list.map(function (e) {
      return '<tr class="clickable" data-go="employee:' + e.id + '">' +
        '<td>' + empCell(e, e.id) + '</td>' +
        '<td class="hide-sm">' + L(DB.depts[e.dept]) + '</td>' +
        '<td>' + L(e.title) + '</td>' +
        '<td>' + typeBadge(e.type) + '</td>' +
        '<td class="hide-sm num">' + window.dateFmt(e.hire) + '</td>' +
        '<td class="num t-strong">' + window.num(e.basic) + '</td>' +
        '<td class="num hide-sm">' + window.num(e.basic + e.allow) + '</td>' +
        '<td class="ta-end">' + icon('chev', 'chev') + '</td>' +
        '</tr>';
    }).join('');

    var deptOpts = '<option value="all">' + L({ ar: 'كل الإدارات', en: 'All departments' }) + '</option>' + Object.keys(DB.depts).map(function (k) {
      return '<option value="' + k + '"' + (S.deptFilter === k ? ' selected' : '') + '>' + L(DB.depts[k]) + '</option>';
    }).join('');
    var typeOpts = '<option value="all">' + L({ ar: 'كل أنواع العقود', en: 'All contract types' }) + '</option>' + Object.keys(DB.types).map(function (k) {
      return '<option value="' + k + '"' + (S.typeFilter === k ? ' selected' : '') + '>' + L(DB.types[k]) + '</option>';
    }).join('');

    var sumBasic = list.reduce(function (a, e) { return a + e.basic; }, 0);
    var sumTotal = list.reduce(function (a, e) { return a + e.basic + e.allow; }, 0);

    return head(L({ ar: 'الموظفون', en: 'Employees' }), L({ ar: 'ملف كل موظف: العقد والمستندات والإجازات والمرتب', en: 'Every employee file: contract, documents, leave and pay' }),
      '<button class="btn" data-act="export" data-what="employees">' + icon('download') + L({ ar: 'تصدير', en: 'Export' }) + '</button>' +
      '<button class="btn btn-primary" data-act="add-employee">' + icon('plus') + L({ ar: 'موظف جديد', en: 'New employee' }) + '</button>') +
      '<div class="card"><div class="card-h" style="gap:10px;flex-wrap:wrap">' +
        '<label class="search" style="flex:1;min-width:180px;max-width:320px">' + icon('search') + '<input type="search" id="emp-search" placeholder="' + L({ ar: 'بالاسم أو الكود أو الوظيفة…', en: 'Name, code or job title…' }) + '" value="' + (S.empQuery || '').replace(/"/g, '&quot;') + '"></label>' +
        '<select class="input" style="width:auto;min-width:150px" data-filter="dept">' + deptOpts + '</select>' +
        '<select class="input" style="width:auto;min-width:160px" data-filter="type">' + typeOpts + '</select>' +
        '<div class="ch-actions t-sm t-muted num">' + list.length + ' ' + L({ ar: 'موظف', en: 'employees' }) + '</div>' +
      '</div>' +
      '<div class="tbl-wrap only-desk"><table class="tbl"><thead><tr>' +
        '<th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th>' +
        '<th class="hide-sm">' + L({ ar: 'الإدارة', en: 'Department' }) + '</th>' +
        '<th>' + L({ ar: 'المسمى الوظيفي', en: 'Job title' }) + '</th>' +
        '<th>' + L({ ar: 'العقد', en: 'Contract' }) + '</th>' +
        '<th class="hide-sm">' + L({ ar: 'التعيين', en: 'Hired' }) + '</th>' +
        '<th>' + L({ ar: 'الأساسي', en: 'Basic' }) + '</th>' +
        '<th class="hide-sm">' + L({ ar: 'الإجمالي', en: 'Gross' }) + '</th>' +
        '<th></th></tr></thead><tbody>' + (rows || '<tr><td colspan="8"><div class="empty">' + icon('search') + '<div>' + L({ ar: 'لا يوجد موظف مطابق', en: 'No matching employee' }) + '</div></div></td></tr>') + '</tbody>' +
        '<tfoot><tr><td colspan="5" class="t-sm t-muted">' + L({ ar: 'الإجمالي للقائمة المعروضة', en: 'Totals for the current list' }) + '</td>' +
        '<td class="num t-strong">' + window.num(sumBasic) + '</td><td class="num t-strong hide-sm">' + window.num(sumTotal) + '</td><td></td></tr></tfoot></table></div>' +
        '<div class="emp-cards">' + (list.map(function (e) {
          return '<button class="emp-card" data-go="employee:' + e.id + '"><div class="avatar sm">' + window.initials(e) + '</div>' +
            '<div style="flex:1;min-width:0;text-align:start"><div class="ec-name">' + L(e.name) + '</div>' +
            '<div class="ec-sub">' + L(e.title) + ' · ' + L(DB.depts[e.dept]) + '</div>' +
            '<div class="ec-meta">' + typeBadge(e.type) + '<span class="num t-sm t-muted">' + window.num(e.basic) + ' ' + L({ ar: 'ج.م', en: 'EGP' }) + '</span></div></div>' +
            icon('chev', 'chev') + '</button>';
        }).join('') || '<div class="empty">' + L({ ar: 'لا يوجد موظف مطابق', en: 'No matching employee' }) + '</div>') + '</div>' +
        '</div>';
  };

  function lastIn(e) {
    var keys = Object.keys(DB.attendance).sort().reverse();
    for (var i = 0; i < keys.length; i++) {
      var rec = DB.attendance[keys[i]][e.id];
      if (rec && rec.in) return window.timeFmt(rec.in) + ' · ' + window.dateFmt(keys[i], { short: true });
    }
    return '—';
  }

  /* ---------------- employee file ---------------- */
  Views.employee = function () {
    var e = DB.byId[S.empId];
    if (!e) return Views.employees();
    var c = DB.contracts.filter(function (x) { return x.empId === e.id; })[0] || {};
    var docs = DB.documents.filter(function (d) { return d.empId === e.id; });
    var leaves = DB.leaves.filter(function (l) { return l.empId === e.id; });
    var curMonth = DB.monthKey(new Date());
    var pay = window.calcPay(e, DB.settings);
    var tab = S.empTab || 'personal';

    var tabs = [['personal', { ar: 'البيانات الشخصية', en: 'Profile' }], ['contract', { ar: 'العقد', en: 'Contract' }], ['documents', { ar: 'المستندات', en: 'Documents' }], ['leave', { ar: 'الإجازات', en: 'Leave' }], ['attendance', { ar: 'الحضور', en: 'Attendance' }], ['payroll', { ar: 'المرتبات', en: 'Payroll' }]];

    var body = '';
    if (tab === 'personal') {
      body = '<div class="grid g-2"><div>' +
        '<h4 class="t-sm t-muted" style="margin-bottom:10px;font-weight:600">' + L({ ar: 'بيانات أساسية', en: 'Basic details' }) + '</h4>' +
        '<dl class="def">' +
        '<dt>' + L({ ar: 'كود الموظف', en: 'Employee code' }) + '</dt><dd class="mono">' + e.id + '</dd>' +
        '<dt>' + L({ ar: 'الرقم القومي', en: 'National ID' }) + '</dt><dd class="mono">' + e.nationalId + '</dd>' +
        '<dt>' + L({ ar: 'تاريخ الميلاد', en: 'Date of birth' }) + '</dt><dd>' + window.dateFmt(e.birth) + '</dd>' +
        '<dt>' + L({ ar: 'الحالة الاجتماعية', en: 'Marital status' }) + '</dt><dd>' + L(e.marital === 'married' ? { ar: 'متزوج/ة', en: 'Married' } : { ar: 'أعزب/عزباء', en: 'Single' }) + '</dd>' +
        '<dt>' + L({ ar: 'العنوان', en: 'Address' }) + '</dt><dd>' + e.address + '</dd>' +
        '<dt>' + L({ ar: 'تاريخ التعيين', en: 'Hire date' }) + '</dt><dd>' + window.dateFmt(e.hire) + '</dd>' +
        '<dt>' + L({ ar: 'الإدارة', en: 'Department' }) + '</dt><dd>' + L(DB.depts[e.dept]) + '</dd>' +
        '<dt>' + L({ ar: 'المسمى الوظيفي', en: 'Job title' }) + '</dt><dd>' + L(e.title) + '</dd>' +
        '</dl></div><div>' +
        '<h4 class="t-sm t-muted" style="margin-bottom:10px;font-weight:600">' + L({ ar: 'التواصل والبنك', en: 'Contact & bank' }) + '</h4>' +
        '<dl class="def">' +
        '<dt>' + L({ ar: 'الموبايل', en: 'Mobile' }) + '</dt><dd class="mono">' + e.phone + '</dd>' +
        '<dt>' + L({ ar: 'البريد الإلكتروني', en: 'Email' }) + '</dt><dd>' + e.email + '</dd>' +
        '<dt>' + L({ ar: 'جهة الاتصال للطوارئ', en: 'Emergency contact' }) + '</dt><dd>' + L(e.emergency) + '</dd>' +
        '<dt>' + L({ ar: 'البنك', en: 'Bank' }) + '</dt><dd>' + e.bank + '</dd>' +
        '<dt>IBAN</dt><dd class="mono t-sm">' + e.iban + '</dd>' +
        '<dt>' + L({ ar: 'التأمينات', en: 'Social insurance' }) + '</dt><dd>' + (e.insured ? badge('ok', L({ ar: 'مُسجّل', en: 'Registered' })) : badge('neutral', L({ ar: 'غير مُسجّل', en: 'Not registered' }))) + '</dd>' +
        '</dl>' +
        '<div class="hr-note" style="margin-top:14px">' + L({ ar: 'الراتب الأساسي والبدلات تُستخدم في حساب المرتب والضريبة والتأمينات تلقائيًا.', en: 'Basic salary and allowances feed the payroll, tax and insurance calculations automatically.' }) + '</div>' +
        '</div></div>' +
        '<div class="grid g-3" style="margin-top:16px">' +
        '<div class="card" style="box-shadow:none"><div class="card-b"><div class="t-xs t-muted">' + L({ ar: 'رصيد الإجازة السنوية', en: 'Annual leave left' }) + '</div><div class="kpi-val" style="font-size:20px">' + (e.leave.annual.total - e.leave.annual.used) + ' <small>' + L({ ar: 'من ' + e.leave.annual.total + ' يوم', en: 'of ' + e.leave.annual.total + ' days' }) + '</small></div></div></div>' +
        '<div class="card" style="box-shadow:none"><div class="card-b"><div class="t-xs t-muted">' + L({ ar: 'آخر حضور', en: 'Last check-in' }) + '</div><div class="kpi-val" style="font-size:20px">' + lastIn(e) + '</div></div></div>' +
        '<div class="card" style="box-shadow:none"><div class="card-b"><div class="t-xs t-muted">' + L({ ar: 'صافي المرتب الحالي', en: 'Current net pay' }) + '</div><div class="kpi-val" style="font-size:20px">' + window.num(pay.net) + ' <small>' + L({ ar: 'ج.م', en: 'EGP' }) + '</small></div></div></div>' +
        '</div>';
    } else if (tab === 'contract') {
      var st = c.end ? (new Date(c.end) < new Date() ? 'ended' : (Math.round((new Date(c.end) - new Date()) / 86400000) < 60 ? 'soon' : 'active')) : 'active';
      body = '<div class="grid g-2"><div class="card" style="box-shadow:none"><div class="card-b">' +
        '<div class="row between" style="margin-bottom:12px"><div><div class="t-xs t-muted">' + L({ ar: 'رقم العقد', en: 'Contract no.' }) + '</div><div class="mono t-strong">' + c.id + '</div></div>' + window.typeBadge(c.type) + '</div>' +
        '<dl class="def">' +
        '<dt>' + L({ ar: 'بداية العقد', en: 'Start' }) + '</dt><dd>' + window.dateFmt(c.start) + '</dd>' +
        '<dt>' + L({ ar: 'نهاية العقد', en: 'End' }) + '</dt><dd>' + (c.end ? window.dateFmt(c.end) : L({ ar: 'غير محدد (دائم)', en: 'Open-ended' })) + '</dd>' +
        '<dt>' + L({ ar: 'فترة التجربة', en: 'Probation' }) + '</dt><dd>' + (c.probationEnd ? L({ ar: 'تنتهي', en: 'ends' }) + ' ' + window.dateFmt(c.probationEnd) : L({ ar: 'منتهية', en: 'Completed' })) + '</dd>' +
        '<dt>' + L({ ar: 'ساعات العمل الأسبوعية', en: 'Weekly hours' }) + '</dt><dd class="num">' + c.hours + '</dd>' +
        '<dt>' + L({ ar: 'الإخطار قبل الإنهاء', en: 'Notice period' }) + '</dt><dd class="num">' + c.notice + ' ' + L({ ar: 'يوم', en: 'days' }) + '</dd>' +
        '<dt>' + L({ ar: 'الراتب الأساسي', en: 'Basic salary' }) + '</dt><dd class="num">' + window.egp(c.basic) + '</dd>' +
        '<dt>' + L({ ar: 'البدلات', en: 'Allowances' }) + '</dt><dd class="num">' + window.egp(c.allow) + '</dd>' +
        '<dt>' + L({ ar: 'الإجازة السنوية', en: 'Annual leave' }) + '</dt><dd class="num">' + c.annualDays + ' ' + L({ ar: 'يوم', en: 'days' }) + '</dd>' +
        '</dl></div></div>' +
        '<div class="card" style="box-shadow:none"><div class="card-b">' +
        '<h4 class="t-sm" style="margin-bottom:8px">' + L({ ar: 'حالة العقد', en: 'Contract status' }) + '</h4>' +
        (st === 'ended' ? badge('danger', L({ ar: 'منتهي', en: 'Expired' })) : st === 'soon' ? badge('warn', L({ ar: 'ينتهي قريبًا', en: 'Ending soon' })) : badge('ok', L({ ar: 'ساري', en: 'Active' }))) +
        '<p class="t-sm t-muted" style="margin-top:10px">' + L({ ar: 'العقد موقّع ومحفوظ في مستندات الموظف. يمكنك فتح النص الكامل للعرض أو الطباعة.', en: 'The signed contract is stored with the employee documents. Open the full text to review or print it.' }) + '</p>' +
        '<button class="btn btn-primary btn-block" style="margin-top:8px" data-act="open-contract" data-emp="' + e.id + '">' + icon('file') + L({ ar: 'عرض نص العقد', en: 'Open contract text' }) + '</button>' +
        '<button class="btn btn-block" style="margin-top:8px" data-act="print-contract" data-emp="' + e.id + '">' + icon('printer') + L({ ar: 'طباعة', en: 'Print' }) + '</button>' +
        '</div></div></div>';
    } else if (tab === 'documents') {
      body = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'المستند', en: 'Document' }) + '</th><th>' + L({ ar: 'الرقم', en: 'Number' }) + '</th><th>' + L({ ar: 'تاريخ الإصدار', en: 'Issued' }) + '</th><th>' + L({ ar: 'ينتهي', en: 'Expires' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th><th></th></tr></thead><tbody>' +
        docs.map(function (d) {
          return '<tr><td><div class="cell-user"><div class="kpi-ico" style="width:28px;height:28px">' + icon('doc') + '</div><div><div class="cu-name">' + L(d.title) + '</div><div class="cu-sub">' + d.size + '</div></div></div></td>' +
            '<td class="mono t-sm">' + d.no + '</td><td class="num">' + window.dateFmt(d.issued, { short: true }) + '</td><td class="num">' + (d.expires ? window.dateFmt(d.expires, { short: true }) : '—') + '</td>' +
            '<td>' + (d.status === 'expiring' ? badge('warn', L({ ar: 'ينتهي قريبًا', en: 'Expiring' })) : badge('ok', L({ ar: 'ساري', en: 'Valid' }))) + '</td>' +
            '<td class="ta-end"><button class="btn btn-sm" data-act="open-doc" data-id="' + d.id + '">' + icon('eye') + L({ ar: 'عرض', en: 'View' }) + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
    } else if (tab === 'leave') {
      var bal = ['annual', 'sick', 'casual'].map(function (k) {
        var b = e.leave[k];
        var left = b.total - b.used;
        var pct = Math.round(b.used / b.total * 100);
        return '<div style="margin-bottom:14px"><div class="row between" style="margin-bottom:5px"><span class="t-sm">' + L(DB.leaveTypes[k]) + '</span><span class="t-sm t-muted num">' + left + ' / ' + b.total + ' ' + L({ ar: 'يوم متبقٍ', en: 'days left' }) + '</span></div>' +
          '<div class="bar ' + (pct > 80 ? 'danger' : pct > 55 ? 'warn' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
      }).join('');
      var hist = leaves.length ? leaves.map(function (l) {
        return '<tr><td>' + L(DB.leaveTypes[l.type]) + '</td><td class="num">' + window.dateFmt(l.from, { short: true }) + ' → ' + window.dateFmt(l.to, { short: true }) + '</td><td class="num">' + l.days + '</td>' +
          '<td>' + (l.status === 'approved' ? badge('ok', L({ ar: 'معتمدة', en: 'Approved' })) : l.status === 'pending' ? badge('warn', L({ ar: 'معلّقة', en: 'Pending' })) : badge('danger', L({ ar: 'مرفوضة', en: 'Rejected' }))) + '</td>' +
          '<td class="t-sm t-muted">' + L(l.note) + '</td></tr>';
      }).join('') : '<tr><td colspan="5" class="empty">' + L({ ar: 'لا توجد إجازات مسجّلة', en: 'No leave on record' }) + '</td></tr>';
      body = '<div class="grid g-2"><div class="card" style="box-shadow:none"><div class="card-h"><h3>' + L({ ar: 'أرصدة الإجازات', en: 'Leave balances' }) + '</h3></div><div class="card-b">' + bal + '</div></div>' +
        '<div class="card" style="box-shadow:none"><div class="card-h"><h3>' + L({ ar: 'سجل الطلبات', en: 'Request history' }) + '</h3></div><div class="card-b t-sm t-muted">' + L({ ar: 'الرصيد يقل تلقائيًا عند اعتماد الطلب من شاشة الإجازات.', en: 'Balances drop automatically when a request is approved on the Leave screen.' }) + '</div></div></div>' +
        '<div class="card" style="box-shadow:none;margin-top:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'النوع', en: 'Type' }) + '</th><th>' + L({ ar: 'الفترة', en: 'Period' }) + '</th><th>' + L({ ar: 'الأيام', en: 'Days' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th><th>' + L({ ar: 'ملاحظة', en: 'Note' }) + '</th></tr></thead><tbody>' + hist + '</tbody></table></div></div>';
    } else if (tab === 'attendance') {
      var keys = Object.keys(DB.attendance).sort().slice(-14).reverse();
      var rows = keys.map(function (k) {
        var rec = DB.attendance[k][e.id] || { status: 'absent' };
        var stMap = { present: ['ok', { ar: 'حاضر', en: 'Present' }], late: ['warn', { ar: 'متأخر', en: 'Late' }], absent: ['danger', { ar: 'غائب', en: 'Absent' }], leave: ['info', { ar: 'إجازة', en: 'Leave' }], remote: ['neutral', { ar: 'عن بُعد', en: 'Remote' }], pending: ['neutral', { ar: 'لم يسجّل', en: 'Not yet' }] };
        var st = stMap[rec.status] || stMap.absent;
        return '<tr><td>' + window.dateFmt(k, { short: true }) + '<span class="t-xs t-muted"> · ' + window.dayName(k) + '</span></td><td class="num">' + (rec.in ? window.timeFmt(rec.in) : '—') + '</td><td class="num">' + (rec.out ? window.timeFmt(rec.out) : '—') + '</td><td>' + badge(st[0], L(st[1])) + '</td></tr>';
      }).join('');
      body = '<div class="card" style="box-shadow:none"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'التاريخ', en: 'Date' }) + '</th><th>' + L({ ar: 'الحضور', en: 'Check-in' }) + '</th><th>' + L({ ar: 'الانصراف', en: 'Check-out' }) + '</th><th>' + L({ ar: 'الحالة', en: 'Status' }) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    } else {
      var prev = DB.monthKey(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1));
      body = '<div class="grid g-2"><div class="card" style="box-shadow:none"><div class="card-h"><div><h3>' + L({ ar: 'حساب مرتب ' + window.monthLabel(curMonth), en: 'Pay for ' + window.monthLabel(curMonth) }) + '</h3><div class="ch-sub">' + L({ ar: 'محسوب على إعدادات الضرائب والتأمينات الحالية', en: 'Computed with the current tax and insurance settings' }) + '</div></div></div>' +
        '<div class="ps-rows" style="grid-template-columns:1fr">' +
        [['الأساسي', pay.basic], ['البدلات', pay.allow], ['ساعات إضافية', pay.ot], ['الإجمالي', pay.gross], ['تأمينات (حصة العامل)', -pay.ee], ['ضريبة المرتبات', -pay.tax], ['أقساط وسلف', -pay.ded], ['الصافي', pay.net]].map(function (r, i) {
          var isTotal = i === 3 || i === 7;
          return '<div class="ps-row" style="' + (isTotal ? 'background:#FAFBFC;font-weight:600' : '') + '"><span class="k">' + L({ ar: r[0], en: ['Basic', 'Allowances', 'Overtime', 'Gross', 'Employee insurance', 'Income tax', 'Loans & advances', 'Net'][i] }) + '</span><span class="v num">' + (r[1] < 0 ? '−' : '') + window.num(Math.abs(r[1])) + '</span></div>';
        }).join('') + '</div>' +
        '<div class="card-b" style="border-top:1px solid var(--line-2)"><button class="btn btn-primary btn-block" data-act="payslip" data-emp="' + e.id + '">' + icon('doc') + L({ ar: 'عرض كشف المرتب', en: 'Open payslip' }) + '</button></div></div>' +
        '<div class="card" style="box-shadow:none"><div class="card-b"><h4 class="t-sm" style="margin-bottom:8px">' + L({ ar: 'تكلفة الشركة', en: 'Employer cost' }) + '</h4>' +
        '<div class="kpi-val" style="font-size:22px">' + window.egp(pay.cost) + '</div>' +
        '<p class="t-sm t-muted" style="margin-top:6px">' + L({ ar: 'الإجمالي + حصة الشركة في التأمينات (' + window.egp(pay.er) + ')', en: 'Gross + employer insurance share (' + window.egp(pay.er) + ')' }) + '</p>' +
        '<div class="divider"></div><h4 class="t-sm" style="margin-bottom:8px">' + L({ ar: 'مرتب ' + window.monthLabel(prev), en: 'Pay for ' + window.monthLabel(prev) }) + '</h4>' +
        '<p class="t-sm t-muted">' + L({ ar: 'مدفوع — كشف المرتب محفوظ في المستندات.', en: 'Paid — the payslip is stored with the documents.' }) + '</p>' +
        '<button class="btn btn-sm" style="margin-top:8px" data-act="payslip" data-emp="' + e.id + '" data-month="' + prev + '">' + L({ ar: 'عرض كشف ' + window.monthLabel(prev), en: 'Open ' + window.monthLabel(prev) + ' payslip' }) + '</button></div></div></div>';
    }

    return '<div class="row" style="margin-bottom:12px;gap:8px"><button class="btn btn-sm btn-ghost" data-nav="employees">' + icon('arrowR') + L({ ar: 'كل الموظفين', en: 'All employees' }) + '</button></div>' +
      '<div class="card" style="margin-bottom:16px"><div class="card-b" style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">' +
        '<div class="avatar lg">' + window.initials(e) + '</div>' +
        '<div style="flex:1;min-width:200px"><div class="row" style="gap:10px;flex-wrap:wrap"><h2 style="font-size:19px">' + L(e.name) + '</h2>' + window.typeBadge(e.type) + '</div>' +
        '<div class="t-sm t-muted" style="margin-top:2px">' + L(e.title) + ' · ' + L(DB.depts[e.dept]) + ' · <span class="mono">' + e.id + '</span></div>' +
        '<div class="row t-sm t-muted" style="gap:16px;margin-top:8px;flex-wrap:wrap"><span class="row" style="gap:6px">' + icon('phone') + '<span class="mono">' + e.phone + '</span></span><span class="row" style="gap:6px">' + icon('mail') + e.email + '</span></div></div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap">' +
        '<button class="btn" data-act="open-contract" data-emp="' + e.id + '">' + icon('file') + L({ ar: 'العقد', en: 'Contract' }) + '</button>' +
        '<button class="btn btn-primary" data-act="payslip" data-emp="' + e.id + '">' + icon('wallet') + L({ ar: 'كشف المرتب', en: 'Payslip' }) + '</button></div>' +
      '</div>' +
      '<div class="tabs" style="padding:0 6px">' + tabs.map(function (t) {
        return '<button class="tab' + (tab === t[0] ? ' active' : '') + '" data-emptab="' + t[0] + '">' + L(t[1]) + '</button>';
      }).join('') + '</div></div>' +
      body;
  };
})();
