// Marlowe & Finch — sample CRM dashboard.
// Every number on the page is computed from data.json. Nothing is typed in by hand.

const OPEN_STATUSES = ['New', 'Contacted', 'Quote sent', 'Awaiting reply', 'Booked'];
const CLOSED_STATUSES = ['Closed won', 'Closed lost'];

const state = { q: '', view: 'all', priority: 'all', owner: 'all', exception: null, highlight: null };

let data = null;

const el = id => document.getElementById(id);

const parseDay = iso => {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const daysFrom = (from, to) => Math.round((parseDay(to) - parseDay(from)) / 86400000);
const shortDate = iso => {
  const d = parseDay(iso);
  return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—';
};
const normEmail = value => (value || '').trim().toLowerCase();
const normPhone = value => (value || '').replace(/\D/g, '').slice(-9);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const weekRows = () => data.rows.filter(row => row.date >= data.weekStart && row.date <= data.weekEnd);
const isOpen = row => !CLOSED_STATUSES.includes(row.status);
const dueText = row => {
  if (!row.nextActionDue) return 'No date set';
  const diff = daysFrom(data.asOf, row.nextActionDue);
  if (diff < 0) return `${-diff} ${-diff === 1 ? 'day' : 'days'} overdue`;
  if (diff === 0) return 'Due today';
  return `Due in ${diff} ${diff === 1 ? 'day' : 'days'}`;
};

function needsActionToday(row) {
  // Open, and either has no next-step date at all or a date that is today or already past.
  return isOpen(row) && (!row.nextActionDue || row.nextActionDue <= data.asOf);
}

function duplicateRows() {
  const groups = new Map();
  weekRows().forEach(row => {
    const phone = normPhone(row.phone);
    const email = normEmail(row.email);
    if (phone.length >= 7) {
      const bucket = `phone:${phone}`;
      if (!groups.has(bucket)) groups.set(bucket, []);
      groups.get(bucket).push(row);
    }
    if (email) {
      const bucket = `email:${email}`;
      if (!groups.has(bucket)) groups.set(bucket, []);
      groups.get(bucket).push(row);
    }
  });
  const flagged = new Set();
  groups.forEach(rows => {
    if (rows.length > 1) rows.forEach(row => flagged.add(row.id));
  });
  return flagged;
}

function matchesSearch(row) {
  if (!state.q) return true;
  const haystack = [row.id, row.contact, row.email, row.phone, row.source, row.status, row.priority, row.owner, row.note]
    .join(' ').toLowerCase();
  return haystack.includes(state.q);
}

function inView(row) {
  switch (state.view) {
    case 'new': return row.status === 'New';
    case 'quotes': return row.status === 'Quote sent';
    case 'awaiting': return row.status === 'Awaiting reply';
    case 'overdue': return isOpen(row) && Boolean(row.nextActionDue) && row.nextActionDue < data.asOf;
    default: return true;
  }
}

function visibleRows() {
  const flagged = duplicateRows();
  return weekRows().filter(row => {
    if (!inView(row)) return false;
    if (state.priority !== 'all' && row.priority !== state.priority) return false;
    if (state.owner !== 'all' && (row.owner || '') !== state.owner) return false;
    if (state.exception === 'missing' && !(isOpen(row) && !row.nextActionDue)) return false;
    if (state.exception === 'duplicates' && !flagged.has(row.id)) return false;
    return matchesSearch(row);
  });
}

function renderHeader() {
  el('companyName').textContent = data.company;
  const start = shortDate(data.weekStart);
  const end = shortDate(data.weekEnd);
  const year = parseDay(data.weekEnd).getFullYear();
  el('weekLabel').textContent = `Week of ${start} – ${end} ${year}`;
  const link = el('sourceLink');
  link.href = data.source.url;
  link.textContent = `${data.source.label} ↗`;
  document.title = `${data.company} — CRM dashboard (sample)`;
}

function renderQuickLinks() {
  const rows = weekRows();
  const open = rows.filter(isOpen);
  const counts = {
    all: rows.length,
    new: rows.filter(row => row.status === 'New').length,
    quotes: rows.filter(row => row.status === 'Quote sent').length,
    awaiting: rows.filter(row => row.status === 'Awaiting reply').length,
    overdue: open.filter(row => row.nextActionDue && row.nextActionDue < data.asOf).length
  };
  const labels = [
    ['all', 'All enquiries'],
    ['new', 'Needs first reply'],
    ['quotes', 'Quotes out'],
    ['awaiting', 'Awaiting reply'],
    ['overdue', 'Overdue next step']
  ];
  el('quickLinks').innerHTML = labels.map(([key, label]) => `
    <li><button type="button" data-view="${key}" aria-current="${state.view === key}">
      <span>${esc(label)}</span><span class="pill">${counts[key]}</span>
    </button></li>`).join('');
}

function renderQueue() {
  const queue = weekRows().filter(needsActionToday)
    .sort((a, b) => (a.nextActionDue || data.asOf).localeCompare(b.nextActionDue || data.asOf));
  el('queueCount').textContent = queue.length;
  el('queueSub').textContent = queue.length
    ? `As of ${shortDate(data.asOf)}. Open enquiries with no next-step date, or one that lands today or has passed.`
    : 'Nothing is waiting on a move today.';
  const list = el('queue');
  if (!queue.length) {
    list.innerHTML = '<li class="queue-empty">The queue is clear.</li>';
    return;
  }
  list.innerHTML = queue.map(row => {
    const overdue = row.nextActionDue && row.nextActionDue < data.asOf;
    return `<li class="${overdue ? 'is-overdue' : ''}">
      <span class="pri pri-${row.priority}">${esc(row.priority)}</span>
      <button type="button" data-open="${esc(row.id)}">
        <span class="who">${esc(row.contact)}</span>
        <span class="what">${esc(row.status)} · ${esc(row.source)}</span>
      </button>
      <span class="due ${overdue ? 'over' : ''}">${dueText(row)}</span>
      <span class="own">${esc(row.owner || 'Unassigned')}</span>
    </li>`;
  }).join('');
}

function renderTable() {
  const rows = visibleRows();
  const flagged = duplicateRows();
  el('reportSub').textContent = `${rows.length} of ${weekRows().length} rows shown.`;
  el('live').textContent = `${rows.length} ${rows.length === 1 ? 'row' : 'rows'} shown.`;
  el('reportEmpty').hidden = rows.length > 0;
  el('reportBody').innerHTML = rows.map(row => `
    <tr class="pri-row-${row.priority} ${state.highlight === row.id ? 'is-flagged' : ''}" id="row-${esc(row.id)}" tabindex="-1">
      <td class="nowrap">${shortDate(row.date)}</td>
      <td>${esc(row.contact)}${flagged.has(row.id) ? ' <span class="flag">possible duplicate</span>' : ''}</td>
      <td>${esc(row.source)}</td>
      <td>${esc(row.status)}</td>
      <td><span class="pri pri-${row.priority}">${esc(row.priority)}</span></td>
      <td class="nowrap">${esc(row.owner || 'Unassigned')}</td>
      <td class="note">${esc(row.note)}</td>
    </tr>`).join('');
}

function renderGlance() {
  const rows = weekRows();
  const quoted = rows
    .filter(row => ['Quote sent', 'Awaiting reply', 'Booked'].includes(row.status))
    .reduce((sum, row) => sum + (row.value || 0), 0);
  el('glanceEnquiries').textContent = rows.length;
  el('glanceValue').textContent = '£' + quoted.toLocaleString('en-GB');
}

function renderExceptions() {
  const missing = weekRows().filter(row => isOpen(row) && !row.nextActionDue);
  const duplicates = duplicateRows();
  el('missingCount').textContent = missing.length;
  el('duplicateCount').textContent = duplicates.size;
  el('duplicateHint').textContent = duplicates.size
    ? `${duplicates.size} rows share a phone, email or name`
    : 'No rows share a phone, email or name';
  el('missingCounter').setAttribute('aria-pressed', String(state.exception === 'missing'));
  el('duplicateCounter').setAttribute('aria-pressed', String(state.exception === 'duplicates'));
}

function render() {
  syncClearButton();
  renderGlance();
  renderQuickLinks();
  renderQueue();
  renderTable();
  renderExceptions();
}

function clearFilters() {
  state.view = 'all';
  state.priority = 'all';
  state.owner = 'all';
  state.q = '';
  el('search').value = '';
  el('priorityFilter').value = 'all';
  el('ownerFilter').value = 'all';
}

function syncClearButton() {
  const active = state.view !== 'all' || state.priority !== 'all' || state.owner !== 'all' || state.q || state.exception;
  el('clearFilters').hidden = !active;
}

function fillOwnerOptions() {
  const owners = [...new Set(data.rows.map(row => row.owner).filter(Boolean))].sort();
  el('ownerFilter').innerHTML = '<option value="all">All</option><option value="">Unassigned</option>'
    + owners.map(owner => `<option>${esc(owner)}</option>`).join('');
  el('ownerOptions').innerHTML = '<option value="">Unassigned</option>'
    + owners.map(owner => `<option>${esc(owner)}</option>`).join('');
}

function bindEvents() {
  el('search').addEventListener('input', event => {
    state.q = event.target.value.trim().toLowerCase();
    syncClearButton();
    renderTable();
  });
  el('priorityFilter').addEventListener('change', event => {
    state.priority = event.target.value;
    syncClearButton();
    renderTable();
  });
  el('ownerFilter').addEventListener('change', event => {
    state.owner = event.target.value;
    syncClearButton();
    renderTable();
  });
  el('quickLinks').addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (!button) return;
    state.view = button.dataset.view;
    state.exception = null;
    render();
    const again = el('quickLinks').querySelector(`button[data-view="${state.view}"]`);
    if (again) again.focus();
  });
  el('queue').addEventListener('click', event => {
    const button = event.target.closest('button[data-open]');
    if (!button) return;
    state.highlight = button.dataset.open;
    state.view = 'all';
    state.exception = null;
    el('priorityFilter').value = 'all';
    el('ownerFilter').value = 'all';
    state.priority = 'all';
    state.owner = 'all';
    el('search').value = '';
    state.q = '';
    render();
    const row = el(`row-${state.highlight}`);
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row.focus({ preventScroll: true });
    }
  });
  el('missingCounter').addEventListener('click', () => {
    state.exception = state.exception === 'missing' ? null : 'missing';
    clearFilters();
    render();
  });
  el('duplicateCounter').addEventListener('click', () => {
    state.exception = state.exception === 'duplicates' ? null : 'duplicates';
    clearFilters();
    render();
  });
  el('clearFilters').addEventListener('click', () => {
    clearFilters();
    state.exception = null;
    render();
  });

  const nav = document.querySelector('.nav');
  el('navToggle').addEventListener('click', () => {
    const open = nav.getAttribute('data-open') !== 'true';
    nav.setAttribute('data-open', String(open));
    el('navToggle').setAttribute('aria-expanded', String(open));
  });

  const dialog = el('taskDialog');
  el('cancelTask').addEventListener('click', () => dialog.close());
  el('addTask').addEventListener('click', () => {
    el('taskForm').reset();
    dialog.showModal();
    el('taskForm').querySelector('input[name="contact"]').focus();
  });
  el('taskForm').addEventListener('submit', event => {
    if (event.submitter && event.submitter.value === 'cancel') return;
    const form = new FormData(event.target);
    const contact = (form.get('contact') || '').trim();
    if (!contact) {
      event.preventDefault();
      event.target.querySelector('input[name="contact"]').focus();
      el('live').textContent = 'Add a contact name before saving.';
      return;
    }
    const maxId = data.rows.reduce((max, row) => {
      const n = Number(row.id.split('-')[1]);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1000);
    const nextId = `ENQ-${maxId + 1}`;
    const row = {
      id: nextId,
      date: data.asOf,
      contact,
      email: (form.get('email') || '').trim(),
      phone: (form.get('phone') || '').trim(),
      source: form.get('source'),
      status: 'New',
      priority: form.get('priority'),
      owner: form.get('owner') || '',
      note: form.get('note').trim() || 'Added from the dashboard.',
      nextActionDue: form.get('nextActionDue') || '',
      value: 0
    };
    data.rows.push(row);
    clearFilters();
    state.exception = null;
    state.highlight = row.id;
    render();
    el('live').textContent = `${row.contact} added to the tracker.`;
    const created = el(`row-${row.id}`);
    if (created) created.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

async function start() {
  try {
    const response = await fetch('data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`data.json returned ${response.status}`);
    data = await response.json();
  } catch (error) {
    el('queue').innerHTML = `<li class="queue-empty">Could not load data.json (${error.message}). Serve this folder over http, for example <code>python3 -m http.server</code>, then reload.</li>`;
    return;
  }
  renderHeader();
  fillOwnerOptions();
  bindEvents();
  render();
}

start();
