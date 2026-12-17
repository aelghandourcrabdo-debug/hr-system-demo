/* ============================================================
   Views E: modals + actions
   ============================================================ */
(function () {
  'use strict';
  var DB = window.DB, S = window.state, L = window.L, icon = window.icon;

  function fld(label, inner, hint) {
    return '<div class="field"><label>' + label + '</label>' + inner + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</div>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------------- add employee ---------------- */
  function openEmpModal() {
    var deptOpts = Object.keys(DB.depts).map(function (k) { return '<option value="' + k + '">' + L(DB.depts[k]) + '</option>'; }).join('');
    var typeOpts = Object.keys(DB.types).map(function (k) { return '<option value="' + k + '">' + L(DB.types[k]) + '</option>'; }).join('');
    window.openModal({
      title: L({ ar: 'موظف جديد', en: 'New employee' }),
      sub: L({ ar: 'الملف والعقد بيتعملوا مع بعض، ويظهر على طول في كل الشاشات', en: 'The file and contract are created together and show up everywhere at once' }),
      size: 'lg',
      body: '<form id="emp-form" novalidate>' +
        '<div class="grid2">' +
        fld(L({ ar: 'الاسم بالعربية *', en: 'Name (Arabic) *' }), '<input class="input" id="f-name" placeholder="مثال: محمود عبد الحليم">') +
        fld(L({ ar: 'الاسم بالإنجليزية', en: 'Name (English)' }), '<input class="input" id="f-nameen" placeholder="Mahmoud Abdelhalim">') +
        '</div><div class="grid2">' +
        fld(L({ ar: 'المسمى الوظيفي *', en: 'Job title *' }), '<input class="input" id="f-title" placeholder="' + L({ ar: 'مثال: أخصائي مشتريات', en: 'e.g. Procurement Specialist' }) + '">') +
        fld(L({ ar: 'الإدارة', en: 'Department' }), '<select class="input" id="f-dept">' + deptOpts + '</select>') +
        '</div><div class="grid3">' +
        fld(L({ ar: 'نوع العقد', en: 'Contract type' }), '<select class="input" id="f-type">' + typeOpts + '</select>') +
        fld(L({ ar: 'تاريخ التعيين', en: 'Hire date' }), '<input class="input" type="date" id="f-hire" value="' + window.todayISO() + '">') +
        fld(L({ ar: 'الموبايل', en: 'Mobile' }), '<input class="input" id="f-phone" placeholder="0100 000 0000">') +
        '</div><div class="grid3">' +
        fld(L({ ar: 'الراتب الأساسي *', en: 'Basic salary *' }), '<input class="input" type="number" id="f-basic" value="9000">') +
        fld(L({ ar: 'البدلات', en: 'Allowances' }), '<input class="input" type="number" id="f-allow" value="1200">') +
        fld(L({ ar: 'التأمينات', en: 'Insurance' }), '<label class="switch" style="height:38px"><input type="checkbox" id="f-ins" checked><span>' + L({ ar: 'مُسجّل', en: 'Registered' }) + '</span></label>') +
        '</div>' +
        '<div id="f-err" class="err"></div></form>',
      footer: '<button class="btn left" data-close>' + L({ ar: 'إلغاء', en: 'Cancel' }) + '</button><button class="btn btn-primary" data-act="save-employee">' + icon('check') + L({ ar: 'حفظ الموظف', en: 'Save employee' }) + '</button>'
    });
  }

  function saveEmployee() {
    var name = document.getElementById('f-name').value.trim();
    var title = document.getElementById('f-title').value.trim();
    var basic = Number(document.getElementById('f-basic').value);
    var err = document.getElementById('f-err');
    if (!name || !title || !basic) {
      err.textContent = L({ ar: 'الاسم والوظيفة والراتب الأساسي مطلوبين.', en: 'Name, job title and basic salary are required.' });
      return;
    }
    var id = 'EMP-' + (1001 + DB.employees.length);
    var e = {
      id: id,
      name: { ar: name, en: (document.getElementById('f-nameen').value.trim() || name) },
      title: { ar: title, en: (S.lang === 'en' ? title : title) },
      dept: document.getElementById('f-dept').value,
      type: document.getElementById('f-type').value,
      hire: document.getElementById('f-hire').value || window.todayISO(),
      basic: basic,
      allow: Number(document.getElementById('f-allow').value) || 0,
      insured: document.getElementById('f-ins').checked,
      phone: document.getElementById('f-phone').value.trim() || '—',
      birth: '1998-01-01', gender: 'm', marital: 'single',
      email: (name.split(' ')[0] || 'new') + '.' + id.toLowerCase() + '@deltafoods.com.eg',
      nationalId: '2' + '98' + '0101' + '19' + String(20 + DB.employees.length).padStart(3, '0') + '4',
      address: L({ ar: 'طنطا، الغربية', en: 'Tanta, Gharbia' }),
      emergency: { ar: 'غير مسجّل', en: 'Not recorded' },
      bank: 'البنك الأهلي المصري',
      iban: 'EG0 0000 0000 0000 0000',
      leave: { annual: { total: 21, used: 0 }, sick: { total: 14, used: 0 }, casual: { total: 7, used: 0 } },
      status: 'active'
    };
    DB.employees.push(e);
    DB.byId[id] = e;
    DB.contracts.push({ id: 'CT-' + (4101 + DB.contracts.length), empId: id, type: e.type, start: e.hire, end: null, probationEnd: null, basic: e.basic, allow: e.allow, notice: 30, hours: 48, signed: true, annualDays: 21 });
    DB.documents.push({ id: 'DOC-' + (9000 + DB.documents.length), empId: id, kind: 'contract', title: { ar: 'عقد العمل', en: 'Employment contract' }, no: 'CT-' + (4101 + DB.contracts.length - 1), issued: e.hire, expires: null, status: 'valid', size: '—' });
    window.closeModal();
    S.payrollResult = null;
    window.go('employee', { empId: id });
    window.toast(L({ ar: 'تم إضافة ' + name + ' وتوليد عقده وملفه.', en: name + ' added with a contract and file.' }));
  }

  /* ---------------- leave modal ---------------- */
  function openLeaveModal() {
    var empOpts = DB.employees.map(function (e) { return '<option value="' + e.id + '">' + L(e.name) + ' — ' + L(DB.depts[e.dept]) + '</option>'; }).join('');
    var typeOpts = Object.keys(DB.leaveTypes).map(function (k) { return '<option value="' + k + '">' + L(DB.leaveTypes[k]) + '</option>'; }).join('');
    window.openModal({
      title: L({ ar: 'طلب إجازة جديد', en: 'New leave request' }),
      sub: L({ ar: 'يدخل قائمة المعلّقة ويستنى موافقة الموارد البشرية', en: 'It lands in the pending list and waits for HR approval' }),
      body: fld(L({ ar: 'الموظف', en: 'Employee' }), '<select class="input" id="lv-emp">' + empOpts + '</select>') +
        fld(L({ ar: 'نوع الإجازة', en: 'Leave type' }), '<select class="input" id="lv-type">' + typeOpts + '</select>') +
        '<div class="grid2">' + fld(L({ ar: 'من تاريخ', en: 'From' }), '<input class="input" type="date" id="lv-from" value="' + window.todayISO() + '">') +
        fld(L({ ar: 'إلى تاريخ', en: 'To' }), '<input class="input" type="date" id="lv-to" value="' + window.todayISO() + '">') + '</div>' +
        fld(L({ ar: 'ملاحظة', en: 'Note' }), '<input class="input" id="lv-note" placeholder="' + L({ ar: 'سبب الإجازة', en: 'Reason' }) + '">'),
      footer: '<button class="btn left" data-close>' + L({ ar: 'إلغاء', en: 'Cancel' }) + '</button><button class="btn btn-primary" data-act="save-leave">' + L({ ar: 'إرسال الطلب', en: 'Submit' }) + '</button>'
    });
  }

  function createLeave(empId, type, from, to, note) {
    var days = window.daysBetween(from, to);
    if (!empId || !from || !to || days < 1) return false;
    DB.leaves.unshift({
      id: 'LR-' + (2300 + DB.leaves.length), empId: empId, type: type, from: from, to: to, days: days,
      status: 'pending', submitted: window.todayISO(), note: { ar: note || 'بدون ملاحظة', en: note || 'No note' }
    });
    return true;
  }

  /* ---------------- contract ---------------- */
  var CLAUSES = [
    { ar: 'يلتزم الطرف الثاني بالعمل لدى الطرف الأول بوظيفة (' + '{job}' + ') بإدارة (' + '{dept}' + ')، ويلتزم بأداء المهام الموكلة إليه بأمانة وإخلاص وبذل العناية اللازمة.', en: 'The employee shall work for the company in the position of ({job}) within the ({dept}) department, performing the assigned duties faithfully and with due care.' },
    { ar: 'مدة العقد تبدأ من تاريخ ' + '{start}' + ' وتنتهي في ' + '{end}' + '، ويجوز تجديدها باتفاق الطرفين كتابةً قبل انتهائها.', en: 'The contract starts on {start} and ends on {end}; it may be renewed by written agreement before it expires.' },
    { ar: 'تكون فترة تجربة لمدة ثلاثة أشهر من تاريخ بدء العمل، ويجوز لأي من الطرفين إنهاء العقد خلالها دون إخطار أو تعويض.', en: 'A three-month probation period applies from the start date; either party may terminate during it without notice or compensation.' },
    { ar: 'الأجر الأساسي الشهري ' + '{basic}' + ' جنيهًا مصريًا، بالإضافة إلى بدلات شهرية ' + '{allow}' + ' جنيهًا، ويُصرف الأجر في نهاية كل شهر ميلادي.', en: 'The monthly basic salary is EGP {basic}, plus monthly allowances of EGP {allow}, payable at the end of each calendar month.' },
    { ar: 'ساعات العمل ' + '{hours}' + ' ساعة أسبوعيًا موزعة على أيام العمل، ولا يجوز تكليف الطرف الثاني بعمل إضافي إلا وفقًا لأحكام قانون العمل.', en: 'Working hours are {hours} per week across the working days; additional work is assigned only as permitted by the Labour Law.' },
    { ar: 'يستحق الطرف الثاني إجازة سنوية مدفوعة الأجر مقدارها ٢١ يومًا، وتُزاد وفقًا لسنوات الخدمة والقانون.', en: 'The employee is entitled to 21 days of paid annual leave, increased in line with length of service and the law.' },
    { ar: 'يلتزم الطرف الأول بتسجيل الطرف الثاني في التأمينات الاجتماعية، وبسداد حصته في الاشتراكات وفقًا للقانون.', en: 'The company shall register the employee with the social insurance authority and pay its share of contributions as required by law.' },
    { ar: 'يلتزم الطرف الثاني بالحفاظ على سرية بيانات الشركة والعملاء والموردين، ويظل هذا الالتزام قائمًا بعد انتهاء العقد.', en: 'The employee shall keep company, customer and supplier information confidential, and this obligation survives the end of the contract.' },
    { ar: 'يجوز لأي من الطرفين إنهاء العقد بإخطار كتابي مدته ' + '{notice}' + ' يومًا، أو بالتعويض المكافئ للأجر عن مدة الإخطار.', en: 'Either party may terminate by written notice of {notice} days, or by paying the equivalent wage for the notice period.' },
    { ar: 'يُعد هذا العقد مكمّلًا لأحكام قانون العمل المصري رقم ١٢ لسنة ٢٠٠٣ ولوائح الشركة الداخلية، وأي خلاف يُحال إلى مكتب العمل المختص.', en: 'This contract supplements the Egyptian Labour Law 12/2003 and the company bylaws; disputes go to the competent labour office.' }
  ];

  function fill(str, e, c) {
    return str.replace('{job}', L(e.title)).replace('{dept}', L(DB.depts[e.dept])).replace('{start}', window.dateFmt(c.start))
      .replace('{end}', c.end ? window.dateFmt(c.end) : L({ ar: 'غير محدد', en: 'open-ended' }))
      .replace('{basic}', window.num(c.basic)).replace('{allow}', window.num(c.allow))
      .replace('{hours}', c.hours).replace('{notice}', c.notice);
  }

  function openContract(empId) {
    var e = DB.byId[empId];
    var c = DB.contracts.filter(function (x) { return x.empId === empId; })[0];
    var co = DB.company;
    window.openModal({
      title: L({ ar: 'عقد عمل — ' + L(e.name), en: 'Employment contract — ' + L(e.name) }),
      sub: L({ ar: 'عقد رقم ' + c.id + ' · موقّع ومحفوظ', en: 'Contract ' + c.id + ' · signed and stored' }),
      size: 'lg',
      body: '<div class="paper" id="contract-paper">' +
        '<div class="paper-head"><div><b>' + L(co) + '</b><br>' + L({ ar: co.addrAr, en: co.addrEn }) + '<br>' + L({ ar: 'س.ت ' + co.crn + ' · ب.ض ' + co.taxId, en: 'CR ' + co.crn + ' · Tax ID ' + co.taxIdEn }) + '</div>' +
        '<div class="stamp">' + L({ ar: 'نسخة العقد', en: 'CONTRACT COPY' }) + '</div></div>' +
        '<h4>' + L({ ar: 'عقد عمل', en: 'Employment Contract' }) + '</h4>' +
        '<div class="paper-sub">' + L({ ar: 'مُبرم وفقًا لأحكام قانون العمل المصري رقم ١٢ لسنة ٢٠٠٣', en: 'Concluded under the Egyptian Labour Law No. 12 of 2003' }) + '</div>' +
        '<p><b>' + L({ ar: 'الطرف الأول:', en: 'First party:' }) + '</b> ' + L(co) + ' — ' + L({ ar: co.addrAr, en: co.addrEn }) + '، ويمثلها ' + L(co.hr) + ' (' + L(co.hrTitle) + ').</p>' +
        '<p><b>' + L({ ar: 'الطرف الثاني:', en: 'Second party:' }) + '</b> ' + L(e.name) + ' — ' + L({ ar: 'رقم قومي ', en: 'national ID ' }) + e.nationalId + ' — ' + e.address + '.</p>' +
        '<p>' + L({ ar: 'اتفق الطرفان على ما يلي:', en: 'The parties have agreed as follows:' }) + '</p><ol>' +
        CLAUSES.map(function (cl) { return '<li>' + fill(L(cl), e, c) + '</li>'; }).join('') +
        '</ol>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'عن الطرف الأول', en: 'For the company' }) + '<div class="line">' + L(co.hr) + ' — ' + L(co.hrTitle) + '</div></div>' +
        '<div class="sign">' + L({ ar: 'الطرف الثاني', en: 'Employee' }) + '<div class="line">' + L(e.name) + '</div></div></div>' +
        '<p class="t-xs" style="margin-top:16px;color:#6B7688">' + L({ ar: 'حُرّر هذا العقد من نسختين بيد كل طرف نسخة للعمل بها عند اللزوم.', en: 'Drawn in two originals, one held by each party.' }) + '</p>' +
        '</div>',
      footer: '<button class="btn left" data-act="export" data-what="contract">' + icon('download') + L({ ar: 'تنزيل', en: 'Download' }) + '</button>' +
        '<button class="btn" data-close>' + L({ ar: 'إغلاق', en: 'Close' }) + '</button>' +
        '<button class="btn btn-primary" data-act="print">' + icon('printer') + L({ ar: 'طباعة', en: 'Print' }) + '</button>'
    });
  }

  /* ---------------- document preview ---------------- */
  function openDoc(docId) {
    var d = DB.documents.filter(function (x) { return x.id === docId; })[0];
    if (!d) return;
    var e = DB.byId[d.empId];
    var co = DB.company;
    var body = '';
    var head = '<div class="paper-head"><div><b>' + L(co) + '</b><br>' + L({ ar: 'إدارة الموارد البشرية', en: 'Human Resources' }) + '</div><div class="stamp">' + L({ ar: 'مستند رسمي', en: 'OFFICIAL' }) + '</div></div>';

    if (d.kind === 'id') {
      body = '<div class="paper" style="padding:24px"><div style="display:flex;gap:18px;align-items:flex-start"><div style="width:96px;height:120px;border-radius:8px;background:#EEF2F6;display:grid;place-items:center;color:#8A94A6;font-size:11px;text-align:center">' + L({ ar: 'صورة شخصية', en: 'Photo' }) + '</div>' +
        '<div style="flex:1"><div class="t-xs t-muted">' + L({ ar: 'جمهورية مصر العربية — وزارة الداخلية', en: 'Arab Republic of Egypt — Ministry of Interior' }) + '</div>' +
        '<div class="t-strong" style="font-size:15px;margin:4px 0">' + L({ ar: 'بطاقة تحقيق الشخصية', en: 'National Identity Card' }) + '</div>' +
        '<dl class="def" style="margin-top:10px"><dt>' + L({ ar: 'الاسم', en: 'Name' }) + '</dt><dd>' + L(e.name) + '</dd>' +
        '<dt>' + L({ ar: 'الرقم القومي', en: 'ID number' }) + '</dt><dd class="mono">' + e.nationalId + '</dd>' +
        '<dt>' + L({ ar: 'العنوان', en: 'Address' }) + '</dt><dd>' + e.address + '</dd>' +
        '<dt>' + L({ ar: 'تاريخ الميلاد', en: 'Birth date' }) + '</dt><dd>' + window.dateFmt(e.birth) + '</dd>' +
        '<dt>' + L({ ar: 'جهة الإصدار', en: 'Issued by' }) + '</dt><dd>' + L({ ar: 'الأحوال المدنية — طنطا', en: 'Civil Registry — Tanta' }) + '</dd></dl></div></div></div>';
    } else if (d.kind === 'degree') {
      body = '<div class="paper" style="text-align:center;padding:40px 34px">' + head +
        '<div style="font-size:13px;color:#6B7688">' + L({ ar: 'جامعة طنطا', en: 'Tanta University' }) + '</div>' +
        '<h4 style="margin:10px 0 4px">' + L({ ar: 'شهادة إتمام الدراسة', en: 'Certificate of Graduation' }) + '</h4>' +
        '<p style="margin:14px 0">' + L({ ar: 'تشهد الجامعة بأن السيد/السيدة', en: 'The university certifies that' }) + ' <b>' + L(e.name) + '</b> ' +
        L({ ar: 'قد أتم بنجاح متطلبات درجة البكالوريوس في تخصص ', en: 'has successfully completed the requirements of the bachelor degree in ' }) + '<b>' + L(e.title) + '</b></p>' +
        '<p class="t-sm t-muted">' + L({ ar: 'بتقدير جيد جدًا — دفعة ', en: 'with grade Very Good — class of ' }) + d.issued.slice(0, 4) + '</p>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'عميد الكلية', en: 'Dean of faculty' }) + '<div class="line">' + L({ ar: 'أ.د. عمرو الشامي', en: 'Prof. Amr Elshamy' }) + '</div></div>' +
        '<div class="sign">' + L({ ar: 'رقم الشهادة', en: 'Certificate no.' }) + '<div class="line mono">' + d.no + '</div></div></div></div>';
    } else if (d.kind === 'insurance') {
      body = '<div class="paper">' + head +
        '<h4>' + L({ ar: 'شهادة اشتراك تأميني', en: 'Social insurance membership certificate' }) + '</h4>' +
        '<p>' + L({ ar: 'تشهد الهيئة القومية للتأمين الاجتماعي بأن الموظف/الموظفة ', en: 'The National Authority for Social Insurance certifies that ' }) + '<b>' + L(e.name) + '</b> ' +
        L({ ar: 'مُسجّل/ة تحت رقم تأميني ', en: 'is registered under insurance number ' }) + '<span class="mono">' + d.no + '</span> ' +
        L({ ar: 'اعتبارًا من ', en: 'effective ' }) + window.dateFmt(d.issued) + '.</p>' +
        '<dl class="def"><dt>' + L({ ar: 'أجر الاشتراك', en: 'Insurable wage' }) + '</dt><dd>' + window.egp(e.basic + e.allow) + '</dd>' +
        '<dt>' + L({ ar: 'حصة العامل', en: 'Employee share' }) + '</dt><dd>' + DB.settings.eeRate + '%</dd>' +
        '<dt>' + L({ ar: 'حصة صاحب العمل', en: 'Employer share' }) + '</dt><dd>' + DB.settings.erRate + '%</dd>' +
        '<dt>' + L({ ar: 'سارية حتى', en: 'Valid until' }) + '</dt><dd>' + window.dateFmt(d.expires) + '</dd></dl>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'مكتب تأمينات طنطا', en: 'Tanta insurance office' }) + '<div class="line">' + L({ ar: 'ختم الهيئة', en: 'Authority stamp' }) + '</div></div></div></div>';
    } else if (d.kind === 'health') {
      body = '<div class="paper">' + head +
        '<h4>' + L({ ar: 'شهادة صحية للعاملين بالغذاء', en: 'Food handler health certificate' }) + '</h4>' +
        '<p>' + L({ ar: 'تشهد مديرية الشؤون الصحية بالغربية بأن ', en: 'The Gharbia health directorate certifies that ' }) + '<b>' + L(e.name) + '</b> ' +
        L({ ar: 'قد أجريت له الفحوصات الطبية اللازمة للعمل في الصناعات الغذائية، وهو لائق صحيًا.', en: 'has passed the medical examinations required for food industry work and is medically fit.' }) + '</p>' +
        '<dl class="def"><dt>' + L({ ar: 'رقم الشهادة', en: 'Certificate no.' }) + '</dt><dd class="mono">' + d.no + '</dd>' +
        '<dt>' + L({ ar: 'تاريخ الإصدار', en: 'Issued' }) + '</dt><dd>' + window.dateFmt(d.issued) + '</dd>' +
        '<dt>' + L({ ar: 'تنتهي في', en: 'Expires' }) + '</dt><dd>' + window.dateFmt(d.expires) + '</dd></dl>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'مدير الشؤون الصحية', en: 'Health director' }) + '<div class="line">' + L({ ar: 'د. هالة منصور', en: 'Dr. Hala Mansour' }) + '</div></div></div></div>';
    } else if (d.kind === 'bank') {
      body = '<div class="paper">' + head +
        '<h4>' + L({ ar: 'إقرار بيانات حساب بنكي', en: 'Bank account details form' }) + '</h4>' +
        '<p>' + L({ ar: 'أقر أنا/', en: 'I, ' }) + '<b>' + L(e.name) + '</b> ' + L({ ar: 'بصحة البيانات التالية لتحويل المرتب:', en: 'confirm the following details for salary transfer:' }) + '</p>' +
        '<dl class="def"><dt>' + L({ ar: 'البنك', en: 'Bank' }) + '</dt><dd>' + e.bank + '</dd>' +
        '<dt>IBAN</dt><dd class="mono">' + e.iban + '</dd>' +
        '<dt>' + L({ ar: 'صاحب الحساب', en: 'Account holder' }) + '</dt><dd>' + L(e.name) + '</dd></dl>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'توقيع الموظف', en: 'Employee signature' }) + '<div class="line">' + L(e.name) + '</div></div></div></div>';
    } else {
      var c = DB.contracts.filter(function (x) { return x.empId === e.id; })[0];
      body = '<div class="paper">' + head +
        '<h4>' + L({ ar: 'ملخص عقد العمل', en: 'Employment contract summary' }) + '</h4>' +
        '<p>' + L({ ar: 'الموظف ', en: 'Employee ' }) + '<b>' + L(e.name) + '</b> — ' + L(e.title) + ' — ' + L(DB.depts[e.dept]) + '</p>' +
        '<dl class="def"><dt>' + L({ ar: 'رقم العقد', en: 'Contract no.' }) + '</dt><dd class="mono">' + d.no + '</dd>' +
        '<dt>' + L({ ar: 'تاريخ البدء', en: 'Start' }) + '</dt><dd>' + window.dateFmt(c.start) + '</dd>' +
        '<dt>' + L({ ar: 'الأساسي', en: 'Basic' }) + '</dt><dd>' + window.egp(c.basic) + '</dd>' +
        '<dt>' + L({ ar: 'البدلات', en: 'Allowances' }) + '</dt><dd>' + window.egp(c.allow) + '</dd></dl>' +
        '<p class="t-sm t-muted">' + L({ ar: 'النص الكامل للعقد متاح من تبويب «العقد» في ملف الموظف.', en: 'The full contract text is available from the Contract tab in the employee file.' }) + '</p>' +
        '<div class="paper-foot"><div class="sign">' + L({ ar: 'الموارد البشرية', en: 'Human resources' }) + '<div class="line">' + L(co.hr) + '</div></div></div></div>';
    }

    window.openModal({
      title: L(d.title),
      sub: L({ ar: 'الموظف: ' + L(e.name) + ' · رقم ' + d.no, en: 'Employee: ' + L(e.name) + ' · No. ' + d.no }),
      size: 'lg',
      body: '<div class="doc-preview">' + body + '</div>',
      footer: '<button class="btn left" data-act="export" data-what="doc">' + icon('download') + L({ ar: 'تنزيل نسخة', en: 'Download copy' }) + '</button><button class="btn" data-close>' + L({ ar: 'إغلاق', en: 'Close' }) + '</button><button class="btn btn-primary" data-act="print">' + icon('printer') + L({ ar: 'طباعة', en: 'Print' }) + '</button>'
    });
  }

  /* ---------------- payslip ---------------- */
  function openPayslip(empId, month) {
    var e = DB.byId[empId];
    var mk = month || S.payrollMonth || DB.monthKey(new Date());
    var p = window.calcPay(e, DB.settings);
    var co = DB.company;
    var rows = [
      [L({ ar: 'الراتب الأساسي', en: 'Basic salary' }), p.basic],
      [L({ ar: 'بدلات', en: 'Allowances' }), p.allow],
      [L({ ar: 'ساعات إضافية', en: 'Overtime' }), p.ot],
      [L({ ar: 'الإجمالي', en: 'Gross' }), p.gross],
      [L({ ar: 'تأمينات اجتماعية (حصة العامل)', en: 'Social insurance (employee)' }), -p.ee],
      [L({ ar: 'ضريبة المرتبات', en: 'Salary income tax' }), -p.tax],
      [L({ ar: 'أقساط وسلف', en: 'Loans and advances' }), -p.ded]
    ];
    window.openModal({
      title: L({ ar: 'كشف مرتب ' + window.monthLabel(mk), en: 'Payslip — ' + window.monthLabel(mk) }),
      sub: L(e.name) + ' · ' + e.id,
      size: 'lg',
      body: '<div class="payslip" id="payslip-paper">' +
        '<div class="payslip-h"><div><div class="ps-t">' + L(co) + '</div><div class="ps-s">' + L({ ar: 'كشف راتب شهر ', en: 'Payslip for ' }) + window.monthLabel(mk) + '</div></div>' +
        '<div style="text-align:end"><div class="ps-t">' + L(e.name) + '</div><div class="ps-s">' + L(e.title) + ' · ' + e.id + '</div></div></div>' +
        '<div class="ps-rows" style="grid-template-columns:1fr">' + rows.map(function (r) {
          var strong = r[0].indexOf(L({ ar: 'الإجمالي', en: 'Gross' })) === 0;
          return '<div class="ps-row"' + (strong ? ' style="background:#FAFBFC;font-weight:600"' : '') + '><span class="k">' + r[0] + '</span><span class="v"><span dir="ltr">' + (r[1] < 0 ? '−' : '') + window.num(Math.abs(r[1])) + '</span></span></div>';
        }).join('') +
        '<div class="ps-row"><span class="k">' + L({ ar: 'حصة الشركة في التأمينات', en: 'Employer insurance share' }) + '</span><span class="v"><span dir="ltr">' + window.num(p.er) + '</span></span></div>' +
        '<div class="ps-row"><span class="k">' + L({ ar: 'أجر الاشتراك التأميني', en: 'Insurable wage' }) + '</span><span class="v"><span dir="ltr">' + window.num(p.insBase) + '</span></span></div>' +
        '</div>' +
        '<div class="ps-total"><span>' + L({ ar: 'صافي المستحق', en: 'Net payable' }) + '</span><span class="num">' + window.egp(p.net) + '</span></div>' +
        '<div style="padding:12px 18px;font-size:11.5px;color:#6B7688">' + L({ ar: 'يُصرف على حساب ' + e.bank + ' — ' + e.iban, en: 'Paid to ' + e.bank + ' — ' + e.iban }) + '</div></div>',
      footer: '<button class="btn left" data-act="export" data-what="payslip">' + icon('download') + L({ ar: 'تنزيل', en: 'Download' }) + '</button><button class="btn" data-close>' + L({ ar: 'إغلاق', en: 'Close' }) + '</button><button class="btn btn-primary" data-act="print">' + icon('printer') + L({ ar: 'طباعة', en: 'Print' }) + '</button>'
    });
  }

  /* ---------------- CSV ---------------- */
  function csv(rows) {
    return rows.map(function (r) { return r.map(function (c) { var s = String(c == null ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(','); }).join('\r\n');
  }
  function download(name, rows) {
    var blob = new Blob(['\ufeff' + csv(rows)], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    window.toast(L({ ar: 'تم تنزيل الملف: ' + name, en: 'Downloaded: ' + name }));
  }

  function exportData(what) {
    var mk = S.payrollMonth || DB.monthKey(new Date());
    if (what === 'employees') {
      download('employees.csv', [['code', 'name', 'title', 'department', 'contract', 'hired', 'basic', 'allowances', 'gross']].concat(DB.employees.map(function (e) {
        return [e.id, L(e.name), L(e.title), L(DB.depts[e.dept]), L(DB.types[e.type]), e.hire, e.basic, e.allow, e.basic + e.allow];
      })));
    } else if (what === 'attendance') {
      var rows = [['date', 'employee', 'status', 'in', 'out']];
      Object.keys(DB.attendance).sort().forEach(function (k) {
        Object.keys(DB.attendance[k]).forEach(function (id) {
          var r = DB.attendance[k][id];
          rows.push([k, L(DB.byId[id].name), r.status, r.in || '', r.out || '']);
        });
      });
      download('attendance.csv', rows);
    } else if (what === 'payroll' || what === 'report-payroll') {
      var d = window.payrollFor(mk) || window.computePayroll(mk);
      download('payroll-' + mk + '.csv', [['code', 'employee', 'department', 'basic', 'allowances', 'overtime', 'gross', 'insurance', 'tax', 'deductions', 'net', 'employer_cost']].concat(d.rows.map(function (r) {
        return [r.emp.id, L(r.emp.name), L(DB.depts[r.emp.dept]), r.basic, r.allow, r.ot, r.gross, r.ee, r.tax, r.ded, r.net, r.cost];
      })));
    } else if (what === 'report-attendance') {
      download('attendance-report.csv', [['employee', 'department', 'days', 'present', 'late', 'absent', 'leave']].concat(DB.employees.map(function (e) {
        return [L(e.name), L(DB.depts[e.dept]), '', '', '', '', ''];
      })));
      window.toast(L({ ar: 'تم تنزيل تقرير الحضور', en: 'Attendance report downloaded' }));
    } else if (what === 'report-leave') {
      download('leave-report.csv', [['employee', 'annual_total', 'annual_used', 'annual_left', 'sick_used', 'casual_used']].concat(DB.employees.map(function (e) {
        return [L(e.name), e.leave.annual.total, e.leave.annual.used, e.leave.annual.total - e.leave.annual.used, e.leave.sick.used, e.leave.casual.used];
      })));
    } else if (what === 'documents') {
      download('documents.csv', [['employee', 'document', 'number', 'issued', 'expires', 'status']].concat(DB.documents.map(function (d) {
        return [L(DB.byId[d.empId].name), L(d.title), d.no, d.issued, d.expires || '', d.status];
      })));
    } else if (what === 'contracts') {
      download('contracts.csv', [['employee', 'contract', 'type', 'start', 'end', 'gross']].concat(DB.contracts.map(function (c) {
        return [L(DB.byId[c.empId].name), c.id, L(DB.types[c.type]), c.start, c.end || '', c.basic + c.allow];
      })));
    } else if (what === 'modules') {
      download('modules.csv', [['module', 'status']].concat(DB_MODULES_FOR_CSV()));
    } else {
      download('document.txt', [[L({ ar: 'نسخة تجريبية — يمكن تنزيل المستند الأصلي من النظام النهائي.', en: 'Demo build — the original document downloads from the production system.' })]]);
    }
    function DB_MODULES_FOR_CSV() {
      return ['Employees', 'Attendance', 'Leave', 'Contracts', 'Documents', 'Payroll', 'Reports'].map(function (m) { return [m, 'active']; });
    }
  }

  /* ---------------- actions ---------------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var emp = el.getAttribute('data-emp');

    if (act === 'add-employee') { openEmpModal(); return; }
    if (act === 'save-employee') { saveEmployee(); return; }
    if (act === 'new-leave') { openLeaveModal(); return; }
    if (act === 'submit-leave') {
      var ok = createLeave(document.getElementById('ql-emp').value, document.getElementById('ql-type').value, document.getElementById('ql-from').value, document.getElementById('ql-to').value, '');
      if (ok) { S.leaveTab = 'pending'; window.render(); window.toast(L({ ar: 'تم إرسال الطلب — ظاهر في قائمة المعلّقة.', en: 'Request submitted — it is in the pending list.' })); }
      return;
    }
    if (act === 'save-leave') {
      var ok2 = createLeave(document.getElementById('lv-emp').value, document.getElementById('lv-type').value, document.getElementById('lv-from').value, document.getElementById('lv-to').value, document.getElementById('lv-note').value);
      window.closeModal();
      if (ok2) { S.leaveTab = 'pending'; window.go('leave'); window.toast(L({ ar: 'تم إرسال طلب الإجازة.', en: 'Leave request submitted.' })); }
      return;
    }
    if (act === 'approve-leave' || act === 'reject-leave') {
      var l = DB.leaves.filter(function (x) { return x.id === id; })[0];
      if (!l) return;
      var e2 = DB.byId[l.empId];
      if (act === 'approve-leave') {
        var bal = e2.leave[l.type];
        if (bal && l.status === 'pending') bal.used = Math.min(bal.total, bal.used + l.days);
        l.status = 'approved'; l.decided = window.todayISO();
        window.toast(L({ ar: 'تم اعتماد إجازة ' + L(e2.name) + ' — الرصيد بقى ' + (bal ? bal.total - bal.used : '—') + ' يوم.', en: 'Approved ' + L(e2.name) + "'s leave — balance is now " + (bal ? bal.total - bal.used : '—') + ' days.' }));
      } else {
        l.status = 'rejected'; l.decided = window.todayISO();
        window.toast(L({ ar: 'تم رفض طلب ' + L(e2.name) + '.', en: 'Rejected ' + L(e2.name) + "'s request." }), 'warn');
      }
      window.render();
      return;
    }
    if (act === 'check-in' || act === 'check-out' || act === 'check-all') {
      var d = new Date();
      var t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      var day = DB.attendance[window.todayISO()] || (DB.attendance[window.todayISO()] = {});
      var lateLimit = 9 * 60 + DB.settings.graceMin;
      var nowMin = d.getHours() * 60 + d.getMinutes();
      if (act === 'check-in') {
        var rec = day[emp] || {};
        rec.in = t; rec.out = null;
        rec.status = nowMin > lateLimit ? 'late' : 'present';
        day[emp] = rec;
        window.toast(L({ ar: 'تم تسجيل حضور ' + L(DB.byId[emp].name) + ' الساعة ' + window.timeFmt(t) + (rec.status === 'late' ? ' — متأخر' : ''), en: 'Checked in ' + L(DB.byId[emp].name) + ' at ' + window.timeFmt(t) + (rec.status === 'late' ? ' — late' : '') }));
      } else if (act === 'check-out') {
        var rec2 = day[emp] || {};
        rec2.out = t;
        day[emp] = rec2;
        window.toast(L({ ar: 'تم تسجيل انصراف ' + L(DB.byId[emp].name) + ' الساعة ' + window.timeFmt(t), en: 'Checked out ' + L(DB.byId[emp].name) + ' at ' + window.timeFmt(t) }));
      } else {
        var n = 0;
        DB.employees.forEach(function (e) {
          var r = day[e.id];
          if (!r || r.status === 'pending' || r.status === 'absent') {
            day[e.id] = { in: t, out: null, status: nowMin > lateLimit ? 'late' : 'present' };
            n++;
          }
        });
        window.toast(L({ ar: 'تم تسجيل حضور ' + n + ' موظف.', en: 'Checked in ' + n + ' employees.' }));
      }
      window.render();
      return;
    }
    if (act === 'open-contract') { openContract(emp); return; }
    if (act === 'print-contract') { openContract(emp); setTimeout(function () { window.print(); }, 400); return; }
    if (act === 'open-doc') { openDoc(id); return; }
    if (act === 'payslip') { openPayslip(emp, el.getAttribute('data-month')); return; }
    if (act === 'run-payroll') {
      var mk = S.payrollMonth || DB.monthKey(new Date());
      S.payrollBusy = true;
      window.render();
      setTimeout(function () {
        S.payrollResult = window.computePayroll(mk);
        DB.payrollRuns[mk] = { month: mk, at: window.todayISO(), by: L(DB.company.hr), status: 'draft' };
        S.payrollBusy = false;
        S.reportMonth = mk;
        window.render();
        window.toast(L({ ar: 'تم تشغيل مرتب ' + window.monthLabel(mk) + ' — الصافي ' + window.egp(S.payrollResult.totals.net) + '. الأرقام اتحدّثت في التقارير.', en: 'Ran ' + window.monthLabel(mk) + ' payroll — net ' + window.egp(S.payrollResult.totals.net) + '. Reports are updated.' }));
      }, 750);
      return;
    }
    if (act === 'save-settings') {
      var s = collectSettings();
      DB.settings = s;
      S.settingsDraft = null;
      var mk2 = S.payrollMonth || DB.monthKey(new Date());
      if (DB.payrollRuns[mk2]) S.payrollResult = window.computePayroll(mk2);
      window.render();
      window.toast(L({ ar: 'تم حفظ الإعدادات — المرتبات والتقارير اتحسبت من جديد.', en: 'Settings saved — payroll and reports recalculated.' }));
      return;
    }
    if (act === 'reset-settings') { S.settingsDraft = null; DB.settings = window.DEFAULT_SETTINGS(); window.render(); window.toast(L({ ar: 'تمت استعادة القيم الافتراضية.', en: 'Defaults restored.' })); return; }
    if (act === 'add-bracket') {
      S.settingsDraft = collectSettings();
      S.settingsDraft.brackets.push({ upTo: null, rate: 0 });
      window.render(); return;
    }
    if (act === 'del-bracket') {
      S.settingsDraft = collectSettings();
      S.settingsDraft.brackets.splice(Number(el.getAttribute('data-i')), 1);
      window.render(); return;
    }
    if (act === 'add-module') {
      var mod = el.getAttribute('data-mod');
      var meta = (window.ADDONS || []).filter(function (m) { return m.k === mod; })[0];
      if (mod === 'penalties') {
        window.openModal({
          title: L({ ar: 'إضافة وحدة: الجزاءات والمكافآت', en: 'Add module: Penalties & bonuses' }),
          sub: L({ ar: 'ثلاث خطوات، وبعدها الوحدة شغالة على نفس بيانات الموظفين', en: 'Three steps, and the module runs on the same employee data' }),
          body: '<div class="stack">' +
            [['1', { ar: 'ملف الوحدة', en: 'Module file' }, { ar: 'شاشة الجزاءات ومنطقها في ملف مستقل.', en: 'The penalties screen and its logic in a separate file.' }],
             ['2', { ar: 'الربط بالمرتب', en: 'Payroll hook' }, { ar: 'سطر واحد في حساب المرتب يخصم الجزاء ويضيف المكافأة.', en: 'One line in the payroll calculation deducts penalties and adds bonuses.' }],
             ['3', { ar: 'القائمة والصلاحيات', en: 'Menu and permissions' }, { ar: 'تظهر في القائمة للموارد البشرية فقط.', en: 'Appears in the menu for HR only.' }]].map(function (x) {
              return '<div class="row" style="gap:12px;align-items:flex-start"><div class="kpi-ico">' + icon('checkCircle') + '</div><div><div class="t-strong t-sm">' + x[0] + '. ' + L(x[1]) + '</div><div class="t-sm t-muted">' + L(x[2]) + '</div></div></div>';
            }).join('') + '</div>',
          footer: '<button class="btn left" data-close>' + L({ ar: 'إلغاء', en: 'Cancel' }) + '</button><button class="btn btn-primary" data-act="confirm-module" data-mod="' + mod + '">' + icon('plus') + L({ ar: 'إضافة الوحدة الآن', en: 'Add the module now' }) + '</button>'
        });
      } else {
        window.toast(L({ ar: L(meta.ar) + ' جاهزة كعرض في النسخة الكاملة — الوحدة الجزاءات مضافة فعليًا هنا للتجربة.', en: L(meta.en) + ' is available in the full build — Penalties is added here for real so you can try it.' }), 'warn');
      }
      return;
    }
    if (act === 'confirm-module') {
      S.modules = S.modules || {};
      S.modules[el.getAttribute('data-mod')] = true;
      DB.penalties = DB.penalties || [
        { id: 'PN-1', empId: 'EMP-1019', kind: 'penalty', amount: 150, reason: { ar: 'تأخير متكرر', en: 'Repeated lateness' }, date: '2026-12-10' },
        { id: 'PN-2', empId: 'EMP-1006', kind: 'bonus', amount: 800, reason: { ar: 'إقفال الحسابات الشهرية قبل الموعد', en: 'Closed monthly accounts ahead of schedule' }, date: '2026-12-12' }
      ];
      window.closeModal();
      window.go('penalties');
      window.toast(L({ ar: 'تمت إضافة وحدة الجزاءات — ظهرت في القائمة، وبتنزل في المرتب.', en: 'Penalties module added — it is in the menu and flows into payroll.' }));
      return;
    }
    if (act === 'add-penalty') {
      var pe = document.getElementById('pn-emp').value;
      var kind = document.getElementById('pn-kind').value;
      var amount = Number(document.getElementById('pn-amount').value) || 0;
      var reason = document.getElementById('pn-reason').value || '—';
      DB.penalties = DB.penalties || [];
      DB.penalties.push({ id: 'PN-' + (DB.penalties.length + 1), empId: pe, kind: kind, amount: amount, reason: { ar: reason, en: reason }, date: window.todayISO() });
      S.payrollResult = null;
      window.render();
      window.toast(L({ ar: 'تم الحفظ — شغّل المرتب عشان تشوف الأثر على الصافي.', en: 'Saved — run payroll to see the effect on net pay.' }));
      return;
    }
    if (act === 'export') { exportData(el.getAttribute('data-what')); return; }
    if (act === 'print') { window.print(); return; }
    if (act === 'upload-doc') { window.toast(L({ ar: 'رفع المستندات متاح في النسخة الكاملة — الصفحة دي ديمو بدون خادم.', en: 'Uploads are part of the full build — this page is a serverless demo.' }), 'warn'); return; }
  });

  /* change + input handlers */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.getAttribute && t.getAttribute('data-att-date')) { S.attDate = t.value; window.render(); return; }
    if (t.getAttribute && t.getAttribute('data-payroll-month')) { S.payrollMonth = t.value; window.render(); return; }
    if (t.getAttribute && t.getAttribute('data-report-month')) { S.reportMonth = t.value; window.render(); return; }
    if (t.getAttribute && t.getAttribute('data-filter')) {
      var f = t.getAttribute('data-filter');
      if (f === 'dept') S.deptFilter = t.value; else S.typeFilter = t.value;
      window.render(); return;
    }
    if (t.closest && t.closest('[data-br]')) { return; }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'emp-search') {
      S.empQuery = t.value;
      var view = document.getElementById('view');
      view.innerHTML = window.Views.employees();
      var inp = document.getElementById('emp-search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      return;
    }
    if (t.id && /^st-|^f-|^ql-|^lv-|^pn-/.test(t.id)) { /* no live re-render */ }
  });

  function collectSettings() {
    var g = function (id, d) { var el = document.getElementById(id); return el ? Number(el.value) : d; };
    var base = JSON.parse(JSON.stringify(DB.settings));
    base.exemption = g('st-exemption', base.exemption);
    base.eeRate = g('st-ee', base.eeRate);
    base.erRate = g('st-er', base.erRate);
    base.insMin = g('st-min', base.insMin);
    base.insMax = g('st-max', base.insMax);
    base.dailyHours = g('st-hours', base.dailyHours);
    base.graceMin = g('st-grace', base.graceMin);
    base.otRate = g('st-ot', base.otRate);
    base.lateDeduct = g('st-late', base.lateDeduct);
    var cap = document.getElementById('st-cap');
    if (cap) base.capEnabled = cap.checked;
    document.querySelectorAll('[data-br]').forEach(function (inp) {
      var i = Number(inp.getAttribute('data-br'));
      var f = inp.getAttribute('data-f');
      if (!base.brackets[i]) return;
      if (f === 'rate') base.brackets[i].rate = Number(inp.value) || 0;
      else base.brackets[i].upTo = inp.value === '' ? null : Number(inp.value);
    });
    return base;
  }

  /* tabs / employee tabs */
  document.addEventListener('click', function (ev) {
    var t;
    if ((t = ev.target.closest('[data-emptab]'))) { S.empTab = t.getAttribute('data-emptab'); window.render(); return; }
    if ((t = ev.target.closest('[data-leave-tab]'))) { S.leaveTab = t.getAttribute('data-leave-tab'); window.render(); return; }
    if ((t = ev.target.closest('[data-report-tab]'))) { S.reportTab = t.getAttribute('data-report-tab'); window.render(); return; }
  });

  window.DEFAULT_SETTINGS = function () {
    return JSON.parse(JSON.stringify({
      exemption: 20000,
      brackets: [{ upTo: 40000, rate: 0 }, { upTo: 55000, rate: 10 }, { upTo: 70000, rate: 15 }, { upTo: 200000, rate: 20 }, { upTo: 400000, rate: 22.5 }, { upTo: 1200000, rate: 25 }, { upTo: null, rate: 27.5 }],
      eeRate: 11, erRate: 18.75, insMin: 2700, insMax: 16700, capEnabled: true,
      dailyHours: 8, workDays: 6, graceMin: 15, lateDeduct: 0.5, otRate: 1.5, autoInsurance: true
    }));
  };
})();
