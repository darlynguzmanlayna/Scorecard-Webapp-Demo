// ============================================================================
// DEMO DATA — fictitious company, people and results for the portfolio demo
// ----------------------------------------------------------------------------
// Everything here is generated: names are random first/last name pairings,
// branches are made up, and every number is produced by a seeded random
// generator around each KPI's target. Dates are relative to "today", so the
// demo always shows the most recent ~12 months of weekly and monthly results.
// No real employee, customer or company data is included.
// ============================================================================
window.DEMO_SEED = function (put) {
  'use strict';

  // ---------- helpers ----------
  let s = 20261209;
  const rnd = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const between = (a, b) => a + (b - a) * rnd();
  const int = (a, b) => Math.floor(between(a, b + 1));
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = new Date();
  const nowIso = now.toISOString();
  const thisYear = now.getFullYear();
  const years = [thisYear - 1, thisYear];
  const ADMIN = 'demo.admin@example.com';

  // weeks (ISO keys) for the last ~13 months, oldest first, through the current week
  const weeks = [];
  for (let i = 56; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i * 7); const k = isoWeekKey(d); if (years.includes(+k.slice(0, 4)) && !weeks.includes(k)) weeks.push(k); }
  // months for the last 23 months through the current month
  const months = [];
  for (let i = 22; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); if (years.includes(d.getFullYear())) months.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`); }
  const weekDay = (wk, offset) => { const m = isoWeekMonday(wk); m.setDate(m.getDate() + offset); return ymd(m); };

  // ---------- people ----------
  const FIRST = ['Ava', 'Liam', 'Sofia', 'Noah', 'Mia', 'Ethan', 'Isabella', 'Lucas', 'Camila', 'Mason', 'Harper', 'Elijah', 'Aria', 'Logan', 'Layla', 'James', 'Chloe', 'Aiden', 'Nora', 'Caleb',
    'Zoe', 'Mateo', 'Lily', 'Wyatt', 'Hannah', 'Owen', 'Grace', 'Julian', 'Riley', 'Gabriel', 'Leah', 'Isaac', 'Stella', 'Adrian', 'Paisley', 'Miles', 'Naomi', 'Diego', 'Ruby', 'Ezra',
    'Elena', 'Jaxon', 'Maya', 'Roman', 'Alice', 'Theo', 'Valeria', 'Nolan', 'Quinn', 'Hudson', 'Ivy', 'Jonah', 'Sadie', 'Rowan', 'Eliana', 'Silas', 'Clara', 'Marcus', 'Daisy', 'Andre'];
  const LAST = ['Rivers', 'Calloway', 'Brennan', 'Okafor', 'Delgado', 'Whitfield', 'Nakamura', 'Ashford', 'Moreland', 'Vasquez', 'Holloway', 'Pruitt', 'Castellano', 'Fairbanks', 'Lindqvist',
    'Mercer', 'Sandoval', 'Kowalski', 'Thornton', 'Abernathy', 'Quintero', 'Hartley', 'Oyelaran', 'Prescott', 'Carrington', 'Ibarra', 'Langford', 'Mbeki', 'Ellison', 'Navarro', 'Stroud',
    'Winslow', 'Achebe', 'Galloway', 'Hendrix', 'Marchetti', 'Dunmore', 'Saldana', 'Whitaker', 'Crane', 'Bianchi', 'Lockhart', 'Moreno', 'Tran', 'Kessler', 'Oduya', 'Pemberton', 'Rourke'];
  const usedNames = new Set();
  const newName = () => { for (;;) { const n = pick(FIRST) + ' ' + pick(LAST); if (!usedNames.has(n)) { usedNames.add(n); return n; } } };
  const branches = SEED.branches.filter(b => b.id !== 'br-corp');
  const people = {}, skill = {}, trend = {}, hr = {};
  // Performance over time: each person has their own trajectory, plus a gentle company-wide improvement
  // after the scorecard rollout and a seasonal dip in the winter months.
  const perf = (pid, t, month) => skill[pid] * (1 + trend[pid] * t + 0.05 * t - 0.035 * Math.cos(((month || 1) - 7) / 12 * 2 * Math.PI)) * between(0.97, 1.03);
  const monthOfWeek = wk => isoWeekMonday(wk).getMonth() + 1;
  let eeidN = 1000;
  function addPerson(dept, role, branch, job, opts = {}) {
    const id = 'p' + (++eeidN);
    const name = newName();
    const hire = new Date(now); hire.setDate(hire.getDate() - int(opts.newHire ? 60 : 420, opts.newHire ? 200 : 2400));
    const p = { name, eeid: String(eeidN), dept, role, branch: branch.name, job, hireDate: ymd(hire), termDate: '', active: true,
      email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', source: 'manual', updatedAt: nowIso };
    if (opts.term) { const t = new Date(now); t.setDate(t.getDate() - opts.term); p.termDate = ymd(t); p.active = false; hr[id] = { termReason: pick(['Voluntary – new opportunity', 'Voluntary – relocation', 'Involuntary – attendance', 'Voluntary – returned to school']) }; }
    people[id] = p; skill[id] = between(0.86, 1.1); trend[id] = pick([-0.09, -0.04, 0, 0.03, 0.06, 0.1, 0.14]);
    return id;
  }
  const roster = { om: [], cl: [], cm: [], sm: [], rep: [], qa: [] };
  branches.forEach((b, bi) => {
    roster.om.push(addPerson('operations', 'r-om', b, 'Operations Manager'));
    for (let i = 0; i < 3; i++) roster.cl.push(addPerson('operations', 'r-cl', b, 'Crew Leader', { newHire: i === 2 && bi % 3 === 0 }));
    for (let i = 0; i < 6; i++) roster.cm.push(addPerson('operations', 'r-cm', b, 'Crew Member', { newHire: i === 5, term: i === 4 && bi % 3 === 1 ? int(20, 120) : 0 }));
    roster.sm.push(addPerson('sales', 'sm', b, 'Sales Manager'));
    for (let i = 0; i < 4; i++) roster.rep.push(addPerson('sales', 'rep', b, 'Sales Representative', { newHire: i === 3 && bi % 2 === 0, term: i === 2 && bi === 2 ? 75 : 0 }));
    roster.qa.push(addPerson('qa', 'qa', b, 'Quality Inspector'));
  });
  put('directory/all', { people });
  put('hr/all', { items: hr });

  // ---------- configuration (the same documents an admin sets up in the live app) ----------
  const clMetricDefaults = { rph: [36, 15], rpha: [90, 15], oer: [85, 15], per: [100, 15], sc: [1, 10], rod: [1, 15], dmg: [200, 15] };
  const metrics = [
    ...SEED.metrics.filter(m => !m.roleIds.includes('r-cl')),
    ...OPSJ_METRICS.map(m => ({ ...JSON.parse(JSON.stringify(m)), src: 'jobs', roleIds: ['r-cl'], weight: { cl: clMetricDefaults[m.calc][1] }, weeklyTarget: clMetricDefaults[m.calc][0], warnPct: 10 })),
  ];
  // KPIs are listed from most to least important (highest scorecard weight first)
  const byWeight = list => list.map((k, i) => ({ k, i })).sort((x, y) => (Object.values(y.k.weight || {}).concat(+y.k.weight || 0).reduce((m, v) => Math.max(m, +v || 0), 0) - Object.values(x.k.weight || {}).concat(+x.k.weight || 0).reduce((m, v) => Math.max(m, +v || 0), 0)) || x.i - y.i).map(x => x.k);
  metrics.splice(0, metrics.length, ...byWeight(metrics));
  const repKpis = JSON.parse(JSON.stringify(SALES_REP_KPIS));
  if (!repKpis.some(k => k.key === 'av')) repKpis.push({ key: 'av', label: 'Avg Sale $', desc: 'Total sales ÷ contracts signed', weight: 0, target: 0, dir: 'higher',
    targetFormula: { on: true, num: { src: 'fixed', value: 150000 }, den: { src: 'headcount', dept: 'sales', role: 'rep', scope: 'branch' }, mult: 1 } });
  put('config/settings', { seeded: true, version: APP_VERSION, company: 'Demo Company', peopleMode: true, createdAt: nowIso });
  put('config/branches', { items: SEED.branches });
  put('config/roles', { items: SEED.roles, seeded: ['v9-roles'], deptNames: {}, customDepts: [], roleLabels: {} });
  put('config/metrics', { items: metrics });
  put('config/kpis', { sm: byWeight(SALES_SM_KPIS), rep: byWeight(repKpis), qa: byWeight(QA_KPIS), pm: byWeight(SALES_PM_KPIS), bands: { green: 8, yellow: 6.5 }, migr: { avgSale: true, clJobs: true, clDmg: true, clDmg2: true } });
  put('config/cadence', DEFAULT_CADENCE);
  put('config/ukgImports', { last: { at: nowIso, by: ADMIN, file: 'Employee_Details_DEMO.csv', rows: Object.keys(people).length } });
  put('meta/ping', { at: Date.now(), by: ADMIN });

  // ---------- score records: one document per person per year ----------
  const scoreDocs = {};
  const scoreDoc = (pid, year) => {
    const p = people[pid]; const id = `${pid}__${year}`;
    return scoreDocs[id] || (scoreDocs[id] = { personId: pid, year, dept: p.dept, branch: p.branch, role: hcRoleOf(p) });
  };
  const employedOn = (p, dateStr) => dateStr >= p.hireDate && (!p.termDate || dateStr <= p.termDate);
  const by = ADMIN;

  // Operations (Ops Manager + Crew Member KPIs entered weekly)
  const opsValue = (m, sk) => {
    const t = +m.weeklyTarget || 1;
    let v = m.dir === 'lower' ? t * between(0.65, 1.35) / sk : t * between(0.78, 1.18) * sk;
    if (m.unit === '%') v = Math.min(v, 100);
    if (m.unit === 'pts') v = Math.min(10, Math.max(1, Math.round(v)));
    else if (m.unit === 'drivers' || m.unit === 'calls' || m.unit === 'days') v = Math.max(0, Math.round(v));
    else v = r1(v);
    return v;
  };
  [...roster.om, ...roster.cm].forEach(pid => {
    const p = people[pid];
    const ms = SEED.metrics.filter(m => m.roleIds.includes(p.role));
    weeks.forEach((wk, wi) => {
      if (!employedOn(p, weekDay(wk, 6)) && !employedOn(p, weekDay(wk, 0))) return;
      const sk = perf(pid, wi / (weeks.length - 1), monthOfWeek(wk));
      const vals = {}; ms.forEach(m => { vals[m.id] = opsValue(m, sk); });
      (scoreDoc(pid, +wk.slice(0, 4)).ops = scoreDoc(pid, +wk.slice(0, 4)).ops || {})[wk] = { vals, span: 1, by, at: nowIso };
    });
  });
  // QA weekly 1–10 scores
  roster.qa.forEach(pid => {
    const p = people[pid];
    weeks.forEach((wk, wi) => {
      if (!employedOn(p, weekDay(wk, 6))) return;
      const sk = perf(pid, wi / (weeks.length - 1), monthOfWeek(wk));
      const vals = {}; QA_KPIS.forEach(k => { vals[k.key] = Math.max(4, Math.min(10, Math.round((+k.target || 8) * between(0.84, 1.18) * sk))); });
      (scoreDoc(pid, +wk.slice(0, 4)).qa = scoreDoc(pid, +wk.slice(0, 4)).qa || {})[wk] = { vals, span: 1, by, at: nowIso };
    });
  });
  // Sales reps monthly results
  roster.rep.forEach(pid => {
    const p = people[pid];
    months.forEach((mo, i) => {
      if (mo + '-28' < p.hireDate || (p.termDate && mo + '-01' > p.termDate)) return;
      const season = 1 + 0.18 * Math.sin((+mo.slice(5) - 3) / 12 * 2 * Math.PI);
      const partial = 1; // the current month is shown at a full-month pace so it compares fairly with goals
      const sk = perf(pid, i / (months.length - 1), +mo.slice(5));
      const le = Math.max(3, Math.round(between(20, 32) * season * partial));
      const co = Math.max(1, Math.round(le * between(0.27, 0.41) * sk));
      const sa = Math.round(co * between(11500, 16500) * sk / 10) * 10;
      const re = Math.max(0, Math.round(between(3, 7.5) * sk * partial));
      (scoreDoc(pid, +mo.slice(0, 4)).sales = scoreDoc(pid, +mo.slice(0, 4)).sales || {})[mo] = { co, le, sa, re, role: 'rep', by, at: nowIso };
    });
  });
  // Sales managers monthly 1–10 scores
  roster.sm.forEach(pid => {
    months.forEach((mo, i) => {
      const sk = perf(pid, i / (months.length - 1), +mo.slice(5));
      const vals = {}; SALES_SM_KPIS.forEach(k => { vals[k.key] = Math.max(4, Math.min(10, Math.round((+k.target || 7) * between(0.88, 1.22) * sk))); });
      (scoreDoc(pid, +mo.slice(0, 4)).sm = scoreDoc(pid, +mo.slice(0, 4)).sm || {})[mo] = { vals, by, at: nowIso };
    });
  });
  Object.entries(scoreDocs).forEach(([id, d]) => put('scores/' + id, d));

  // ---------- crew leader job data (closed jobs, service calls, labor cost per pay period) ----------
  const ojIdx = {}, labor = {};
  let jobN = 50000;
  roster.cl.forEach(pid => {
    const p = people[pid]; const byYear = {}, scByYear = {};
    weeks.forEach((wk, wi) => {
      if (!employedOn(p, weekDay(wk, 4))) return;
      const yr = +wk.slice(0, 4);
      const sk = perf(pid, wi / (weeks.length - 1), monthOfWeek(wk));
      const n = int(1, 4);
      for (let i = 0; i < n; i++) {
        const dt = weekDay(wk, int(0, 5)); if (dt > ymd(now)) continue;
        const eh = int(16, 90), ph = Math.round(eh * between(0.95, 1.1)), ah = Math.round(eh * between(0.9, 1.25) / sk);
        const lb = Math.round(ah * between(31, 43) * sk), la = Math.round(lb * between(2.3, 2.7));
        const job = { dt, br: p.branch, brr: p.branch, nm: 'Job ' + (++jobN) + ' – ' + pick(LAST) + ' residence', eh, ph, ah, lb, la, px: rnd() < 0.08 ? int(80, 900) : 0, dv: rnd() < 0.7 ? 0 : int(-1, 3) };
        ((byYear[yr] = byYear[yr] || {}))['J' + jobN] = job;
      }
      (scByYear[yr] = scByYear[yr] || {})[wk] = rnd() < 0.3 ? int(1, 2) : 0;
    });
    Object.entries(byYear).forEach(([yr, jobs]) => {
      const did = opsjDocId(p.eeid, +yr);
      put('opsjobs/' + did, { payroll: p.eeid, personId: pid, dept: 'operations', branch: p.branch, role: 'r-cl', year: +yr, jobs });
      ojIdx[did] = { payroll: p.eeid, personId: pid, year: +yr, n: Object.keys(jobs).length };
    });
    Object.entries(scByYear).forEach(([yr, wks]) => put(`opsjobs/s_${docKey(p.eeid)}__${yr}`, { payroll: p.eeid, personId: pid, dept: 'operations', branch: p.branch, role: 'r-cl', year: +yr, weeks: wks }));
  });
  branches.forEach(b => {
    const base = between(27, 33); labor[b.name] = {};
    weeks.forEach(wk => { const pp = opsjPayPeriodFor(weekDay(wk, 0)); if (pp && !labor[b.name][pp.start] && pp.end <= ymd(now)) { const hrs = int(1400, 2600); labor[b.name][pp.start] = { hrs, cost: Math.round(hrs * base * between(0.96, 1.05)) }; } });
  });
  put('opsjobs/_config', { settings: {}, docs: ojIdx, labor, tset: { ...OPSJ_TSET_DEFAULT } });

  // ---------- estimates (sold and lost client estimates by branch and month) ----------
  const estIdx = {};
  const branchMult = Object.fromEntries(branches.map(b => [b.name, between(1.9, 2.35)]));
  let estN = 90000;
  months.slice(-12).forEach((mo, mi, arr) => {
    branches.forEach(b => {
      const jobs = {};
      const reps = roster.rep.filter(id => people[id].branch === b.name), cls = roster.cl.filter(id => people[id].branch === b.name);
      const count = Math.round(int(14, 26) * (mi === arr.length - 1 ? Math.max(0.3, now.getDate() / 30) : 1));
      for (let i = 0; i < count; i++) {
        const st = rnd() < 0.42 ? 'S' : 'L';
        const lastDay = mi === arr.length - 1 ? Math.max(1, now.getDate()) : 28;
        const dt = `${mo}-${pad(int(1, lastDay))}`;
        const subOnly = rnd() < 0.1;
        const pf = rnd() < 0.35 ? 1.03 : 1, dc = rnd() < 0.5 ? pick([3, 5, 5, 7, 10]) : 0;
        const j = { st, dt, nm: 'Estimate ' + (++estN), sp: people[pick(reps)].name, cl: people[pick(cls)].name, cr: `${mo}-01`, brr: b.name, stx: st === 'S' ? 'Sold' : 'Lost', dtr: dt, pf, dc };
        if (subOnly) { j.p = 0; j.sub = int(1200, 6500); j.subm = r2(between(1.25, 1.6)); j.y = Math.round(j.sub * j.subm * pf * (1 - dc / 100)); }
        else {
          j.mj = int(900, 7200); j.gas = int(40, 260); j.ml = j.mj + j.gas;
          j.lj = int(1100, 8200); j.bl = int(80, 650); j.lo = j.lj + j.bl;
          j.p = j.ml + j.lo; j.q = r2(branchMult[b.name] * between(0.92, 1.08));
          j.y = Math.round(j.p * j.q * pf * (1 - dc / 100));
          if (rnd() < 0.08) { j.sub = int(400, 2500); j.subm = r2(between(1.25, 1.5)); j.y += Math.round(j.sub * j.subm); }
        }
        j.tax = Math.round(j.y * 0.0825); j.yt = j.y + j.tax;
        jobs['E' + estN] = j;
      }
      const did = estDocId(mo, b.name);
      put('estimates/' + did, { branch: b.name, month: mo, jobs });
      estIdx[did] = { branch: b.name, month: mo, n: Object.keys(jobs).length };
    });
  });
  put('estimates/_config', { kpis: JSON.parse(JSON.stringify(EST_DEFAULT_KPIS)), settings: { ...EST_DEFAULT_SETTINGS, kpiAdded: [...EST_NEW_KPIS] }, docs: estIdx });

  // ---------- action plans (grouped by location) ----------
  const TODO_TEXT = {
    operations: [
      ['Cut overtime on weekend crews', 'Overtime % has been over the 10% goal for three weeks. Shift two jobs to weekdays and review crew schedules every Friday.'],
      ['Ride-along coaching for new crew members', 'Pair each new crew member with a crew leader for two jobs. Check appearance/readiness and timecards after each job.'],
      ['Repair two vacuums before peak season', 'Operational vacuum % is below 90%. Get quotes, schedule repairs and track downtime on the equipment log.'],
      ['Same-day daily logs', 'Daily logs completed dropped below 95%. Add a 4:30 pm reminder and review missing logs in Monday huddle.'],
      ['Plan job hours with the estimator', 'Planning efficiency under 90% on large jobs. Walk through planned hours with the estimator before each job starts.'],
      ['Driver certification for two crew members', 'Only four qualified drivers at this location. Schedule the certification course and road test this month.'],
      ['Reduce indirect labor on rain days', 'Indirect hours spike on weather days. Build a list of shop and training tasks so rain days stay productive.'],
      ['PPE audit and replacement order', 'Quarterly PPE check: replace worn respirators and suits, update the sign-off sheet for every crew member.'],
      ['Review timecard corrections with the crew', 'Timecard accuracy is 91%. Go over the three most common corrections and re-share the clock-in steps.'],
      ['Lower job damage costs', 'Two damage claims this month. Review the job-site protection checklist with every crew leader.'],
    ],
    sales: [
      ['Weekly pipeline review with each rep', 'Fifteen-minute 1:1 every Monday: open estimates, follow-up dates and next steps logged in the CRM.'],
      ['Follow up on lost estimates from last month', 'Call back every lost estimate over $10k to learn why and offer a revised option where it makes sense.'],
      ['Closing conversation role-play', 'Closing ratio is under 35%. Practice objection handling in Thursday team meetings for four weeks.'],
      ['Ask every closed customer for a review', 'Reviews per month below goal. Send the review link at job completion and follow up after three days.'],
      ['Shadow the top closer on three inspections', 'Newer reps shadow the strongest closer to see how the inspection is presented and priced.'],
      ['Raise average ticket on bundled services', 'Average sale is behind target. Present the bundled option on every inspection over 1,500 sq ft.'],
      ['Speed up estimate turnaround', 'Send every estimate within 24 hours of the inspection; track turnaround in the weekly pipeline review.'],
    ],
    qa: [
      ['Photo checklist for every final inspection', 'Documentation scores are uneven. Use the standard 12-photo checklist before closing any inspection.'],
      ['Close out open corrections within 48 hours', 'Open QA corrections are aging. Review the list daily with crew leaders until it is under five items.'],
      ['Calibrate scoring with other inspectors', 'Monthly calibration: two inspectors score the same job and compare results to keep scoring consistent.'],
      ['Safety walk on three active jobs', 'Spot-check PPE use and site safety on three jobs per week and share findings with the ops manager.'],
    ],
  };
  const pools = Object.fromEntries(Object.entries(TODO_TEXT).map(([k, v]) => [k, v.slice().sort(() => rnd() - 0.5)]));
  const nextTodo = dept => { const p = pools[dept]; const item = p.shift(); p.push(item); return item; };
  const todos = {};
  let tN = 0;
  branches.forEach(b => {
    const items = {};
    const opsPeople = Object.keys(people).filter(id => people[id].branch === b.name && people[id].dept === 'operations' && people[id].active);
    [['operations', 2], ['sales', 1], ['qa', rnd() < 0.6 ? 1 : 0]].forEach(([dept, n]) => {
      for (let i = 0; i < n; i++) {
        const id = 'todo_demo_' + (++tN);
        const [title, notes] = nextTodo(dept);
        const status = pick(['open', 'open', 'in_progress', 'in_progress', 'in_progress', 'completed']);
        const due = new Date(now); due.setDate(due.getDate() + (status === 'completed' ? int(-20, -2) : rnd() < 0.2 ? int(-6, -1) : int(3, 40)));
        const created = new Date(now); created.setDate(created.getDate() - int(5, 60));
        const emp = dept === 'operations' && rnd() < 0.7 ? pick(opsPeople) : '';
        items[id] = { id, dept, title, status, priority: pick(['high', 'medium', 'medium', 'low']),
          branchId: b.id, roleId: emp ? people[emp].role : '', employeeId: emp, dueDate: ymd(due),
          notes, createdAt: created.toISOString(), updatedAt: nowIso, createdBy: ADMIN };
      }
    });
    todos[b.name] = items;
  });
  Object.entries(todos).forEach(([br, items]) => put('todos/' + br, { items }));

  // ---------- user access, visitors and the audit log ----------
  const users = [
    { email: 'regional.manager@example.com', name: 'Regional Manager (demo)', level: 'admin', depts: ['*'], branches: ['*'], entryScope: 'team' },
    { email: 'sales.manager@example.com', name: 'Sales Manager (demo)', level: 'entry', depts: ['sales'], branches: [branches[0].name], entryScope: 'team' },
    { email: 'ops.manager@example.com', name: 'Ops Manager (demo)', level: 'entry', depts: ['operations'], branches: [branches[1].name, branches[2].name], entryScope: 'team' },
    { email: 'qa.lead@example.com', name: 'QA Lead (demo)', level: 'entry', depts: ['qa'], branches: ['*'], entryScope: 'team' },
    { email: 'finance.viewer@example.com', name: 'Finance Viewer (demo)', level: 'view', depts: ['*'], branches: ['*'], entryScope: 'self', estimates: true },
  ];
  users.forEach(u => {
    const { email, name, ...rec } = u;
    put('access/' + email, { ...rec, email, name, roles: [], people: [], person: '', updatedAt: nowIso, by: ADMIN });
    const seen = new Date(now); seen.setDate(seen.getDate() - int(0, 9));
    put('visitors/' + email, { email, name, lastSeen: seen.toISOString() });
  });
  put('visitors/new.hire@example.com', { email: 'new.hire@example.com', name: 'New Hire (demo, waiting for access)', lastSeen: nowIso });

  const sampleIds = Object.keys(people);
  const auditDays = {};
  for (let i = 0; i < 18; i++) {
    const at = new Date(now); at.setDate(at.getDate() - int(0, 25)); at.setHours(int(8, 17), int(0, 59));
    const pid = pick(sampleIds); const p = people[pid];
    const kind = pick(['people', 'people', 'metrics', 'access', 'locations']);
    const e = kind === 'people'
      ? { action: 'Changed', cat: 'people', tab: 'Administration · Employees', what: 'Employee profile', emp: p.name, path: 'people/' + pid, before: 'job: Crew Member', after: 'job: ' + p.job }
      : kind === 'metrics'
        ? { action: 'Changed', cat: 'metrics', tab: 'Administration · Metrics', what: 'Metric targets', emp: '', path: 'config/metrics', before: 'Overtime % target: 12', after: 'Overtime % target: 10' }
        : kind === 'access'
          ? { action: 'Changed', cat: 'access', tab: 'Administration · Users', what: 'User access', emp: '', path: 'access_users/' + users[i % users.length].email, before: 'level: view', after: 'level: ' + users[i % users.length].level }
          : { action: 'Changed', cat: 'locations', tab: 'Administration · Locations', what: 'Locations', emp: '', path: 'config/branches', before: 'color: #64748b', after: 'color: ' + branches[i % branches.length].color };
    const day = ymd(at);
    ((auditDays[day] = auditDays[day] || {}))['demo' + i] = JSON.stringify({ at: at.toISOString(), by: pick([ADMIN, 'regional.manager@example.com']), ...e });
  }
  Object.entries(auditDays).forEach(([day, e]) => put(`audit/${day}__${ADMIN}`, { day, by: ADMIN, e }));
};
