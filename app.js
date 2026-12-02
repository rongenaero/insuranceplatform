/*
 * GA Insurance Claims — clickable mockup
 * Plain JavaScript, no build step, no dependencies. All data is sample data held in memory;
 * refreshing the page resets it.
 *
 * Stages (non-IFFCO insurance claims only):
 *   Request for insurance -> Survey -> Approval -> Repair -> Final invoice -> Settlement
 * A claim enters at "Request for insurance" when support moves a Pegasus ticket to insurance.
 */
'use strict';

/* ------------------------------------------------------------------ */
/*  Constants & sample data                                            */
/* ------------------------------------------------------------------ */
var ST = ['Request for insurance','Survey','Approval','Repair','Final invoice','Settlement'];
var OWN = ['ITGI','ITGI','ITGI','GA','GA','ITGI'];
var DOCS = [
  ['cust','Customer details','auto'],['rca','Crash / incident RCA','auto'],['logs','Flight logs & media','auto'],
  ['est','Repair estimate / proforma invoice','GA',1],['lic','Pilot licence','GA',1],['form','Claim intimation form','GA',1],['policy','Policy copy','GA',0],
  ['survey','Survey report','ITGI'],['approval','Approval letter','ITGI'],['invoice','Final invoice','GA']
];
var EXTRA = DOCS.filter(function (d) { return d[2] === 'GA' && d[3] !== undefined; });
var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var PRIOR = [['Jun 2026 · Crash · ₹41,200','Paid · 46d',1],['Feb 2026 · Arm broken · ₹6,300','Rejected',0],['Oct 2025 · Crash · ₹58,900','Paid · 61d',1]];
function dstr(ago) { var d = new Date(2026, 11, 2); d.setDate(d.getDate() - ago); return d.getDate() + ' ' + MON[d.getMonth()]; }
function inr(n) { return n == null ? '—' : '₹' + Number(n).toLocaleString('en-IN'); }
function sysEv(text, when) { return { who: 'System', side: 'SYS', text: text, when: when }; }
function dname(k) { return DOCS.filter(function (d) { return d[0] === k; })[0][1]; }

function seed() {
  var base = [
    { id:'CLM-0402', t:'18102', drone:'K1i00089', uin:'UA00DRYD0TC', cust:'AGRIOWN', pilot:'Priya Devi', place:'Bidar, Karnataka', pol:'O0740330', stage:0, age:21, inStage:4, amt:46012, hist:0, finding:'Drone error', rca:'RC display found damaged after a field visit; drone lost link and made a hard landing.', logs:'Crash log (.bin) · 4 photos', missing:['lic'], query:'Pilot licence missing' },
    { id:'CLM-0399', t:'18077', drone:'K1i00140', uin:'UA00EV9D0TC', cust:'BASF India Ltd', pilot:'Kewal Bharate', place:'Solapur, Maharashtra', pol:'O0740550', stage:0, age:9, inStage:9, amt:28940, hist:1, finding:'Drone error', rca:'GPS glitch during auto-mission; drone drifted outside the boundary and touched a tree.', logs:'Crash log (.bin) · 6 photos · 1 video' },
    { id:'CLM-0412', t:'18224', drone:'K2i00052', uin:'UA00J0UD0TC', cust:'Mahindra and Mahindra', pilot:'Suresh Patil', place:'Nashik, Maharashtra', pol:'O0741182', stage:1, age:18, inStage:8, amt:62858, hist:2, finding:'Drone error', rca:'Took off in LOITER; yaw mismatch of 31° triggered EKF failsafe to ALTHOLD and the drone hit a wall 0.5 s later. No pilot input before the crash.', logs:'Crash log (.bin) · 7 photos · 1 video', nudged:'28 Nov' },
    { id:'CLM-0387', t:'17940', drone:'K1i00065', uin:'UA00D3TD0TC', cust:'Fowler Westrup', pilot:'Gautam Singh', place:'Farrukhabad, Uttar Pradesh', pol:'O0740012', stage:1, age:34, inStage:12, amt:81665, hist:3, finding:'Drone error', rca:'After battery swap the auto-mission flew in the opposite direction; RTL was not accepted and the drone hit a tree.', logs:'Crash log (.bin) · 5 photos', surveyor:'Cogs Surveyors & Loss Assessors' },
    { id:'CLM-0381', t:'17902', drone:'K1i00020', uin:'UA00CP1D0TC', cust:'Chambal', pilot:'Anupama', place:'Belagavi, Karnataka', pol:'O0739977', stage:2, age:27, inStage:5, amt:19300, hist:0, finding:'Pilot error', rca:'Manual practice near marked wires; drone stopped responding and hit an electric wire.', logs:'Crash log (.bin) · 3 photos', surveyor:'SKAAD Insurance Surveyors' },
    { id:'CLM-0366', t:'17811', drone:'K1i00004', uin:'UA00CNWD0TC', cust:'Agronomics', pilot:'Sujatha Jalli', place:'Belagavi, Karnataka', pol:'O0738820', stage:2, age:41, inStage:17, amt:10116, hist:1, finding:'Pilot error', rca:'Landed on a stone; propellers touched the crop.', logs:'Crash log (.bin) · 2 photos', surveyor:'SKAAD Insurance Surveyors' },
    { id:'CLM-0354', t:'17760', drone:'K1i00258', uin:'UA00IZJD0TC', cust:'AGRIOWN', pilot:'Jaykumar Patel', place:'Anand, Gujarat', pol:'O0738104', stage:3, age:38, inStage:14, amt:54210, hist:1, finding:'Drone error', rca:'Comms loss mid-spray; geofence breach and propeller contact with a tree.', logs:'Crash log (.bin) · 6 photos', surveyor:'Cogs Surveyors & Loss Assessors' },
    { id:'CLM-0341', t:'17688', drone:'K1i00263', uin:'UA00QEXD0TC', cust:'BASF India Ltd', pilot:'Kunal', place:'Raipur, Chhattisgarh', pol:'O0737650', stage:4, age:45, inStage:6, amt:38120, hist:0, finding:'Drone error', rca:'Motor failure on arm 4 during spraying; uncontrolled descent.', logs:'Crash log (.bin) · 4 photos · 1 video', surveyor:'SKAAD Insurance Surveyors' },
    { id:'CLM-0322', t:'17590', drone:'K1i00132', uin:'UA00EKWD0TC', cust:'Rutrust AgriGate', pilot:'Sujoy Pathak', place:'Hooghly, West Bengal', pol:'O0739104', stage:5, age:52, inStage:6, amt:71450, hist:1, finding:'Drone error', rca:'GPS loss at 3 m; drone did not respond to pitch input and hit a soil heap.', logs:'Crash log (.bin) · 5 photos', surveyor:'Cogs Surveyors & Loss Assessors' },
    { id:'CLM-0330', t:'17621', drone:'K1i00110', uin:'UA00D7PD0TC', cust:'Fowler Westrup', pilot:'S Nag', place:'Guntur, Andhra Pradesh', pol:'O0738871', stage:5, age:49, inStage:3, amt:22600, hist:0, finding:'Pilot error', rca:'Arm adapter cracked during transport; found in pre-flight check.', logs:'4 photos', surveyor:'SKAAD Insurance Surveyors', payItgi:true },
    { id:'CLM-0301', t:'17402', drone:'K1i00075', uin:'UA00CG2D0TC', cust:'BASF India Ltd', pilot:'Prashant Kumar', place:'Muzaffarpur, Bihar', pol:'O0736675', stage:5, age:47, inStage:0, amt:44300, hist:0, finding:'Drone error', rca:'Power board short circuit while charging; drone could not arm.', logs:'Crash log (.bin) · 3 photos', surveyor:'Cogs Surveyors & Loss Assessors', payItgi:true, closed:'Paid' },
    { id:'CLM-0295', t:'17388', drone:'K1i00012', uin:'UA00CNUD0TC', cust:'Chambal', pilot:'Chinmayi', place:'Vijayanagara, Karnataka', pol:'O0736001', stage:2, age:33, inStage:0, amt:7478, hist:1, finding:'Pilot error', rca:'Flown without handholding training; crash during manual practice.', logs:'Crash log (.bin) · 2 photos', surveyor:'SKAAD Insurance Surveyors', closed:'Rejected' }
  ];
  return base.map(function (b) {
    var c = Object.assign({ query:null, surveyor:null, nudged:null, payItgi:false, closed:null }, b);
    var docs = {};
    DOCS.forEach(function (d) {
      var k = d[0];
      if (d[2] === 'auto' || d[3] !== undefined) docs[k] = true;
      else if (k === 'survey') docs[k] = c.stage >= 2;
      else if (k === 'approval') docs[k] = c.stage >= 3 && c.closed !== 'Rejected';
      else docs[k] = c.stage >= 5;
    });
    (b.missing || []).forEach(function (k) { docs[k] = false; });
    c.docs = docs;
    var th = [sysEv('Insurance request raised from Pegasus ticket ' + c.t + '. Customer details, RCA, flight logs & media attached automatically.', dstr(c.age))];
    for (var s = 1; s <= c.stage; s++) {
      var ago = s === c.stage ? c.inStage : Math.round(c.age - (c.age - c.inStage) * s / c.stage);
      th.push(sysEv('Moved to ' + ST[s] + '.', dstr(ago)));
    }
    if (c.id === 'CLM-0412') {
      th.push({ who:'Meenakshi', side:'GA', internal:true, text:'Customer is asking for a loaner drone till this is settled. Check stock.', when:'21 Nov' });
      th.push({ who:'Claims desk', side:'ITGI', text:'Received and under review. A surveyor will be assigned this week.', when:'26 Nov' });
      th.push({ who:'Ronak', side:'GA', text:'Gentle reminder: the customer is waiting for the drone. Please share the surveyor’s name and visit date.', when:'28 Nov' });
    }
    if (c.query) th.push({ who:'Claims desk', side:'ITGI', text:'Raised a query: ' + c.query + '. Please upload and resubmit.', when: dstr(c.inStage) });
    if (c.closed === 'Paid') th.push(sysEv('Customer paid GA. Claim closed.', dstr(2)));
    if (c.closed === 'Rejected') th.push({ who:'Claims desk', side:'ITGI', text:'Claim rejected: pilot had not completed handholding training, outside policy conditions.', when: dstr(4) });
    c.thread = th.reverse();
    return c;
  });
}

/* ------------------------------------------------------------------ */
/*  State                                                              */
/* ------------------------------------------------------------------ */
var state = {
  role: 'GA',            // 'GA' | 'ITGI'  (prototype-only switch)
  section: 'open',       // 'open' | 'closed'
  view: 'mine',          // mine | other | q | old | all
  q: '',                 // search text
  expanded: {},          // stage index -> bool
  closedF: 'all',        // all | Paid | Rejected
  openId: null,          // claim open in the side drawer
  dtab: 'details',       // details | convo | docs | history
  picker: null,          // 'query' | 'surveyor' | null
  draft: '',
  internal: false,
  toast: '',
  claims: seed()
};
var toastTimer = null;

function setState(patch) {
  var u = typeof patch === 'function' ? patch(state) : patch;
  state = Object.assign({}, state, u);
  render();
}
function me() { return state.role === 'GA' ? { name: 'Ronak', side: 'GA' } : { name: 'A. Sharma', side: 'ITGI' }; }
function flash(msg) {
  setState({ toast: msg });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { setState({ toast: '' }); }, 2600);
}

/* ------------------------------------------------------------------ */
/*  Claim rules                                                        */
/* ------------------------------------------------------------------ */
function owner(c) { if (c.closed) return null; if (c.query) return 'GA'; if (c.stage === 5) return c.payItgi ? 'GA' : 'ITGI'; return OWN[c.stage]; }
function nextText(c) {
  if (c.closed) return 'Claim closed · ' + c.closed;
  if (c.query) return 'Answer query: ' + c.query;
  switch (c.stage) {
    case 0: return 'Review the insurance request';
    case 1: return c.surveyor ? 'Surveyor to upload report' : 'Assign a surveyor';
    case 2: return 'Approve or reject the claim';
    case 3: return 'Repair the drone';
    case 4: return 'Raise final invoice';
    default: return c.payItgi ? 'Customer to pay GA 100% of invoice' : 'Pay customer 75% of invoice';
  }
}
function mut(id, fn, msg) {
  var m = me();
  setState(function (s) {
    return { picker: null, claims: s.claims.map(function (c) {
      if (c.id !== id) return c;
      var n = Object.assign({}, c, { docs: Object.assign({}, c.docs), thread: c.thread.slice() });
      return fn(n, m) || n;
    }) };
  });
  if (msg) flash(msg);
}
function ev(c, m, text, internal) { c.thread.unshift({ who: m ? m.name : 'System', side: m ? m.side : 'SYS', text: text, when: 'Just now', internal: !!internal }); }
function adv(c, to) { c.stage = to; c.inStage = 0; c.nudged = null; ev(c, null, 'Moved to ' + ST[to] + '.'); }

function actionsFor(c, R) {
  var id = c.id, A = [];
  var act = function (label, fn, msg, primary) { A.push({ label: label, primary: !!primary, disabled: false, run: function () { mut(id, fn, msg); } }); };
  var pick = function (label, kind) { A.push({ label: label, primary: false, disabled: false, run: function () { setState({ picker: kind }); } }); };
  if (c.closed || owner(c) !== R) return A;
  if (c.query) {
    var k = c.query === 'Pilot licence missing' ? 'lic' : c.query === 'Proforma invoice needed' ? 'est' : null;
    A.push({ label: 'Resolve query & resubmit', primary: true, disabled: !!(k && !c.docs[k]), run: function () { mut(id, function (n, m) { ev(n, m, 'Resolved query (' + n.query + ') and resubmitted.'); n.query = null; n.inStage = 0; }, 'Query resolved · back with IFFCO-Tokio'); } });
    return A;
  }
  switch (c.stage) {
    case 0:
      act('Accept request', function (n, m) { ev(n, m, 'Accepted the request. Documents are complete.'); adv(n, 1); }, 'Accepted · next: assign surveyor', true);
      pick('Raise query', 'query'); break;
    case 1:
      if (!c.surveyor) pick('Assign surveyor', 'surveyor');
      else act('Upload survey report', function (n, m) { n.docs.survey = true; ev(n, m, 'Uploaded survey report.'); adv(n, 2); }, 'Survey report uploaded', true);
      pick('Raise query', 'query'); break;
    case 2:
      act('Approve claim', function (n, m) { n.docs.approval = true; ev(n, m, 'Approved claim for ' + inr(n.amt) + '.'); adv(n, 3); }, 'Approved · GA can start repair', true);
      act('Reject claim', function (n, m) { n.closed = 'Rejected'; ev(n, m, 'Rejected the claim.'); }, 'Claim rejected and closed');
      pick('Raise query', 'query'); break;
    case 3: act('Mark repair complete', function (n, m) { ev(n, m, 'Repair complete, drone dispatched to customer.'); adv(n, 4); }, 'Repair done · raise the invoice', true); break;
    case 4: act('Generate final invoice', function (n, m) { n.docs.invoice = true; ev(n, m, 'Final invoice GA/2026-27/' + (600 + parseInt(n.t.slice(-2), 10)) + ' for ' + inr(n.amt) + ' shared.'); adv(n, 5); }, 'Invoice shared · waiting on IFFCO-Tokio payment', true); break;
    case 5:
      if (!c.payItgi) act('Record 75% paid to customer', function (n, m) { n.payItgi = true; n.inStage = 0; n.nudged = null; ev(n, m, 'Paid customer ' + inr(Math.round(n.amt * 0.75)) + ' (75%) · UTR CMS' + n.t + '0291.'); }, 'Payment recorded · customer now pays GA', true);
      else act('Record payment from customer', function (n, m) { n.closed = 'Paid'; ev(n, m, 'Customer paid GA ' + inr(n.amt) + ' (100%). Claim closed.'); }, 'Claim closed · fully paid', true);
      break;
  }
  return A;
}

/* ------------------------------------------------------------------ */
/*  Rendering helpers                                                  */
/* ------------------------------------------------------------------ */
var handlers = [];
function on(fn) { handlers.push(fn); return 'data-a="' + (handlers.length - 1) + '"'; }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function chipCls(o) { return o === 'GA' ? 'chip chip-ga' : o === 'ITGI' ? 'chip chip-itgi' : o === 'Paid' ? 'chip chip-paid' : 'chip chip-rej'; }
function ageCls(a) { return a > 30 ? 'age age-red' : a >= 15 ? 'age age-amber' : 'age'; }
function who(o) { return o === 'GA' ? 'GA' : 'IFFCO-Tokio'; }
var ICON = {
  open: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>',
  closed: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 12l3 3 5-6"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>'
};

/* ------------------------------------------------------------------ */
/*  Views                                                              */
/* ------------------------------------------------------------------ */
function viewHeader(R) {
  var isGA = R === 'GA';
  return '<header class="topbar">' +
    '<div class="logo">General<br>Aeronautics</div><div class="divider"></div>' +
    '<div class="apptitle">' + (isGA ? 'GA Pegasus' : 'Insurance Claims') + '</div>' +
    '<span class="space">' + (isGA ? 'Space · Insurance Claims' : 'Partner access · IFFCO-Tokio') + '</span>' +
    '<div class="grow"></div>' +
    '<div class="roleswitch" role="group" aria-label="Prototype: view as"><span>View as</span><div class="seg">' +
      '<button type="button" class="' + (isGA ? 'on' : '') + '" ' + on(function () { setState({ role: 'GA', view: 'mine', section: 'open', expanded: {}, openId: null, picker: null }); flash('Now viewing as GA Support'); }) + '>GA Support</button>' +
      '<button type="button" class="' + (isGA ? '' : 'on') + '" ' + on(function () { setState({ role: 'ITGI', view: 'mine', section: 'open', expanded: {}, openId: null, picker: null }); flash('Now viewing as IFFCO-Tokio executive'); }) + '>IFFCO-Tokio</button>' +
    '</div></div>' +
    '<div class="me"><div class="avatar ' + (isGA ? 'av-ga' : 'av-itgi') + '">' + (isGA ? 'R' : 'AS') + '</div><div><div class="me-name">' + (isGA ? 'Ronak' : 'A. Sharma') + '</div><div class="me-title">' + (isGA ? 'GA Support' : 'Claims Executive, IFFCO-Tokio') + '</div></div></div>' +
  '</header>';
}

function viewMain(R, rows) {
  var S = state, otherName = R === 'GA' ? 'IFFCO-Tokio' : 'GA';
  var test = {
    mine: function (r) { return r.ownerKey === R; },
    other: function (r) { return r.ownerKey && r.ownerKey !== R; },
    q: function (r) { return r.query; },
    old: function (r) { return r.age > 30; },
    all: function () { return true; }
  };
  var openRows = rows.filter(function (r) { return !r.closed; });
  var closedAll = rows.filter(function (r) { return r.closed; });
  var cnt = function (k) { return openRows.filter(test[k]).length; };
  var q = S.q.trim().toLowerCase();
  var match = function (r) { return !q || (r.id + ' ' + r.t + ' ' + r.drone + ' ' + r.cust).toLowerCase().indexOf(q) >= 0; };
  var mineN = cnt('mine'), oldMine = openRows.filter(function (r) { return r.ownerKey === R && r.age > 30; }).length;

  var nav = '<nav class="sidenav" aria-label="Insurance space">' +
    '<button type="button" class="nav ' + (S.section === 'open' ? 'on' : '') + '" ' + on(function () { setState({ section: 'open' }); }) + '>' + ICON.open + 'Open claims<span class="count">' + openRows.length + '</span></button>' +
    '<button type="button" class="nav ' + (S.section === 'closed' ? 'on' : '') + '" ' + on(function () { setState({ section: 'closed' }); }) + '>' + ICON.closed + 'Closed claims<span class="count">' + closedAll.length + '</span></button>' +
  '</nav>';

  var head = '<section class="pagehead"><h1>' + (S.section === 'closed' ? 'Closed claims' : mineN === 0 ? 'You’re all caught up' : mineN + (mineN === 1 ? ' claim needs' : ' claims need') + ' your action') + '</h1>' +
    '<p>' + (S.section === 'closed' ? 'Paid and rejected claims. Click one to see its full record.' : oldMine ? oldMine + ' of them open for more than 30 days. Oldest first.' : 'Oldest first. Nothing over 30 days.') + '</p></section>';

  var body = '';
  if (S.section === 'open') {
    var VIEWS = [['mine', 'Needs my action'], ['other', 'Waiting on ' + otherName], ['q', 'Queries'], ['old', 'Over 30 days'], ['all', 'All open']];
    var tabs = VIEWS.map(function (v) {
      var n = cnt(v[0]), alert = (v[0] === 'q' || v[0] === 'old') && n;
      return '<button type="button" class="tab ' + (S.view === v[0] ? 'on' : '') + '" ' + on(function () { setState({ view: v[0] }); }) + '>' + esc(v[1]) + '<span class="badge ' + (alert ? 'badge-alert' : '') + '">' + n + '</span></button>';
    }).join('');
    var filt = openRows.filter(test[S.view]).filter(match);
    var stages = ST.map(function (name, i) {
      var g = filt.filter(function (r) { return r.stage === i; }).sort(function (a, b) { return b.age - a.age; });
      return { i: i, name: name, rows: g, open: g.length > 0 && (!!q || !!S.expanded[i]) };
    });
    var anyOpen = stages.some(function (s) { return s.open; });
    var toolbar = '<div class="toolbar">' + tabs + '<div class="grow"></div><div class="tools">' +
      '<label class="search">' + ICON.search + '<input id="search" type="search" aria-label="Search claims" placeholder="Claim, ticket, drone, customer" value="' + esc(S.q) + '"></label>' +
      '<button type="button" class="btn" ' + on(function () { var e = {}; if (!anyOpen) stages.forEach(function (s) { if (s.rows.length) e[s.i] = true; }); setState({ expanded: e }); }) + '>' + (anyOpen ? 'Collapse all' : 'Expand all') + '</button>' +
    '</div></div>';
    var cards = stages.map(function (st) {
      var g = st.rows, has = g.length > 0, ga = OWN[st.i] === 'GA';
      var red = g.filter(function (r) { return r.age > 30; }).length, amber = g.filter(function (r) { return r.age >= 15 && r.age <= 30; }).length;
      var qn = g.filter(function (r) { return r.query; }).length;
      var sum = g.reduce(function (a, r) { return a + (r.amt || 0); }, 0);
      var cls = 'stagecard' + (has ? (ga ? ' own-ga' : ' own-itgi') : ' empty') + (st.open ? ' open' : '');
      var headBtn = '<button type="button" class="stagehead" aria-expanded="' + st.open + '" ' + (has ? '' : 'disabled') + ' ' + on(function () { setState(function (s) { var e = Object.assign({}, s.expanded); e[st.i] = !e[st.i]; return { expanded: e }; }); }) + '>' +
        '<span class="chev">' + ICON.chev + '</span><span class="stagename">' + esc(st.name) + '</span>' +
        '<span class="' + chipCls(OWN[st.i]) + '">With ' + who(OWN[st.i]) + '</span>' +
        (qn ? '<span class="pill pill-red">' + qn + ' sent back to GA with a query</span>' : '') +
        '<span class="grow"></span><span class="stagecount">' + (has ? g.length + (g.length === 1 ? ' claim' : ' claims') : 'No claims') + '</span>' +
        (red ? '<span class="pill pill-red">' + red + ' over 30d</span>' : '') +
        (amber ? '<span class="pill pill-amber">' + amber + ' 15–30d</span>' : '') +
        '<span class="stageamt">' + (has ? inr(sum) : '') + '</span></button>';
      var table = '';
      if (st.open) {
        table = '<div class="tablewrap"><div class="table">' +
          '<div class="grid head"><div>Claim</div><div>Drone</div><div>Customer</div><div>With</div><div>Age</div><div>Next action</div><div class="r">Claimed</div><div>History</div></div>' +
          g.map(rowHtml).join('') + '</div></div>';
      }
      return '<section class="' + cls + '">' + headBtn + table + '</section>';
    }).join('');
    body = toolbar + '<div class="stages">' + cards + '</div><p class="legend">Click a stage to see its claims, then a claim to open it. Age = days since the insurance request · amber after 15, red after 30.</p>';
  } else {
    var ctabs = [['all', 'All'], ['Paid', 'Paid'], ['Rejected', 'Rejected']].map(function (v) {
      var n = closedAll.filter(function (r) { return v[0] === 'all' || r.closed === v[0]; }).length;
      return '<button type="button" class="tab ' + (S.closedF === v[0] ? 'on' : '') + '" ' + on(function () { setState({ closedF: v[0] }); }) + '>' + v[1] + '<span class="badge">' + n + '</span></button>';
    }).join('');
    var crows = closedAll.filter(function (r) { return S.closedF === 'all' || r.closed === S.closedF; });
    body = '<section class="card"><div class="toolbar flat">' + ctabs + '</div><div class="tablewrap"><div class="table">' +
      '<div class="grid head"><div>Claim</div><div>Drone</div><div>Customer</div><div>Outcome</div><div>Took</div><div>Closed at</div><div class="r">Claimed</div><div>History</div></div>' +
      crows.map(function (r) {
        return '<button type="button" class="grid row" aria-label="Open ' + r.id + '" ' + on(r.open) + '>' +
          '<span class="c stack"><b class="link">' + r.id + '</b><small>Ticket ' + r.t + '</small></span><span class="c">' + r.drone + '</span><span class="c ell">' + esc(r.cust) + '</span>' +
          '<span class="c"><span class="' + chipCls(r.closed) + '">' + r.closed + '</span></span><span class="c">' + r.age + 'd</span><span class="c">' + r.closedAt + '</span>' +
          '<span class="c r">' + inr(r.amt) + '</span><span class="c"><span class="' + (r.hist >= 2 ? 'hist hist-hi' : 'hist') + '">' + r.histText + '</span></span></button>';
      }).join('') + '</div></div></section>';
  }
  return '<div class="layout">' + nav + '<main class="main">' + head + body + '</main></div>';
}

function rowHtml(r) {
  return '<button type="button" class="grid row" aria-label="Open ' + r.id + '" ' + on(r.open) + '>' +
    '<span class="c stack"><b class="link">' + r.id + '</b><small>Ticket ' + r.t + '</small></span>' +
    '<span class="c">' + r.drone + '</span>' +
    '<span class="c ell">' + esc(r.cust) + '</span>' +
    '<span class="c"><span class="' + chipCls(r.ownerKey) + '">' + r.ownerText + '</span></span>' +
    '<span class="c"><span class="' + ageCls(r.age) + '">' + r.age + 'd</span></span>' +
    '<span class="c ell muted">' + esc(r.next) + '</span>' +
    '<span class="c r">' + inr(r.amt) + '</span>' +
    '<span class="c"><span class="' + (r.hist >= 2 ? 'hist hist-hi' : 'hist') + '">' + r.histText + '</span></span></button>';
}

function viewDrawer(R) {
  var S = state, isGA = R === 'GA';
  var oc = S.claims.filter(function (c) { return c.id === S.openId; })[0];
  if (!oc) return '';
  var ow = owner(oc), myTurn = ow === R, acts = actionsFor(oc, R), target = who(ow);
  var close = function () { setState({ openId: null, picker: null }); };

  var steps = ST.map(function (name, i) {
    var done = oc.closed ? i <= oc.stage : i < oc.stage, now = !oc.closed && i === oc.stage;
    var barCls = oc.closed === 'Rejected' && i === oc.stage ? 'bar bar-rej' : done ? 'bar bar-done' : now ? (OWN[i] === 'GA' ? 'bar bar-ga' : 'bar bar-itgi') : 'bar';
    var lblCls = now ? (OWN[i] === 'GA' ? 'step-lbl now-ga' : 'step-lbl now-itgi') : done ? 'step-lbl done' : 'step-lbl';
    return '<li><span class="' + barCls + '"></span><span class="' + lblCls + '">' + name + '</span><span class="step-sub">' + (now ? oc.inStage + 'd in stage' : who(OWN[i])) + '</span></li>';
  }).join('');

  // next-action card
  var card = '<section class="nextcard ' + (oc.closed ? 'nc-closed' : ow === 'GA' ? 'nc-ga' : 'nc-itgi') + '">' +
    '<p class="nc-label">' + (oc.closed ? 'Closed' : myTurn ? 'Your move' : 'Next action · ' + target) + '</p>' +
    '<p class="nc-title">' + esc(nextText(oc)) + '</p>' +
    '<p class="nc-meta">' + (oc.closed ? 'Requested ' + dstr(oc.age) + '. No further action.' : 'In ' + ST[oc.stage] + ' for ' + oc.inStage + ' days · ' + oc.age + ' days since request' + (oc.nudged ? ' · last nudged ' + oc.nudged : '') + (oc.query && myTurn ? ' · upload the missing document in the Documents tab' : '')) + '</p>';
  if (myTurn && acts.length) {
    card += '<div class="actions">' + acts.map(function (a) { return '<button type="button" class="btn' + (a.primary ? ' primary' : '') + '"' + (a.disabled ? ' disabled' : '') + ' ' + on(a.run) + '>' + esc(a.label) + '</button>'; }).join('') + '</div>';
  }
  if (myTurn && S.picker) {
    var opts = S.picker === 'query' ? ['Pilot licence missing', 'UIN mismatch', 'RCA needs more detail', 'Proforma invoice needed'] : ['Cogs Surveyors & Loss Assessors', 'SKAAD Insurance Surveyors'];
    card += '<div class="picker"><span>' + (S.picker === 'query' ? 'What does GA need to fix?' : 'Pick a surveyor firm') + '</span><div class="actions">' +
      opts.map(function (x) {
        var run = S.picker === 'query'
          ? function () { mut(oc.id, function (n, m) { n.query = x; n.inStage = 0; if (x === 'Pilot licence missing') n.docs.lic = false; if (x === 'Proforma invoice needed') n.docs.est = false; ev(n, m, 'Raised a query: ' + x + '. Please upload and resubmit.'); }, 'Query sent to GA'); }
          : function () { mut(oc.id, function (n, m) { n.surveyor = x; ev(n, m, 'Assigned surveyor: ' + x + '. Visit planned within 3 days.'); }, 'Surveyor assigned'); };
        return '<button type="button" class="btn" ' + on(run) + '>' + esc(x) + '</button>';
      }).join('') + '<button type="button" class="btn ghost" ' + on(function () { setState({ picker: null }); }) + '>Cancel</button></div></div>';
  }
  if (!oc.closed && !myTurn) {
    card += '<div class="actions"><button type="button" class="btn primary" ' + on(function () { mut(oc.id, function (n, m) { n.nudged = 'just now'; ev(n, m, 'Nudged ' + target + ': ' + nextText(n) + '.'); }, 'Nudge sent to ' + target); }) + '>' + ICON.bell + 'Nudge ' + target + '</button>' +
      '<span class="nc-meta">' + (oc.nudged ? 'Last nudged ' + oc.nudged : 'Sends an email and an in-app alert with this claim’s link') + '</span></div>';
  }
  card += '</section>';
  var query = oc.query ? '<section class="querybox"><strong>Open query from IFFCO-Tokio:</strong> ' + esc(oc.query) + '</section>' : '';

  // tabs
  var thread = oc.thread.filter(function (m) { return isGA || !m.internal; });
  var docCount = DOCS.filter(function (d) { return oc.docs[d[0]]; }).length;
  var DT = [['details', 'Details'], ['convo', 'Conversation (' + thread.length + ')'], ['docs', 'Documents (' + docCount + '/' + DOCS.length + ')'], ['history', 'History']];
  var tabs = DT.map(function (d) { return '<button type="button" class="tab ' + (S.dtab === d[0] ? 'on' : '') + '" ' + on(function () { setState({ dtab: d[0] }); }) + '>' + d[1] + '</button>'; }).join('');

  var pane = '';
  if (S.dtab === 'details') {
    var facts = [['Customer', oc.cust], ['Pilot', oc.pilot], ['Location', oc.place], ['Drone · UIN', oc.drone + ' · ' + oc.uin], ['Policy', oc.pol],
      ['Request date', dstr(oc.age) + ' 2026'], ['GA finding', oc.finding || '—'], ['Claimed amount', inr(oc.amt)], ['Surveyor', oc.surveyor || 'Not assigned']];
    pane = '<dl class="kv">' + facts.map(function (f) { return '<dt>' + f[0] + '</dt><dd class="' + (f[1] === 'Not assigned' ? 'muted' : f[0] === 'Claimed amount' ? 'strong' : '') + '">' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' +
      '<div class="sub"><p class="sec">Crash RCA · from Pegasus</p><p>' + esc(oc.rca || 'RCA not available.') + '</p></div>';
    if (oc.stage === 5) {
      pane += '<div class="sub"><p class="sec">Settlement</p>' +
        '<div class="settle"><span>IFFCO-Tokio → customer (75%) · ' + inr(oc.amt ? Math.round(oc.amt * 0.75) : null) + '</span><span class="' + (oc.payItgi ? 'paid' : 'muted') + '">' + (oc.payItgi ? 'Paid' : 'Pending') + '</span></div>' +
        '<div class="settle"><span>Customer → GA (100%) · ' + inr(oc.amt) + '</span><span class="' + (oc.closed === 'Paid' ? 'paid' : 'muted') + '">' + (oc.closed === 'Paid' ? 'Paid' : 'Pending') + '</span></div></div>';
    }
  } else if (S.dtab === 'convo') {
    pane = '<div class="composer"><textarea id="draft" rows="2" aria-label="Message" placeholder="' + (isGA ? 'Message IFFCO-Tokio, or tick “Internal note” for GA only…' : 'Message GA about this claim…') + '">' + esc(S.draft) + '</textarea><div class="composer-row">' +
      (isGA ? '<label class="check"><input id="internal" type="checkbox"' + (S.internal ? ' checked' : '') + '> Internal note (GA only)</label>' : '') +
      '<div class="grow"></div><button type="button" class="btn primary sm" ' + on(function () {
        var t = state.draft.trim(); if (!t) return; var inn = isGA && state.internal;
        mut(oc.id, function (n, m) { ev(n, m, t, inn); }, inn ? 'Internal note added' : 'Message sent'); setState({ draft: '' });
      }) + '>Send</button></div></div>' +
      '<ol class="thread">' + thread.map(function (m) {
        var tag = m.internal ? 'Internal' : m.side === 'ITGI' ? 'IFFCO-Tokio' : m.side === 'GA' ? 'GA' : 'Update';
        var ini = m.side === 'SYS' ? '•' : (m.who.replace(/[^A-Z]/g, '').slice(0, 2) || m.who[0]);
        return '<li><span class="avatar sm ' + (m.side === 'GA' ? 'av-ga' : m.side === 'ITGI' ? 'av-itgi' : 'av-sys') + '">' + esc(ini) + '</span><div class="msg">' +
          '<div class="msg-head"><b>' + esc(m.who) + '</b><span class="tag tag-' + tag.replace(/[^A-Za-z]/g, '').toLowerCase() + '">' + tag + '</span><small>' + esc(m.when) + '</small></div>' +
          '<div class="' + (m.side === 'SYS' ? 'msg-sys' : m.internal ? 'msg-internal' : 'msg-body') + '">' + esc(m.text) + '</div></div></li>';
      }).join('') + '</ol>';
  } else if (S.dtab === 'docs') {
    var autoDetail = { cust: oc.cust + ' · pilot ' + oc.pilot + ' · ' + oc.place, rca: (oc.finding || '') + ' · RCA report from Pegasus', logs: oc.logs };
    var group = function (title, filter) {
      return '<div class="docgroup"><p class="sec">' + title + '</p><ul class="docs">' + DOCS.filter(filter).map(function (d) {
        var present = !!oc.docs[d[0]], canUp = !present && !oc.closed && d[2] === R;
        var detail = d[2] === 'auto' ? autoDetail[d[0]] : present ? 'Uploaded by ' + who(d[2]) : who(d[2]) + ' to upload';
        return '<li><span class="dot ' + (present ? 'dot-ok' : '') + '">' + (present ? '✓' : '') + '</span><span class="docname">' + esc(d[1]) + '<small>' + esc(detail) + '</small></span>' +
          (canUp ? '<button type="button" class="btn sm" ' + on(function () { mut(oc.id, function (n, m) { n.docs[d[0]] = true; ev(n, m, 'Uploaded ' + d[1] + '.'); }, d[1] + ' uploaded'); }) + '>Upload</button>' : '') +
          (present ? '<a href="#">View</a>' : '') + '</li>';
      }).join('') + '</ul></div>';
    };
    pane = group('From Pegasus ticket ' + oc.t + ' (automatic)', function (d) { return d[2] === 'auto'; }) +
      group('Added by GA', function (d) { return d[2] === 'GA'; }) +
      group('Added by IFFCO-Tokio', function (d) { return d[2] === 'ITGI'; });
  } else {
    var sameCust = S.claims.filter(function (c) { return c.cust === oc.cust; });
    var openN = sameCust.filter(function (c) { return !c.closed; }).length;
    pane = '<p class="strong">Drone ' + oc.drone + ' · ' + (oc.hist ? oc.hist + ' earlier claim' + (oc.hist > 1 ? 's' : '') : 'first claim on this drone') + '</p>' +
      PRIOR.slice(0, oc.hist).map(function (p, i) { return '<div class="prior"><a href="#">CLM-0' + (290 - i * 47 - oc.t.slice(-1) * 3) + '</a><span>' + p[0] + '</span><span class="' + (p[2] ? 'paid' : 'rej') + '">' + p[1] + '</span></div>'; }).join('') +
      '<div class="sub"><p class="strong">' + esc(oc.cust) + '</p><p class="muted">' + sameCust.length + ' claims in this tracker · ' + openN + ' open · ' + (sameCust.length - openN) + ' closed</p></div>';
  }

  return '<button type="button" class="scrim" aria-label="Close claim" ' + on(close) + '></button>' +
    '<aside class="drawer" role="dialog" aria-label="Claim ' + oc.id + '">' +
      '<div class="drawer-head"><div class="dh-row"><h2>' + oc.id + '</h2>' +
        '<span class="' + chipCls(oc.closed || ow) + '">' + (oc.closed ? 'Closed · ' + oc.closed : 'With ' + target) + '</span>' +
        '<span class="' + (oc.closed ? 'age' : ageCls(oc.age)) + '">' + (oc.closed ? 'Took ' + oc.age + ' days' : oc.age + ' days since request') + '</span>' +
        '<div class="grow"></div><button type="button" class="btn icon" aria-label="Close" ' + on(close) + '>' + ICON.x + '</button></div>' +
        '<div class="dh-sub">' + esc(oc.cust) + ' · Drone ' + oc.drone + ' · Pegasus ticket <a href="#">' + oc.t + ' ↗</a></div>' +
        '<ol class="stepper">' + steps + '</ol></div>' +
      '<div class="drawer-body">' + card + query +
        '<section class="card"><div class="toolbar flat">' + tabs + '</div><div class="pane">' + pane + '</div></section>' +
      '</div></aside>';
}

/* ------------------------------------------------------------------ */
/*  Render                                                             */
/* ------------------------------------------------------------------ */
var root = document.getElementById('app');
function render() {
  var R = state.role;
  handlers = [];
  var rows = state.claims.map(function (c) {
    var o = owner(c);
    return Object.assign({}, c, {
      ownerKey: o, ownerText: c.query ? 'GA · query' : who(o),
      closedAt: c.closed === 'Paid' ? 'Settlement' : ST[c.stage],
      next: nextText(c), histText: c.hist ? c.hist + ' prior' : 'First',
      open: function () { setState({ openId: c.id, dtab: 'details', picker: null, draft: '' }); }
    });
  });
  // keep focus/caret in text inputs across re-renders
  var a = document.activeElement, focusId = a && a.id, sel = focusId && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null;
  root.innerHTML = '<div class="app">' + viewHeader(R) + viewMain(R, rows) + viewDrawer(R) +
    (state.toast ? '<div class="toast" role="status"><span>✓</span>' + esc(state.toast) + '</div>' : '') + '</div>';
  if (focusId) {
    var el = document.getElementById(focusId);
    if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  }
}

root.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a]');
  if (!t || t.disabled) return;
  if (t.tagName === 'A') e.preventDefault();
  var fn = handlers[+t.getAttribute('data-a')];
  if (fn) fn();
});
root.addEventListener('click', function (e) { var a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
root.addEventListener('input', function (e) {
  if (e.target.id === 'search') setState({ q: e.target.value });
  if (e.target.id === 'draft') state.draft = e.target.value; // no re-render while typing
});
root.addEventListener('change', function (e) { if (e.target.id === 'internal') state.internal = e.target.checked; });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.openId) setState({ openId: null, picker: null }); });

render();
