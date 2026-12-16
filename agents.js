/* Systems & Integrations Command Center - agent logic
 * Pure functions, no DOM. Used by the dashboard (browser) and tests.js (node).
 * All data is fictional sample data. No real client information.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCAgents = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- MODULE 3: Prioritization agent ----------
   * Scores an issue 0-100 from business impact, time saved, cost and
   * implementation difficulty, then assigns a tier:
   *   Critical (>=75), High (>=55), Medium (>=35), Low (<35)
   * Inputs are 1-5 scales except costUsd (dollars) and difficulty (1=trivial,5=major).
   */
  function scoreIssue(issue) {
    var impact = clamp(issue.impact, 1, 5);          // business impact
    var timeSaved = clamp(issue.timeSaved, 1, 5);    // hours/week saved band
    var costUsd = Math.max(0, Number(issue.costUsd) || 0); // monthly cost of doing nothing
    var difficulty = clamp(issue.difficulty, 1, 5);  // implementation difficulty
    var costBand = costUsd === 0 ? 1 : costUsd < 100 ? 2 : costUsd < 500 ? 3 : costUsd < 2000 ? 4 : 5;
    var raw = impact * 0.4 + timeSaved * 0.25 + costBand * 0.25 + (6 - difficulty) * 0.1; // 1..5
    var score = Math.round(((raw - 1) / 4) * 100);
    var tier = score >= 75 ? 'Critical' : score >= 50 ? 'High' : score >= 30 ? 'Medium' : 'Low';
    var rationale =
      tier === 'Critical' ? 'Broken or actively costing money - fix first.' :
      tier === 'High' ? 'Significant time or money improvement - schedule this month.' :
      tier === 'Medium' ? 'Useful improvement - queue after high items.' :
      'Nice to have - revisit later.';
    return { score: score, tier: tier, rationale: rationale };
  }

  function prioritize(issues) {
    return issues.map(function (i) {
      var r = scoreIssue(i);
      var out = {};
      for (var k in i) out[k] = i[k];
      out.score = r.score; out.tier = r.tier; out.rationale = r.rationale;
      return out;
    }).sort(function (a, b) { return b.score - a.score; });
  }

  /* ---------- MODULE 4: Delegation planner agent ----------
   * Rule-based routing of a task to AI / part-time hire / owner.
   * Returns route, required skills, hour estimate band and whether owner
   * approval is needed. Rules are conservative: anything touching money,
   * credentials, client data or strategy routes to the owner.
   */
  var OWNER_SIGNALS = ['payment', 'invoice', 'refund', 'password', 'credential', 'bank', 'contract', 'hire', 'fire', 'pricing', 'strategy', 'approve', 'client data', 'patient', 'legal'];
  var AI_SIGNALS = ['report', 'summar', 'draft', 'template', 'reminder', 'data entry', 'format', 'checklist', 'monitor', 'alert', 'transcrib', 'first draft', 'document'];
  var HIRE_SKILLS = { ghl: 'GoHighLevel', zapier: 'Zapier/Make', zap: 'Zapier/Make', webhook: 'API/webhooks', api: 'API/webhooks', woocommerce: 'WooCommerce', shopify: 'Shopify', quickbooks: 'Accounting/QuickBooks', css: 'Front-end', html: 'Front-end', sms: 'GHL messaging', email: 'Email deliverability', dns: 'DNS/domains' };

  function routeTask(task) {
    var text = ((task.title || '') + ' ' + (task.instructions || '')).toLowerCase();
    var i, hits = [];
    for (i = 0; i < OWNER_SIGNALS.length; i++) if (text.indexOf(OWNER_SIGNALS[i]) !== -1) hits.push(OWNER_SIGNALS[i]);
    if (hits.length) {
      return { route: 'Owner', skills: ['Business decision'], hours: '0.5-1', approval: true,
               why: 'Touches money, access, client data or strategy (' + hits.slice(0, 3).join(', ') + ') - stays with the owner.' };
    }
    var skills = [];
    for (var key in HIRE_SKILLS) if (text.indexOf(key) !== -1 && skills.indexOf(HIRE_SKILLS[key]) === -1) skills.push(HIRE_SKILLS[key]);
    if (skills.length) {
      return { route: 'Part-time hire', skills: skills, hours: '2-6', approval: true,
               why: 'Needs hands-on platform work (' + skills.join(', ') + ') - delegate with a written task brief and acceptance criteria.' };
    }
    for (i = 0; i < AI_SIGNALS.length; i++) if (text.indexOf(AI_SIGNALS[i]) !== -1) {
      return { route: 'AI', skills: ['Prompting/review'], hours: '<0.5', approval: true,
               why: 'Repeatable knowledge work an AI can draft; a human reviews before anything is sent or published.' };
    }
    return { route: 'Part-time hire', skills: ['General technical VA'], hours: '1-3', approval: true,
             why: 'No owner-only or AI-ready signals found - delegable with clear instructions.' };
  }

  /* ---------- MODULE 9: Weekly report agent ----------
   * Builds the short weekly report from task state + hours logged.
   */
  function weeklyReport(tasks, hoursUsed, weekEnding) {
    var done = [], prog = [], blocked = [];
    tasks.forEach(function (t) {
      if (t.status === 'Done') done.push(t.title);
      else if (t.status === 'Blocked') blocked.push(t.title + (t.blocker ? ' - ' + t.blocker : ''));
      else if (t.status === 'In Progress') prog.push(t.title);
    });
    var decisions = tasks.filter(function (t) { return t.needsDecision; }).map(function (t) { return t.title; });
    var lines = [];
    lines.push('Weekly systems report - week ending ' + weekEnding);
    lines.push('');
    lines.push('Completed (' + done.length + '): ' + (done.length ? done.join('; ') : 'none'));
    lines.push('In progress (' + prog.length + '): ' + (prog.length ? prog.join('; ') : 'none'));
    lines.push('Blocked (' + blocked.length + '): ' + (blocked.length ? blocked.join('; ') : 'none'));
    lines.push('Decisions needed from owner (' + decisions.length + '): ' + (decisions.length ? decisions.join('; ') : 'none'));
    lines.push('Hours used: ' + hoursUsed);
    return lines.join('\n');
  }

  /* ---------- MODULE 5/6: Hiring builder ----------
   * Smallest-role recommendation from the routed task mix, plus a job
   * description and candidate scorecard weights.
   */
  function recommendRole(routedTasks) {
    var counts = { Owner: 0, AI: 0, 'Part-time hire': 0 };
    var skillCount = {};
    routedTasks.forEach(function (r) {
      counts[r.route] = (counts[r.route] || 0) + 1;
      (r.skills || []).forEach(function (s) { skillCount[s] = (skillCount[s] || 0) + 1; });
    });
    var topSkills = Object.keys(skillCount).sort(function (a, b) { return skillCount[b] - skillCount[a]; });
    var specific = topSkills.filter(function (s) { return s !== 'Business decision' && s !== 'General technical VA' && s !== 'Prompting/review'; });
    if (specific.length) topSkills = specific;
    topSkills = topSkills.slice(0, 4);
    var delegable = (counts['Part-time hire'] || 0);
    var hoursPerWeek = delegable <= 2 ? '3-5' : delegable <= 5 ? '5-10' : '10-15';
    var title = topSkills.some(function (s) { return s === 'GoHighLevel'; })
      ? 'Part-time Systems & Automation Integrator (GoHighLevel)'
      : 'Part-time Systems & Automation Integrator';
    return {
      title: title,
      hoursPerWeek: hoursPerWeek,
      topSkills: topSkills,
      rationale: delegable + ' delegable task(s) found; AI covers ' + (counts.AI || 0) + ' and ' + (counts.Owner || 0) + ' stay with the owner. Sized to the smallest practical engagement, not a full-time hire.',
      note: 'Starting hypothesis only - confirm against the real audit before posting.'
    };
  }

  var SCORECARD = [
    { area: 'Technical assessment', weight: 30, what: 'Completes the practical task correctly and explains the choices.' },
    { area: 'Troubleshooting scenario', weight: 25, what: 'Systematic diagnosis: reproduces, isolates, verifies the fix.' },
    { area: 'Systems walkthrough', weight: 20, what: 'Explains a real integration they built end to end, including failure handling.' },
    { area: 'Communication', weight: 15, what: 'Clear written updates, flags blockers early, no jargon hiding.' },
    { area: 'Ownership & reliability', weight: 10, what: 'References confirm independent delivery without micromanagement.' }
  ];
  function scoreCandidate(scores) { // scores: {area: 1-5}
    var total = 0, wsum = 0;
    SCORECARD.forEach(function (s) {
      var v = clamp(scores[s.area] || 0, 0, 5);
      total += v * s.weight; wsum += 5 * s.weight;
    });
    var pct = Math.round((total / wsum) * 100);
    return { percent: pct, verdict: pct >= 75 ? 'Strong - move to paid trial' : pct >= 55 ? 'Maybe - second interview' : 'Pass' };
  }

  /* ---------- Discovery walkthrough agent ----------
   * One question at a time; answers populate the system; assumptions labeled.
   */
  var DISCOVERY_STEPS = [
    { id: 'objective', q: 'What are we trying to accomplish?', type: 'choice',
      options: ['Fix existing systems', 'Automate repetitive work', 'Connect platforms and integrations', 'Delegate ongoing technical work', 'A combination of these'] },
    { id: 'platforms', q: 'List the platforms and tools the business uses (comma separated).', type: 'text' },
    { id: 'pains', q: 'What is broken, manual or annoying right now? (one per line)', type: 'text' },
    { id: 'time', q: 'How many hours per week can you personally spend on technical work?', type: 'choice', options: ['Under 2', '2-5', '5-10', '10+'] }
  ];

  function discoveryPopulate(answers) {
    var platforms = (answers.platforms || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (name) { return { name: name, purpose: 'To document', connectsTo: 'To document', owner: 'To document', problems: '', assumptions: 'Entered during discovery - details still to document.' }; });
    var issues = (answers.pains || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean)
      .map(function (p) { return { title: p, impact: 3, timeSaved: 3, costUsd: 0, difficulty: 3, assumptions: 'Impact/cost not yet estimated - default mid-scores, review before prioritizing.' }; });
    return {
      platforms: platforms,
      issues: prioritize(issues),
      timeBudget: answers.time || 'Not answered',
      objective: answers.objective || 'Not answered',
      assumptions: ['Scoring defaults are placeholders until real impact and cost numbers are entered.']
    };
  }

  function clamp(v, lo, hi) { v = Number(v) || lo; return Math.min(hi, Math.max(lo, v)); }

  /* ---------- Sample data (fictional business) ---------- */
  var SAMPLE = {
    business: 'Elevate Wellness Group (fictional sample business)',
    platforms: [
      { name: 'GoHighLevel', purpose: 'CRM, funnels, SMS/email campaigns, calendars', connectsTo: 'Make, Twilio, Meta lead ads, Zoho CRM', owner: 'Part-time integrator', problems: 'Two workflows double-send reminders when a lead is in both' },
      { name: 'Twilio', purpose: 'SMS delivery and appointment reminders', connectsTo: 'GoHighLevel via Make', owner: 'Part-time integrator', problems: 'No STOP-handling documentation' },
      { name: 'Zoho CRM + Books', purpose: 'Back-office records and invoicing', connectsTo: 'GoHighLevel via Make scenario', owner: 'Owner', problems: 'Duplicate contacts when both systems create records' },
      { name: 'Make', purpose: 'Integration scenarios between apps', connectsTo: 'GHL, Twilio, Zoho, Google Sheets, Slack', owner: 'Part-time integrator', problems: '3 scenarios erroring silently for two weeks' },
      { name: 'Meta Ads', purpose: 'Lead generation campaigns', connectsTo: 'GoHighLevel forms', owner: 'Owner', problems: '' },
      { name: 'Google Workspace', purpose: 'Email, docs, shared drive', connectsTo: 'Everything by hand', owner: 'Owner', problems: 'No organized SOP folder' },
      { name: 'Slack', purpose: 'Team communication', connectsTo: 'Make error alerts', owner: 'Everyone', problems: 'Error alerts go unread' }
    ],
    issues: [
      { title: 'Clients double-booked from two overlapping calendar workflows', impact: 5, timeSaved: 2, costUsd: 400, difficulty: 3, source: 'Front-desk complaints' },
      { title: 'Silent Make scenario errors for two weeks', impact: 4, timeSaved: 3, costUsd: 500, difficulty: 2, source: 'Scenario run history' },
      { title: 'Duplicate contacts across GHL and Zoho', impact: 4, timeSaved: 3, costUsd: 200, difficulty: 3, source: 'CRM spot check' },
      { title: 'Manual weekly booking summary in spreadsheets', impact: 2, timeSaved: 4, costUsd: 0, difficulty: 2, source: 'Owner interview' },
      { title: 'Cold leads never re-engaged after 30 days', impact: 3, timeSaved: 2, costUsd: 250, difficulty: 2, source: 'Pipeline review' },
      { title: 'No documented SOPs for appointment exceptions', impact: 2, timeSaved: 2, costUsd: 0, difficulty: 1, source: 'Owner interview' },
      { title: 'Welcome email sequence outdated branding', impact: 1, timeSaved: 1, costUsd: 0, difficulty: 2, source: 'Newsletter review' }
    ],
    tasks: [
      { title: 'Fix double-booking calendar workflow overlap', status: 'In Progress', assignee: 'Integrator', priority: 'Critical', due: 'Fri', needsDecision: false, blocker: '', objective: 'One booking per slot', outcome: 'Overlapping workflows merged with suppression', instructions: 'Audit the two calendar workflows, add suppression so a contact in one cannot trigger the other, retest with a test contact.', acceptance: 'Test booking triggers exactly one confirmation and one reminder series.' },
      { title: 'Resolve 3 erroring Make scenarios', status: 'In Progress', assignee: 'Integrator', priority: 'High', due: 'Fri', needsDecision: false, blocker: '', objective: 'All scenarios green', outcome: 'Zero silent errors for 7 days', instructions: 'Check run history, fix field mappings, route error alerts to #ops in Slack.', acceptance: '7 clean days in run history.' },
      { title: 'Decide GHL-Zoho dedupe rule', status: 'Blocked', assignee: 'Owner', priority: 'High', due: '-', needsDecision: true, blocker: 'Needs owner decision: which system owns the master record', objective: 'No duplicate contacts', outcome: 'One master system documented', instructions: 'Pick GHL or Zoho as master with bookkeeper; document sync direction.', acceptance: 'Decision recorded; sync direction configured.' },
      { title: 'Automate weekly booking summary', status: 'To Do', assignee: 'AI + Integrator', priority: 'Medium', due: 'Next week', needsDecision: false, blocker: '', objective: 'Replace manual spreadsheet', outcome: 'Auto email every Monday 8am', instructions: 'Pull GHL bookings + Meta spend, format summary, send to owner.', acceptance: 'Owner receives accurate summary two weeks running.' },
      { title: 'Write SOP: appointment exception handling', status: 'To Do', assignee: 'Integrator', priority: 'Medium', due: 'Next week', needsDecision: false, blocker: '', objective: 'Documented exceptions process', outcome: 'SOP in shared drive', instructions: 'Draft from template, owner reviews.', acceptance: 'Owner approves SOP; linked from inventory.' },
      { title: 'Archive stale lead lists', status: 'Done', assignee: 'Integrator', priority: 'Low', due: 'Done', needsDecision: false, blocker: '', objective: 'Clean CRM', outcome: 'Old lists archived', instructions: 'Archive pre-2024 lists.', acceptance: 'CRM list view clean.' }
    ],
    hoursUsed: 6.5,
    hoursBudget: 10
  };

  /* Central tracker for the 8-project Elevate Wellness Group portfolio build. */
  var PROGRAM = [
    { n: 1, title: 'GHL CRM & lead management', status: 'In build', testing: '42/42 engine checks passing (simulated)', docs: 'In progress', blocker: 'Needs a test GHL sub-account for the live portion' },
    { n: 2, title: 'Marketing funnel & appointment booking', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 3, title: 'GHL + Zoho CRM integration', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 4, title: 'AI-assisted lead qualification', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 5, title: 'Twilio SMS & appointment reminders', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 6, title: 'Client onboarding automation', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 7, title: 'Integration monitoring & error recovery', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' },
    { n: 8, title: 'Systems documentation & handover', status: 'Not started', testing: '-', docs: '-', blocker: 'Sequenced after Project 1' }
  ];

  return {
    scoreIssue: scoreIssue,
    prioritize: prioritize,
    routeTask: routeTask,
    weeklyReport: weeklyReport,
    recommendRole: recommendRole,
    SCORECARD: SCORECARD,
    scoreCandidate: scoreCandidate,
    DISCOVERY_STEPS: DISCOVERY_STEPS,
    discoveryPopulate: discoveryPopulate,
    SAMPLE: SAMPLE,
    PROGRAM: PROGRAM
  };
});
