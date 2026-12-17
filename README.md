# hr-system-demo

Interactive demo of an employee-affairs (HR) system for a small company on a local office network.
Arabic-first with an English toggle and full RTL. Runs entirely in the browser: no backend, no
database, no build step. Reloading the page resets the sample data.

**Live demo:** https://aelghandourcrabdo-debug.github.io/hr-system-demo/

## What is inside

| Screen | What it does |
| --- | --- |
| لوحة التحكم / Dashboard | Headcount, today's attendance, pending leave, current-month payroll, 7-day attendance chart, department split, contracts to watch, activity feed |
| الموظفون / Employees | Searchable employee list, add an employee (creates the file and contract), employee file with six tabs: profile, contract, documents, leave, attendance, pay |
| الحضور والانصراف / Attendance | Live clock, check-in / check-out per employee, late detection against the grace period, day picker for history |
| الإجازات / Leave | Balances, request form, approve or reject; approving deducts from the balance immediately |
| العقود / Contracts | Contract register with type, start, end, probation, full contract text (Arabic and English) with print |
| المستندات / Documents | Employee papers with issue and expiry dates, document previews (ID card, degree, insurance certificate, health certificate, bank form) |
| المرتبات / Payroll | Monthly run: basic + allowances + overtime, employee insurance, income tax, deductions, net and employer cost; payslip per employee |
| التقارير / Reports | Payroll by department, attendance compliance, leave balances, org structure; CSV export |
| الإعدادات واللوائح / Settings | Tax brackets, personal exemption, insurance rates and wage caps, work policies. Saving recalculates payroll and reports |
| وحدات النظام / Modules | The module map, plus a working example of adding a module (penalties & bonuses) that then appears in the menu and flows into payroll |

## Payroll rules

Every number is editable in **Settings**, so the client enters their own rates instead of accepting
hardcoded ones. The shipped defaults follow Egyptian rules and are labelled as defaults:

- Salary income tax brackets per Law 7/2024 (EGP 40,000 exempt band, then 10 / 15 / 20 / 22.5 / 25 / 27.5%)
  with the EGP 20,000 annual personal exemption.
- Social insurance at 11% employee and 18.75% employer, with a minimum and maximum insurable wage.
- Tax is computed annually on (gross − employee insurance − exemption), rounded down to the nearest
  EGP 10, then divided by 12.

These defaults are a starting point for the demo, not tax advice; the client confirms their own figures
with their accountant and types them in.

## Files

```
index.html    page shell
styles.css    design system, RTL/LTR, print styles
data.js       company, employees, contracts, documents, leave, attendance, settings
core.js       state, formatting, payroll maths, shell, routing
views*.js     screens (dashboard/employees, attendance/leave/contracts/documents, payroll/reports,
              settings/modules, modals and actions)
```

Plain ES5-style JavaScript with no dependencies other than Google Fonts. Adding a module means adding a
view file and one menu entry; the penalties module is the worked example.

## Source code

The full source is handed to the client on delivery, with no licence lock-in and no hidden parts.
