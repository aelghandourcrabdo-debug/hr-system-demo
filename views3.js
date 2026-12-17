/* ============================================================
   Views C: payroll, reports
   ============================================================ */
(function () {
  'use strict';
  var DB = window.DB, S = window.state, L = window.L, icon = window.icon;
  var Views = window.Views = window.Views || {};

  function monthsBack(n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      out.push(DB.monthKey(d));
    }
    return out;
  }
  window.monthsBack = monthsBack;

  function monthSelect(current, attr, months) {
    return '<select class="input" style="width:auto" ' + attr + '>' + months.map(function (m) {
      return '<option value="' + m + '"' + (m === current ? ' selected' : '') + '>' + window.monthLabel(m) + '</option>';
    }).join('') + '</select>';
  }

  function donut(parts) {
    var total = parts.reduce(function (a, p) { return a + p.v; }, 0) || 1;
    var R = 54, C = 2 * Math.PI * R, off = 0;
    var segs = parts.map(function (p) {
      var len = p.v / total * C;
      var s = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + p.c + '" stroke-width="18" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"/>';
      off += len;
      return s;
    }).join('');
    return '<div dir="ltr" style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><svg viewBox="0 0 140 140" style="width:132px;height:132px;flex:0 0 auto">' + segs +
      '<text x="70" y="66" text-anchor="middle" style="font-size:9px;fill:#6B7688">' + L({ ar: 'الصافي', en: 'Net' }) + '</text>' +
      '<text x="70" y="80" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#0E1726">' + Math.round(parts[0].v / total * 100) + '%</text></svg>' +
      '<div class="stack" style="gap:8px;flex:1;min-width:150px">' + parts.map(function (p) {
        return '<div class="row between" style="gap:10px"><span class="row" style="gap:7px"><i style="width:9px;height:9px;border-radius:3px;background:' + p.c + ';display:inline-block"></i><span class="t-sm">' + p.label + '</span></span><span class="t-sm num t-muted">' + window.num(Math.round(p.v)) + '</span></div>';
      }).join('') + '</div></div>';
  }

  /* ---------------- payroll ---------------- */
  Views.payroll = function () {
    var cur = DB.monthKey(new Date());
    var mk = S.payrollMonth || cur;
    var run = window.payrollFor(mk);
    var data = run || window.computePayroll(mk);
    var t = data.totals;
    var isCur = mk === cur;
    var busy = S.payrollBusy;

    var rows = data.rows.map(function (r) {
      var e = r.emp;
      return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td>' +
        '<td class="num">' + window.num(r.basic) + '</td>' +
        '<td class="num hide-sm">' + window.num(r.allow) + '</td>' +
        '<td class="num hide-sm">' + (r.ot ? window.num(r.ot) : '—') + '</td>' +
        '<td class="num">' + window.num(r.gross) + '</td>' +
        '<td class="num hide-sm">' + window.num(r.ee) + '</td>' +
        '<td class="num">' + window.num(r.tax) + '</td>' +
        '<td class="num hide-sm">' + (r.ded ? '−' + window.num(r.ded) : '—') + '</td>' +
        '<td class="num t-strong">' + window.num(r.net) + '</td>' +
        '<td class="ta-end"><button class="btn btn-sm" data-act="payslip" data-emp="' + e.id + '" data-month="' + mk + '">' + icon('doc') + '</button></td></tr>';
    }).join('');

    var statusNote = run
      ? '<div class="hr-note" style="background:#E8F5EE;border-color:#CDEBDD;color:#146B46;display:flex;gap:9px;align-items:center">' + icon('checkCircle') +
        '<div>' + L({ ar: 'مرتب ' + window.monthLabel(mk) + ' مُشغَّل ومحفوظ — الأرقام ظاهرة في التقارير وكشوف المرتب.', en: window.monthLabel(mk) + ' payroll is run and saved — the numbers show in reports and payslips.' }) + '</div></div>'
      : '<div class="hr-note" style="display:flex;gap:9px;align-items:center">' + icon('info') +
        '<div>' + L({ ar: 'الأرقام المعروضة معاينة تقديرية لـ ' + data.rows.length + ' موظف. اضغط «تشغيل مرتب ' + window.monthLabel(mk) + '» لاعتماد الشهر ونقل الأرقام للتقارير.', en: 'These figures are a preview for ' + data.rows.length + ' employees. Press "Run ' + window.monthLabel(mk) + ' payroll" to commit the month and push the numbers into reports.' }) + '</div></div>';

    return window.head(L({ ar: 'المرتبات', en: 'Payroll' }), L({ ar: 'تشغيل شهري واحد يحسب التأمينات والضريبة على القواعد اللي إنت محدّدها', en: 'One monthly run that applies the insurance and tax rules you set' }),
      monthSelect(mk, 'data-payroll-month', monthsBack(6)) +
      '<button class="btn btn-primary" data-act="run-payroll"' + (busy ? ' disabled' : '') + '>' + icon(busy ? 'refresh' : 'wallet') + (busy ? L({ ar: 'جاري الحساب…', en: 'Calculating…' }) : (run ? L({ ar: 'إعادة تشغيل ' + window.monthLabel(mk), en: 'Re-run ' + window.monthLabel(mk) }) : L({ ar: 'تشغيل مرتب ' + window.monthLabel(mk), en: 'Run ' + window.monthLabel(mk) + ' payroll' }))) + '</button>') +
      statusNote +
      '<div class="kpis" style="margin-top:14px">' +
      window.kpi({ ico: 'wallet', label: L({ ar: 'إجمالي المستحقات', en: 'Gross pay' }), value: window.num(Math.round(t.gross)), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
      window.kpi({ ico: 'shield', label: L({ ar: 'تأمينات (عامل + شركة)', en: 'Insurance (employee + employer)' }), value: window.num(Math.round(t.ee + t.er)), unit: L({ ar: 'ج.م', en: 'EGP' }), foot: L({ ar: window.num(t.ee) + ' من العامل', en: window.num(t.ee) + ' from employees' }) }) +
      window.kpi({ ico: 'file', label: L({ ar: 'ضريبة المرتبات', en: 'Income tax' }), value: window.num(Math.round(t.tax)), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
      window.kpi({ ico: 'checkCircle', label: L({ ar: 'صافي المستحق', en: 'Net payable' }), value: window.num(Math.round(t.net)), unit: L({ ar: 'ج.م', en: 'EGP' }), tint: 'background:#E8F5EE;color:#146B46' }) +
      window.kpi({ ico: 'briefcase', label: L({ ar: 'تكلفة الشركة', en: 'Employer cost' }), value: window.num(Math.round(t.cost)), unit: L({ ar: 'ج.م', en: 'EGP' }), foot: L({ ar: 'بما فيها حصة الشركة في التأمينات', en: 'including employer insurance' }) }) +
      '</div>' +
      '<div class="grid g-side">' +
        '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'كشف مرتب ' + window.monthLabel(mk), en: 'Payroll sheet — ' + window.monthLabel(mk) }) + '</h3>' +
          '<div class="ch-sub">' + data.rows.length + ' ' + L({ ar: 'موظف', en: 'employees' }) + ' · ' + L({ ar: 'القواعد من شاشة الإعدادات', en: 'rules from the Settings screen' }) + '</div></div>' +
          '<div class="ch-actions">' + (run ? window.badge('ok', L({ ar: 'مُشغَّل', en: 'Run' })) : window.badge('warn', L({ ar: 'معاينة', en: 'Preview' }))) +
          '<button class="btn btn-sm" data-act="export" data-what="payroll">' + icon('download') + 'CSV</button></div></div>' +
          '<div class="tbl-wrap only-desk"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'الأساسي', en: 'Basic' }) + '</th><th class="hide-sm">' + L({ ar: 'بدلات', en: 'Allow.' }) + '</th><th class="hide-sm">' + L({ ar: 'إضافي', en: 'OT' }) + '</th><th>' + L({ ar: 'الإجمالي', en: 'Gross' }) + '</th><th class="hide-sm">' + L({ ar: 'تأمينات', en: 'Insurance' }) + '</th><th>' + L({ ar: 'ضريبة', en: 'Tax' }) + '</th><th class="hide-sm">' + L({ ar: 'خصم', en: 'Deduct' }) + '</th><th>' + L({ ar: 'الصافي', en: 'Net' }) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody>' +
          '<tfoot><tr style="background:#F8F9FB"><td class="t-strong">' + L({ ar: 'الإجمالي', en: 'Total' }) + '</td><td class="num t-strong">' + window.num(Math.round(t.basic)) + '</td><td class="num t-strong hide-sm">' + window.num(Math.round(t.allow)) + '</td><td class="num t-strong hide-sm">' + window.num(Math.round(t.ot)) + '</td><td class="num t-strong">' + window.num(Math.round(t.gross)) + '</td><td class="num t-strong hide-sm">' + window.num(Math.round(t.ee)) + '</td><td class="num t-strong">' + window.num(Math.round(t.tax)) + '</td><td class="num t-strong hide-sm">' + window.num(Math.round(t.ded)) + '</td><td class="num t-strong">' + window.num(Math.round(t.net)) + '</td><td></td></tr></tfoot></table></div>' +
          '<div class="emp-cards">' + data.rows.map(function (r) {
            return '<div class="emp-card" style="cursor:default"><div class="avatar sm">' + window.initials(r.emp) + '</div>' +
              '<div style="flex:1;min-width:0"><div class="ec-name">' + L(r.emp.name) + '</div>' +
              '<div class="ec-sub">' + L(DB.depts[r.emp.dept]) + ' · ' + L({ ar: 'إجمالي', en: 'gross' }) + ' ' + window.num(r.gross) + '</div>' +
              '<div class="ec-meta"><span class="t-sm t-strong num">' + window.num(r.net) + ' ' + L({ ar: 'ج.م', en: 'EGP' }) + '</span></div></div>' +
              '<button class="btn btn-sm" data-act="payslip" data-emp="' + r.emp.id + '" data-month="' + mk + '">' + icon('doc') + '</button></div>';
          }).join('') + '</div></div>' +
        '<div class="stack">' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'تركيبة المرتب', en: 'Pay composition' }) + '</h3></div><div class="card-b">' +
            donut([
              { label: L({ ar: 'صافي للموظفين', en: 'Net to employees' }), v: t.net, c: '#0F6B5C' },
              { label: L({ ar: 'تأمينات', en: 'Insurance' }), v: t.ee + t.er, c: '#7FB8AC' },
              { label: L({ ar: 'ضريبة', en: 'Tax' }), v: t.tax, c: '#D9A03A' }
            ]) +
            '<div class="divider"></div><div class="t-xs t-muted">' + L({ ar: 'الضريبة محسوبة سنويًا على (الإجمالي − التأمينات − الإعفاء) ثم تُقسّم على ١٢ شهر.', en: 'Tax is computed annually on (gross − insurance − exemption), then divided by 12.' }) + '</div>' +
          '</div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'القواعد المطبّقة', en: 'Rules applied' }) + '</h3><div class="ch-actions"><button class="btn btn-sm btn-ghost" data-nav="settings">' + L({ ar: 'تعديل', en: 'Edit' }) + '</button></div></div>' +
            '<div class="card-b"><dl class="def">' +
            '<dt>' + L({ ar: 'حصلة العامل في التأمينات', en: 'Employee insurance' }) + '</dt><dd class="num">' + DB.settings.eeRate + '%</dd>' +
            '<dt>' + L({ ar: 'حصة الشركة', en: 'Employer share' }) + '</dt><dd class="num">' + DB.settings.erRate + '%</dd>' +
            '<dt>' + L({ ar: 'أجر الاشتراك', en: 'Insurable wage' }) + '</dt><dd class="num">' + window.num(DB.settings.insMin) + ' — ' + window.num(DB.settings.insMax) + '</dd>' +
            '<dt>' + L({ ar: 'الإعفاء الشخصي', en: 'Personal exemption' }) + '</dt><dd class="num">' + window.num(DB.settings.exemption) + ' / ' + L({ ar: 'سنة', en: 'year' }) + '</dd>' +
            '<dt>' + L({ ar: 'أعلى شريحة ضريبية', en: 'Top tax bracket' }) + '</dt><dd class="num">' + DB.settings.brackets[DB.settings.brackets.length - 1].rate + '%</dd>' +
            '</dl></div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'ملاحظة', en: 'Note' }) + '</h3></div><div class="card-b t-sm t-muted">' +
            L({ ar: 'القيم الافتراضية مطابقة لشرائح ضريبة المرتبات في قانون ٧ لسنة ٢٠٢٤ وحدود أجر الاشتراك التأميني، وكلها قابلة للتعديل من الإعدادات لتناسب شركتك.', en: 'Defaults follow the salary-tax brackets of Law 7/2024 and the social-insurance wage caps; every value is editable in Settings to match your company.' }) +
          '</div></div>' +
        '</div>' +
      '</div>';
  };

  /* ---------------- reports ---------------- */
  Views.reports = function () {
    var tab = S.reportTab || 'payroll';
    var tabs = [['payroll', { ar: 'المرتبات', en: 'Payroll' }], ['attendance', { ar: 'الحضور', en: 'Attendance' }], ['leave', { ar: 'الإجازات', en: 'Leave' }], ['org', { ar: 'الهيكل الوظيفي', en: 'Org structure' }]];

    var cur = DB.monthKey(new Date());
    var mk = S.reportMonth || (S.payrollResult ? S.payrollResult.month : Object.keys(DB.payrollRuns).sort().pop() || cur);
    var data = window.payrollFor(mk);
    var body = '';

    if (tab === 'payroll') {
      if (!data) {
        body = '<div class="card"><div class="card-b"><div class="empty">' + icon('wallet') +
          '<div style="font-weight:600;color:var(--ink);margin-bottom:4px">' + L({ ar: 'مرتب ' + window.monthLabel(mk) + ' لسه ما اتشغّلش', en: window.monthLabel(mk) + ' payroll has not been run yet' }) + '</div>' +
          '<div style="margin-bottom:14px">' + L({ ar: 'شغّل الشهر الأول، وبعدها التقارير هتتحدّث بأرقامه.', en: 'Run the month first, then these reports update with its numbers.' }) + '</div>' +
          '<button class="btn btn-primary" data-nav="payroll">' + icon('wallet') + L({ ar: 'فتح شاشة المرتبات', en: 'Open payroll' }) + '</button></div></div></div>';
      } else {
        var t = data.totals;
        var byDept = {};
        data.rows.forEach(function (r) {
          var k = r.emp.dept;
          byDept[k] = byDept[k] || { n: 0, gross: 0, tax: 0, ee: 0, net: 0, cost: 0 };
          byDept[k].n++; byDept[k].gross += r.gross; byDept[k].tax += r.tax; byDept[k].ee += r.ee; byDept[k].net += r.net; byDept[k].cost += r.cost;
        });
        var deptRows = Object.keys(byDept).sort(function (a, b) { return byDept[b].net - byDept[a].net; }).map(function (k) {
          var d = byDept[k];
          return '<tr><td class="t-strong">' + L(DB.depts[k]) + '</td><td class="num">' + d.n + '</td><td class="num">' + window.num(Math.round(d.gross)) + '</td><td class="num">' + window.num(Math.round(d.ee)) + '</td><td class="num">' + window.num(Math.round(d.tax)) + '</td><td class="num t-strong">' + window.num(Math.round(d.net)) + '</td><td class="num">' + window.num(Math.round(d.cost)) + '</td></tr>';
        }).join('');

        body = '<div class="kpis">' +
          window.kpi({ ico: 'users', label: L({ ar: 'موظفون في الكشف', en: 'Employees on the sheet' }), value: data.rows.length }) +
          window.kpi({ ico: 'wallet', label: L({ ar: 'إجمالي المستحقات', en: 'Gross' }), value: window.num(Math.round(t.gross)), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
          window.kpi({ ico: 'file', label: L({ ar: 'ضريبة + تأمينات', en: 'Tax + insurance' }), value: window.num(Math.round(t.tax + t.ee)), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
          window.kpi({ ico: 'checkCircle', label: L({ ar: 'الصافي المدفوع', en: 'Net paid' }), value: window.num(Math.round(t.net)), unit: L({ ar: 'ج.م', en: 'EGP' }), tint: 'background:#E8F5EE;color:#146B46' }) +
          '</div>' +
          '<div class="grid g-side"><div class="card"><div class="card-h"><div><h3>' + L({ ar: 'تقرير المرتبات حسب الإدارة — ' + window.monthLabel(mk), en: 'Payroll by department — ' + window.monthLabel(mk) }) + '</h3>' +
          '<div class="ch-sub">' + L({ ar: 'يتحدّث تلقائيًا بعد أي تشغيل أو تعديل في الإعدادات', en: 'Updates automatically after a run or a settings change' }) + '</div></div>' +
          '<div class="ch-actions"><button class="btn btn-sm" data-act="export" data-what="report-payroll">' + icon('download') + 'CSV</button><button class="btn btn-sm" data-act="print">' + icon('printer') + '</button></div></div>' +
          '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الإدارة', en: 'Department' }) + '</th><th>' + L({ ar: 'عدد', en: 'Head' }) + '</th><th>' + L({ ar: 'الإجمالي', en: 'Gross' }) + '</th><th>' + L({ ar: 'تأمينات', en: 'Insurance' }) + '</th><th>' + L({ ar: 'ضريبة', en: 'Tax' }) + '</th><th>' + L({ ar: 'الصافي', en: 'Net' }) + '</th><th>' + L({ ar: 'تكلفة الشركة', en: 'Employer cost' }) + '</th></tr></thead><tbody>' + deptRows +
          '</tbody><tfoot><tr style="background:#F8F9FB"><td class="t-strong">' + L({ ar: 'الإجمالي', en: 'Total' }) + '</td><td class="num t-strong">' + data.rows.length + '</td><td class="num t-strong">' + window.num(Math.round(t.gross)) + '</td><td class="num t-strong">' + window.num(Math.round(t.ee)) + '</td><td class="num t-strong">' + window.num(Math.round(t.tax)) + '</td><td class="num t-strong">' + window.num(Math.round(t.net)) + '</td><td class="num t-strong">' + window.num(Math.round(t.cost)) + '</td></tr></tfoot></table></div></div>' +
          '<div class="stack"><div class="card"><div class="card-h"><h3>' + L({ ar: 'أعلى الرواتب', en: 'Largest packages' }) + '</h3></div><div class="card-b" style="padding-top:4px">' +
          data.rows.slice().sort(function (a, b) { return b.net - a.net; }).slice(0, 6).map(function (r) {
            var max = data.rows.reduce(function (m, x) { return Math.max(m, x.net); }, 1);
            return '<div style="margin-bottom:10px"><div class="row between" style="margin-bottom:4px"><span class="t-sm">' + L(r.emp.name) + '</span><span class="t-xs num t-muted">' + window.num(r.net) + '</span></div><div class="bar"><i style="width:' + Math.round(r.net / max * 100) + '%"></i></div></div>';
          }).join('') + '</div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'ملخص', en: 'Summary' }) + '</h3></div><div class="card-b"><dl class="def">' +
          '<dt>' + L({ ar: 'متوسط الصافي', en: 'Average net' }) + '</dt><dd class="num">' + window.egp(t.net / data.rows.length) + '</dd>' +
          '<dt>' + L({ ar: 'متوسط تكلفة الموظف', en: 'Average employer cost' }) + '</dt><dd class="num">' + window.egp(t.cost / data.rows.length) + '</dd>' +
          '<dt>' + L({ ar: 'نسبة الأعباء', en: 'Burden rate' }) + '</dt><dd class="num">' + Math.round((t.cost / t.gross - 1) * 100) + '%</dd>' +
          '</dl></div></div></div></div>';
      }
    } else if (tab === 'attendance') {
      var keys = Object.keys(DB.attendance).sort().slice(-30);
      var agg = {};
      DB.employees.forEach(function (e) { agg[e.id] = { p: 0, l: 0, a: 0, v: 0, r: 0, days: 0 }; });
      keys.forEach(function (k) {
        Object.keys(DB.attendance[k]).forEach(function (id) {
          var rec = DB.attendance[k][id], a = agg[id];
          if (!a) return;
          a.days++;
          if (rec.status === 'present') a.p++;
          else if (rec.status === 'late') { a.p++; a.l++; }
          else if (rec.status === 'absent') a.a++;
          else if (rec.status === 'leave') a.v++;
          else if (rec.status === 'remote') a.r++;
        });
      });
      var rows = DB.employees.map(function (e) {
        var a = agg[e.id];
        var pct = a.days ? Math.round((a.p + a.r) / a.days * 100) : 0;
        return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td><td class="num">' + a.days + '</td><td class="num">' + a.p + '</td><td class="num">' + a.l + '</td><td class="num">' + a.a + '</td><td class="num">' + a.v + '</td><td style="min-width:120px"><div class="row" style="gap:8px"><div class="bar ' + (pct < 80 ? 'warn' : '') + '" style="flex:1"><i style="width:' + pct + '%"></i></div><span class="t-xs num t-muted">' + pct + '%</span></div></td></tr>';
      }).join('');
      body = '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'تقرير الحضور — آخر ' + keys.length + ' يوم عمل', en: 'Attendance report — last ' + keys.length + ' working days' }) + '</h3>' +
        '<div class="ch-sub">' + L({ ar: 'نسبة الالتزام = (حاضر + عن بُعد) ÷ أيام العمل', en: 'Compliance = (present + remote) ÷ working days' }) + '</div></div>' +
        '<div class="ch-actions"><button class="btn btn-sm" data-act="export" data-what="report-attendance">' + icon('download') + 'CSV</button></div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'أيام', en: 'Days' }) + '</th><th>' + L({ ar: 'حضور', en: 'Present' }) + '</th><th>' + L({ ar: 'تأخير', en: 'Late' }) + '</th><th>' + L({ ar: 'غياب', en: 'Absent' }) + '</th><th>' + L({ ar: 'إجازة', en: 'Leave' }) + '</th><th>' + L({ ar: 'الالتزام', en: 'Compliance' }) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    } else if (tab === 'leave') {
      var rows = DB.employees.map(function (e) {
        var an = e.leave.annual, sk = e.leave.sick, ca = e.leave.casual;
        var pend = DB.leaves.filter(function (l) { return l.empId === e.id && l.status === 'pending'; }).reduce(function (a, l) { return a + l.days; }, 0);
        return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td>' +
          '<td class="num">' + an.total + '</td><td class="num">' + an.used + '</td><td class="num t-strong">' + (an.total - an.used) + '</td>' +
          '<td class="num">' + sk.used + '/' + sk.total + '</td><td class="num">' + ca.used + '/' + ca.total + '</td>' +
          '<td class="num">' + (pend ? window.badge('warn', pend + ' ' + L({ ar: 'معلّقة', en: 'pending' })) : '—') + '</td></tr>';
      }).join('');
      var totAn = DB.employees.reduce(function (a, e) { return a + (e.leave.annual.total - e.leave.annual.used); }, 0);
      body = '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'تقرير أرصدة الإجازات', en: 'Leave balances report' }) + '</h3>' +
        '<div class="ch-sub">' + L({ ar: 'إجمالي الرصيد السنوي المتاح: ' + totAn + ' يوم', en: 'Total annual days available: ' + totAn }) + '</div></div>' +
        '<div class="ch-actions"><button class="btn btn-sm" data-act="export" data-what="report-leave">' + icon('download') + 'CSV</button></div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'سنوي', en: 'Annual' }) + '</th><th>' + L({ ar: 'مستخدم', en: 'Used' }) + '</th><th>' + L({ ar: 'متبقٍ', en: 'Left' }) + '</th><th>' + L({ ar: 'مرضي', en: 'Sick' }) + '</th><th>' + L({ ar: 'عارضة', en: 'Casual' }) + '</th><th>' + L({ ar: 'معلّق', en: 'Pending' }) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    } else {
      var byDept = {};
      DB.employees.forEach(function (e) {
        byDept[e.dept] = byDept[e.dept] || { n: 0, types: {}, basic: 0, cost: 0 };
        byDept[e.dept].n++;
        byDept[e.dept].types[e.type] = (byDept[e.dept].types[e.type] || 0) + 1;
        byDept[e.dept].basic += e.basic + e.allow;
        byDept[e.dept].cost += window.calcPay(e, DB.settings).cost;
      });
      var rows = Object.keys(byDept).sort(function (a, b) { return byDept[b].n - byDept[a].n; }).map(function (k) {
        var d = byDept[k];
        var types = Object.keys(d.types).map(function (t) { return L(DB.types[t]) + ' ' + d.types[t]; }).join(' · ');
        return '<tr><td class="t-strong">' + L(DB.depts[k]) + '</td><td class="num">' + d.n + '</td><td class="t-sm t-muted">' + types + '</td><td class="num">' + window.num(Math.round(d.basic)) + '</td><td class="num">' + window.num(Math.round(d.cost)) + '</td></tr>';
      }).join('');
      body = '<div class="kpis">' +
        window.kpi({ ico: 'users', label: L({ ar: 'إجمالي الموظفين', en: 'Headcount' }), value: DB.employees.length }) +
        window.kpi({ ico: 'briefcase', label: L({ ar: 'إدارات', en: 'Departments' }), value: Object.keys(byDept).length }) +
        window.kpi({ ico: 'wallet', label: L({ ar: 'متوسط الأساسي + البدلات', en: 'Average gross' }), value: window.num(Math.round(DB.employees.reduce(function (a, e) { return a + e.basic + e.allow; }, 0) / DB.employees.length)), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
        window.kpi({ ico: 'briefcase', label: L({ ar: 'تكلفة شهرية تقديرية', en: 'Monthly cost estimate' }), value: window.num(Math.round(DB.employees.reduce(function (a, e) { return a + window.calcPay(e, DB.settings).cost; }, 0))), unit: L({ ar: 'ج.م', en: 'EGP' }) }) +
        '</div><div class="card"><div class="card-h"><h3>' + L({ ar: 'الهيكل حسب الإدارة', en: 'Structure by department' }) + '</h3></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الإدارة', en: 'Department' }) + '</th><th>' + L({ ar: 'عدد', en: 'Head' }) + '</th><th>' + L({ ar: 'أنواع العقود', en: 'Contract types' }) + '</th><th>' + L({ ar: 'إجمالي الأساسي', en: 'Total gross' }) + '</th><th>' + L({ ar: 'تكلفة الشركة', en: 'Employer cost' }) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    }

    return window.head(L({ ar: 'التقارير', en: 'Reports' }), L({ ar: 'أرقام جاهزة للإدارة والمراجع، تتحدّث مع كل تشغيل', en: 'Numbers ready for management and auditors, updated with every run' }),
      (tab === 'payroll' ? monthSelect(mk, 'data-report-month', monthsBack(6)) : '') +
      '<button class="btn" data-act="print">' + icon('printer') + L({ ar: 'طباعة', en: 'Print' }) + '</button>') +
      '<div class="card" style="margin-bottom:16px;box-shadow:none"><div class="tabs" style="padding:0 8px">' + tabs.map(function (t) {
        return '<button class="tab' + (tab === t[0] ? ' active' : '') + '" data-report-tab="' + t[0] + '">' + L(t[1]) + '</button>';
      }).join('') + '</div></div>' + body;
  };
})();
