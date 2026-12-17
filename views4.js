/* ============================================================
   Views D: settings, modules, penalties + modals + actions
   ============================================================ */
(function () {
  'use strict';
  var DB = window.DB, S = window.state, L = window.L, icon = window.icon;
  var Views = window.Views = window.Views || {};

  /* ---------------- settings ---------------- */
  Views.settings = function () {
    var s = S.settingsDraft || DB.settings;
    var brackets = s.brackets.map(function (b, i) {
      return '<tr><td class="num t-sm">' + (i === 0 ? '0' : window.num(s.brackets[i - 1].upTo)) + ' —</td>' +
        '<td><input class="input" style="height:32px;max-width:130px" type="number" data-br="' + i + '" data-f="upTo" value="' + (b.upTo == null ? '' : b.upTo) + '"' + (b.upTo == null ? ' placeholder="' + L({ ar: 'ما فوق', en: 'above' }) + '"' : '') + '></td>' +
        '<td><input class="input" style="height:32px;max-width:90px" type="number" step="0.5" data-br="' + i + '" data-f="rate" value="' + b.rate + '"></td>' +
        '<td class="ta-end">' + (s.brackets.length > 1 ? '<button class="btn btn-sm btn-danger" data-act="del-bracket" data-i="' + i + '">' + icon('x') + '</button>' : '') + '</td></tr>';
    }).join('');

    var field = function (id, label, val, suf, step) {
      return '<div class="field"><label>' + label + '</label><div class="input-suffix"><input class="input num" type="number" step="' + (step || 1) + '" id="' + id + '" value="' + val + '">' + (suf ? '<span class="suf">' + suf + '</span>' : '') + '</div></div>';
    };

    return window.head(L({ ar: 'الإعدادات واللوائح', en: 'Settings & rules' }), L({ ar: 'أي رقم هنا يغيّر حساب المرتبات والتقارير فورًا — مفيش حاجة ثابتة في الكود', en: 'Every number here changes payroll and reports immediately — nothing is hardcoded' }),
      '<button class="btn" data-act="reset-settings">' + icon('refresh') + L({ ar: 'استعادة الافتراضي', en: 'Reset defaults' }) + '</button>' +
      '<button class="btn btn-primary" data-act="save-settings">' + icon('check') + L({ ar: 'حفظ وتطبيق', en: 'Save & apply' }) + '</button>') +
      '<div class="grid g-2">' +
        '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'ضريبة المرتبات', en: 'Salary income tax' }) + '</h3><div class="ch-sub">' + L({ ar: 'شرائح سنوية على الوعاء بعد خصم التأمينات والإعفاء', en: 'Annual brackets on the base after insurance and exemption' }) + '</div></div></div>' +
          '<div class="card-b">' + field('st-exemption', L({ ar: 'الإعفاء الشخصي السنوي', en: 'Annual personal exemption' }), s.exemption, L({ ar: 'ج.م / سنة', en: 'EGP / year' }), 500) +
          '<div class="tbl-wrap" style="margin:0 -18px"><table class="tbl"><thead><tr><th>' + L({ ar: 'الشريحة السنوية', en: 'Annual band' }) + '</th><th>' + L({ ar: 'حتى', en: 'Up to' }) + '</th><th>' + L({ ar: 'النسبة %', en: 'Rate %' }) + '</th><th></th></tr></thead><tbody>' + brackets + '</tbody></table></div>' +
          '<button class="btn btn-sm" style="margin-top:12px" data-act="add-bracket">' + icon('plus') + L({ ar: 'إضافة شريحة', en: 'Add bracket' }) + '</button></div></div>' +
        '<div class="stack">' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'التأمينات الاجتماعية', en: 'Social insurance' }) + '</h3></div><div class="card-b">' +
          '<div class="grid2">' + field('st-ee', L({ ar: 'حصة العامل', en: 'Employee share' }), s.eeRate, '%', 0.25) + field('st-er', L({ ar: 'حصة الشركة', en: 'Employer share' }), s.erRate, '%', 0.25) + '</div>' +
          '<div class="grid2">' + field('st-min', L({ ar: 'أقل أجر اشتراك', en: 'Minimum wage base' }), s.insMin, L({ ar: 'ج.م', en: 'EGP' }), 100) + field('st-max', L({ ar: 'أقصى أجر اشتراك', en: 'Maximum wage base' }), s.insMax, L({ ar: 'ج.م', en: 'EGP' }), 100) + '</div>' +
          '<label class="switch"><input type="checkbox" id="st-cap"' + (s.capEnabled ? ' checked' : '') + '><span>' + L({ ar: 'تطبيق الحد الأقصى لأجر الاشتراك', en: 'Apply the maximum insurable wage' }) + '</span></label>' +
          '</div></div>' +
          '<div class="card"><div class="card-h"><h3>' + L({ ar: 'سياسات العمل', en: 'Work policies' }) + '</h3></div><div class="card-b">' +
          '<div class="grid2">' + field('st-hours', L({ ar: 'ساعات العمل اليومية', en: 'Daily hours' }), s.dailyHours, L({ ar: 'ساعة', en: 'h' }), 1) + field('st-grace', L({ ar: 'سماح التأخير', en: 'Late grace' }), s.graceMin, L({ ar: 'دقيقة', en: 'min' }), 5) + '</div>' +
          '<div class="grid2">' + field('st-ot', L({ ar: 'معامل الساعات الإضافية', en: 'Overtime multiplier' }), s.otRate, '×', 0.25) + field('st-late', L({ ar: 'خصم التأخير (يوم)', en: 'Late deduction (days)' }), s.lateDeduct, L({ ar: 'يوم', en: 'day' }), 0.25) + '</div>' +
          '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="grid g-2" style="margin-top:16px">' +
        '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'الكود المصدري يُسلَّم بالكامل', en: 'Full source code handover' }) + '</h3><div class="ch-sub">' + L({ ar: 'جزء من عرض النظام، مش إضافة', en: 'Part of the system, not an add-on' }) + '</div></div></div>' +
          '<div class="card-b t-sm">' +
          '<p style="margin-bottom:10px">' + L({ ar: 'كل سطر كود في النظام بيتسلّم ليكم عند التسليم: الواجهة، حسابات الضريبة والتأمينات، قاعدة البيانات، والتقارير. مفيش ترخيص مغلق ومفيش جزء مخفي.', en: 'Every line of the system is handed over at delivery: the interface, the tax and insurance calculations, the database and the reports. No closed license, no hidden part.' }) + '</p>' +
          '<p class="t-muted" style="margin-bottom:10px">' + L({ ar: 'تقدر تعدّل بنفسك أو تشتغل مع أي مطوّر آخر بعد كده — من غير ما تحتاج إذن.', en: 'You can change it yourself, or bring in any other developer later, without asking permission.' }) + '</p>' +
          '<div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">' + icon('check') + L({ ar: 'كود غير مشفّر', en: 'Unminified code' }) + '</span><span class="chip">' + icon('check') + L({ ar: 'تعليقات عربية', en: 'Documented' }) + '</span><span class="chip">' + icon('check') + L({ ar: 'بدون اشتراك شهري', en: 'No monthly lock-in' }) + '</span></div>' +
          '</div></div>' +
        '<div class="card"><div class="card-h"><div><h3>' + L({ ar: 'قابل للتوسّع', en: 'Built to grow' }) + '</h3><div class="ch-sub">' + L({ ar: 'كل وحدة منفصلة، وإضافة وحدة جديدة مش بتلمس القديم', en: 'Each module is separate; adding one does not touch the rest' }) + '</div></div>' +
          '<div class="ch-actions"><button class="btn btn-sm btn-primary" data-nav="modules">' + L({ ar: 'شوف الوحدات', en: 'See modules' }) + '</button></div></div>' +
          '<div class="card-b t-sm t-muted">' + L({ ar: 'النظام مبني على وحدات: الموظفين، الحضور، الإجازات، العقود، المستندات، المرتبات، التقارير. أي إضافة مستقبلية (تقييم، تدريب، جزاءات) بتتضاف كوحدة لوحدها وتظهر في القائمة من غير ما تتغيّر باقي الشاشات.', en: 'The system is built from modules: employees, attendance, leave, contracts, documents, payroll, reports. Any future addition (appraisal, training, penalties) is added as its own module and appears in the menu without touching the other screens.' }) +
          '</div></div>' +
      '</div>' +
      '<div class="hr-note" style="margin-top:16px">' + L({ ar: 'القيم الافتراضية للضرائب مطابقة لقانون ٧ لسنة ٢٠٢٤ (إعفاء ٢٠٠٠٠ ج.م سنويًا وشرائح تبدأ من ٤٠٠٠٠ ج.م)، والتأمينات على نسب ١١٪ للعامل و١٨٫٧٥٪ للشركة — راجع أرقام شركتك مع محاسبك.', en: 'Tax defaults follow Law 7/2024 (EGP 20,000 annual exemption, brackets starting at 40,000) and insurance at 11% employee / 18.75% employer — confirm your company figures with your accountant.' }) + '</div>';
  };

  /* ---------------- modules ---------------- */
  var ADDONS = [
    { k: 'penalties', ar: 'الجزاءات والمكافآت', en: 'Penalties & bonuses', desc: { ar: 'تسجيل جزاء أو مكافأة لموظف، وتنزل تلقائيًا في المرتب.', en: 'Record a penalty or bonus for an employee; it flows into payroll.' }, ico: 'alert', ready: true },
    { k: 'appraisal', ar: 'التقييم السنوي', en: 'Annual appraisal', desc: { ar: 'تقييم أداء سنوي وربطه بالزيادة.', en: 'Yearly performance review linked to raises.' }, ico: 'chart' },
    { k: 'training', ar: 'التدريب', en: 'Training', desc: { ar: 'خطة تدريب وشهادات حضور.', en: 'Training plans and attendance certificates.' }, ico: 'briefcase' },
    { k: 'shifts', ar: 'الورديات', en: 'Shift scheduling', desc: { ar: 'جدول ورديات للإنتاج بثلاث ورديات.', en: 'Three-shift rosters for production.' }, ico: 'clock' }
  ];
  window.ADDONS = ADDONS;

  Views.modules = function () {
    var active = [
      { ar: 'الموظفون', en: 'Employees', d: { ar: 'بيانات وملفات الموظفين', en: 'Employee records and files' } },
      { ar: 'الحضور والانصراف', en: 'Attendance', d: { ar: 'تسجيل يومي وحساب التأخير', en: 'Daily check-in and late rules' } },
      { ar: 'الإجازات', en: 'Leave', d: { ar: 'طلبات وأرصدة وموافقات', en: 'Requests, balances, approvals' } },
      { ar: 'العقود', en: 'Contracts', d: { ar: 'أنواع وتواريخ وتجربة', en: 'Types, dates, probation' } },
      { ar: 'المستندات', en: 'Documents', d: { ar: 'أوراق رسمية وصلاحية', en: 'Official papers and expiry' } },
      { ar: 'المرتبات', en: 'Payroll', d: { ar: 'تشغيل شهري وكشوف', en: 'Monthly runs and payslips' } },
      { ar: 'التقارير', en: 'Reports', d: { ar: 'مرتبات وحضور وإجازات', en: 'Payroll, attendance, leave' } }
    ];
    if (S.modules && S.modules.penalties) active.push({ ar: 'الجزاءات والمكافآت', en: 'Penalties & bonuses', d: { ar: 'مضافة الآن — بتنزل في المرتب', en: 'just added — flows into payroll' } });

    return window.head(L({ ar: 'وحدات النظام', en: 'System modules' }), L({ ar: 'كل وحدة ملف مستقل. تفعيل وحدة جديدة بيضيفها للقائمة وبيشتغل مع البيانات القديمة', en: 'Each module is a separate file. Enabling one adds it to the menu and works with existing data' }),
      '<button class="btn" data-act="export" data-what="modules">' + icon('download') + L({ ar: 'قائمة الوحدات', en: 'Module list' }) + '</button>') +
      '<div class="kpis">' +
      window.kpi({ ico: 'grid', label: L({ ar: 'وحدات مُفعّلة', en: 'Active modules' }), value: active.length }) +
      window.kpi({ ico: 'plus', label: L({ ar: 'وحدات جاهزة للإضافة', en: 'Ready to add' }), value: ADDONS.filter(function (a) { return !(S.modules && S.modules[a.k]); }).length }) +
      window.kpi({ ico: 'shield', label: L({ ar: 'الكود المصدري', en: 'Source code' }), value: L({ ar: 'مُسلَّم', en: 'Handed over' }), tint: 'background:#E8F5EE;color:#146B46' }) +
      '</div>' +
      '<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>' + L({ ar: 'مُفعّلة الآن', en: 'Active now' }) + '</h3></div><div class="card-b">' +
      '<div class="att-grid">' + active.map(function (m) {
        return '<div class="att-card"><div class="row between"><div class="row" style="gap:9px"><div class="kpi-ico">' + icon('checkCircle') + '</div><div><div class="ac-name">' + L({ ar: m.ar, en: m.en }) + '</div><div class="ac-role">' + L(m.d) + '</div></div></div>' + window.badge('ok', L({ ar: 'نشط', en: 'Live' })) + '</div></div>';
      }).join('') + '</div></div></div>' +
      '<div class="card" style="margin-bottom:16px"><div class="card-h"><div><h3>' + L({ ar: 'وحدات جاهزة للإضافة', en: 'Ready to add' }) + '</h3><div class="ch-sub">' + L({ ar: 'اضغط إضافة وشوف الوحدة بتظهر في القائمة على طول', en: 'Press add and watch the module appear in the menu' }) + '</div></div></div><div class="card-b">' +
      '<div class="att-grid">' + ADDONS.map(function (m) {
        var on = S.modules && S.modules[m.k];
        return '<div class="att-card"><div class="row" style="gap:9px;margin-bottom:8px"><div class="kpi-ico" style="background:#FBF3E4;color:#9A6B1E">' + icon(m.ico) + '</div><div><div class="ac-name">' + L({ ar: m.ar, en: m.en }) + '</div><div class="ac-role">' + L(m.desc) + '</div></div></div>' +
          (on ? '<button class="btn btn-sm btn-block" disabled>' + icon('check') + L({ ar: 'مُضافة', en: 'Added' }) + '</button>' : '<button class="btn btn-sm btn-primary btn-block" data-act="add-module" data-mod="' + m.k + '">' + icon('plus') + L({ ar: 'إضافة الوحدة', en: 'Add module' }) + '</button>') + '</div>';
      }).join('') + '</div></div></div>' +
      '<div class="card"><div class="card-h"><h3>' + L({ ar: 'إزاي بتتضاف وحدة؟', en: 'How a module gets added' }) + '</h3></div><div class="card-b">' +
      '<div class="grid g-3">' +
      [['1', { ar: 'ملف الوحدة', en: 'The module file' }, { ar: 'شاشة الوحدة + منطقها في ملف لوحده، مش متداخل مع باقي الشاشات.', en: 'Its screen and logic live in their own file, not tangled with other screens.' }],
       ['2', { ar: 'الربط بالبيانات', en: 'Data hook-up' }, { ar: 'بتقرأ من نفس جداول الموظفين والمرتبات، فأي بيانات موجودة بتشتغل معاها فورًا.', en: 'It reads the same employee and payroll data, so existing records work with it immediately.' }],
       ['3', { ar: 'الظهور في القائمة', en: 'Appears in the menu' }, { ar: 'سطر واحد يضيفها للقائمة والصلاحيات. تقدر تقفلها في أي وقت من غير ما تأثر على غيرها.', en: 'One line adds it to the menu and permissions, and it can be switched off without affecting the rest.' }]
      ].map(function (x) {
        return '<div><div class="kpi-ico" style="margin-bottom:8px">' + icon('checkCircle') + '</div><div class="t-strong t-sm" style="margin-bottom:3px">' + x[0] + '. ' + L(x[1]) + '</div><div class="t-sm t-muted">' + L(x[2]) + '</div></div>';
      }).join('') + '</div></div></div>';
  };

  /* ---------------- penalties (the added module) ---------------- */
  Views.penalties = function () {
    if (!(S.modules && S.modules.penalties)) return Views.modules();
    var list = DB.penalties || [];
    var totalP = list.filter(function (p) { return p.kind === 'penalty'; }).reduce(function (a, p) { return a + p.amount; }, 0);
    var totalB = list.filter(function (p) { return p.kind === 'bonus'; }).reduce(function (a, p) { return a + p.amount; }, 0);
    var empOpts = DB.employees.map(function (e) { return '<option value="' + e.id + '">' + L(e.name) + '</option>'; }).join('');

    var rows = list.length ? list.map(function (p) {
      var e = DB.byId[p.empId];
      return '<tr><td>' + window.empCell(e, L(DB.depts[e.dept])) + '</td>' +
        '<td>' + (p.kind === 'penalty' ? window.badge('danger', L({ ar: 'جزاء', en: 'Penalty' })) : window.badge('ok', L({ ar: 'مكافأة', en: 'Bonus' }))) + '</td>' +
        '<td class="num t-strong">' + window.num(p.amount) + '</td>' +
        '<td class="t-sm">' + L(p.reason) + '</td>' +
        '<td class="num t-sm t-muted">' + window.dateFmt(p.date, { short: true }) + '</td></tr>';
    }).join('') : '<tr><td colspan="5"><div class="empty">' + icon('alert') + '<div>' + L({ ar: 'لا توجد جزاءات مسجّلة', en: 'No records yet' }) + '</div></div></td></tr>';

    return window.head(L({ ar: 'الجزاءات والمكافآت', en: 'Penalties & bonuses' }), L({ ar: 'وحدة مضافة حديثًا — بتنزل في المرتب تلقائيًا عند التشغيل', en: 'A newly added module — its amounts flow into payroll on the next run' }),
      '<button class="btn btn-primary" data-nav="payroll">' + icon('wallet') + L({ ar: 'شغّل المرتب', en: 'Run payroll' }) + '</button>') +
      '<div class="kpis">' +
      window.kpi({ ico: 'alert', label: L({ ar: 'إجمالي الجزاءات', en: 'Total penalties' }), value: window.num(totalP), unit: L({ ar: 'ج.م', en: 'EGP' }), tint: 'background:#FBECEA;color:#B93B33' }) +
      window.kpi({ ico: 'checkCircle', label: L({ ar: 'إجمالي المكافآت', en: 'Total bonuses' }), value: window.num(totalB), unit: L({ ar: 'ج.م', en: 'EGP' }), tint: 'background:#E8F5EE;color:#146B46' }) +
      window.kpi({ ico: 'users', label: L({ ar: 'موظفون متأثرون', en: 'Affected employees' }), value: list.length }) +
      '</div>' +
      '<div class="grid g-side"><div class="card"><div class="card-h"><h3>' + L({ ar: 'السجل', en: 'Register' }) + '</h3></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + L({ ar: 'الموظف', en: 'Employee' }) + '</th><th>' + L({ ar: 'النوع', en: 'Type' }) + '</th><th>' + L({ ar: 'المبلغ', en: 'Amount' }) + '</th><th>' + L({ ar: 'السبب', en: 'Reason' }) + '</th><th>' + L({ ar: 'التاريخ', en: 'Date' }) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="card"><div class="card-h"><h3>' + L({ ar: 'تسجيل جديد', en: 'New record' }) + '</h3></div><div class="card-b">' +
      '<div class="field"><label>' + L({ ar: 'الموظف', en: 'Employee' }) + '</label><select class="input" id="pn-emp">' + empOpts + '</select></div>' +
      '<div class="grid2"><div class="field"><label>' + L({ ar: 'النوع', en: 'Type' }) + '</label><select class="input" id="pn-kind"><option value="penalty">' + L({ ar: 'جزاء', en: 'Penalty' }) + '</option><option value="bonus">' + L({ ar: 'مكافأة', en: 'Bonus' }) + '</option></select></div>' +
      '<div class="field"><label>' + L({ ar: 'المبلغ', en: 'Amount' }) + '</label><input class="input" type="number" id="pn-amount" value="250"></div></div>' +
      '<div class="field"><label>' + L({ ar: 'السبب', en: 'Reason' }) + '</label><input class="input" id="pn-reason" value="' + L({ ar: 'تأخير متكرر', en: 'Repeated lateness' }) + '"></div>' +
      '<button class="btn btn-primary btn-block" data-act="add-penalty">' + L({ ar: 'حفظ', en: 'Save' }) + '</button>' +
      '<div class="t-xs t-muted" style="margin-top:8px">' + L({ ar: 'بعد الحفظ، شغّل المرتب وهتلاقي الصافي اتغيّر.', en: 'After saving, run payroll and the net pay changes.' }) + '</div>' +
      '</div></div></div>';
  };
})();
