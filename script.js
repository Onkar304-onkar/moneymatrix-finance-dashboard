// ─── DATA ───────────────────────────────────────────────────────
const CAT_COLORS = {
  Food: '#ff6b6b', Transport: '#4f8ef7', Housing: '#7c5ce8',
  Entertainment: '#ffbe0b', Healthcare: '#00c9a7', Shopping: '#f72585',
  Salary: '#4cc9f0', Freelance: '#06d6a0', Investment: '#a855f7', Other: '#8890a8'
};

let transactions = [
  { id: 1, desc: 'Monthly Salary', cat: 'Salary', type: 'income', amount: 85000, date: '2026-04-01', emoji: '💼' },
  { id: 2, desc: 'Freelance Project', cat: 'Freelance', type: 'income', amount: 22000, date: '2026-03-28', emoji: '💻' },
  { id: 3, desc: 'Apartment Rent', cat: 'Housing', type: 'expense', amount: 18000, date: '2026-03-25', emoji: '🏠' },
  { id: 4, desc: 'Grocery Store', cat: 'Food', type: 'expense', amount: 4200, date: '2026-03-24', emoji: '🛒' },
  { id: 5, desc: 'Uber Rides', cat: 'Transport', type: 'expense', amount: 1800, date: '2026-03-22', emoji: '🚗' },
  { id: 6, desc: 'Netflix Subscription', cat: 'Entertainment', type: 'expense', amount: 799, date: '2026-03-20', emoji: '🎬' },
  { id: 7, desc: 'Stock Dividends', cat: 'Investment', type: 'income', amount: 5500, date: '2026-03-18', emoji: '📈' },
  { id: 8, desc: 'Doctor Visit', cat: 'Healthcare', type: 'expense', amount: 2200, date: '2026-03-15', emoji: '🏥' },
  { id: 9, desc: 'Amazon Shopping', cat: 'Shopping', type: 'expense', amount: 6800, date: '2026-03-12', emoji: '📦' },
  { id: 10, desc: 'Restaurant Dinner', cat: 'Food', type: 'expense', amount: 2400, date: '2026-03-10', emoji: '🍽' },
  { id: 11, desc: 'Monthly Salary', cat: 'Salary', type: 'income', amount: 85000, date: '2026-03-01', emoji: '💼' },
  { id: 12, desc: 'Electricity Bill', cat: 'Housing', type: 'expense', amount: 2800, date: '2026-02-28', emoji: '⚡' },
  { id: 13, desc: 'Freelance Design', cat: 'Freelance', type: 'income', amount: 15000, date: '2026-02-20', emoji: '🎨' },
  { id: 14, desc: 'Gym Membership', cat: 'Healthcare', type: 'expense', amount: 1500, date: '2026-02-15', emoji: '💪' },
  { id: 15, desc: 'Train Tickets', cat: 'Transport', type: 'expense', amount: 3400, date: '2026-02-10', emoji: '🚂' },
  { id: 16, desc: 'Monthly Salary', cat: 'Salary', type: 'income', amount: 85000, date: '2026-02-01', emoji: '💼' },
  { id: 17, desc: 'Zomato Orders', cat: 'Food', type: 'expense', amount: 3200, date: '2026-01-28', emoji: '🍕' },
  { id: 18, desc: 'New Phone', cat: 'Shopping', type: 'expense', amount: 28000, date: '2026-01-20', emoji: '📱' },
  { id: 19, desc: 'Consulting Fee', cat: 'Freelance', type: 'income', amount: 30000, date: '2026-01-15', emoji: '📊' },
  { id: 20, desc: 'Monthly Salary', cat: 'Salary', type: 'income', amount: 85000, date: '2026-01-01', emoji: '💼' },
];

let nextId = 21;
let currentRole = 'viewer';
let sortField = 'date';
let sortDir = -1;
let editingId = null;
let isLight = false;

// ─── COMPUTED ────────────────────────────────────────────────────
function totalIncome() { return transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0); }
function totalExpenses() { return transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0); }
function netBalance() { return totalIncome() - totalExpenses(); }

function fmt(n) { return '₹' + Math.abs(n).toLocaleString('en-IN'); }
function fmtShort(n) { if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L'; if (n >= 1000) return '₹' + (n / 1000).toFixed(0) + 'K'; return '₹' + n; }

// ─── STATS CARDS ────────────────────────────────────────────────
function renderStats() {
  const income = totalIncome(), expenses = totalExpenses(), net = netBalance();
  const savings = income > 0 ? ((net / income) * 100).toFixed(1) : 0;
  const cards = [
    { label: 'Total Balance', value: fmt(net), sub: net >= 0 ? '↑ Positive balance' : '↓ Negative balance', cls: net >= 0 ? 'blue' : 'red', updown: net >= 0 ? 'up' : 'down' },
    { label: 'Total Income', value: fmt(income), sub: '↑ All income sources', cls: 'green', updown: 'up' },
    { label: 'Total Expenses', value: fmt(expenses), sub: '↓ All expenses', cls: 'red', updown: 'down' },
    { label: 'Savings Rate', value: savings + '%', sub: savings > 20 ? '↑ Great savings!' : '↓ Improve savings', cls: 'purple', updown: savings > 20 ? 'up' : 'down' },
    { label: 'Transactions', value: transactions.length, sub: 'Total records', cls: 'amber', updown: '' },
  ];
  document.getElementById('statsCards').innerHTML = cards.map(c => `
    <div class="stat-card ${c.cls}">
      <div class="stat-label">${c.label}</div>
      <div class="stat-value">${c.value}</div>
      <div class="stat-sub ${c.updown}">${c.sub}</div>
    </div>`).join('');
}

// ─── CHARTS ────────────────────────────────────────────────────
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_SHOW = ['Jan', 'Feb', 'Mar', 'Apr'];

function getMonthlyData() {
  const data = {};
  transactions.forEach(t => {
    const d = new Date(t.date);
    const key = months[d.getMonth()];
    if (!data[key]) data[key] = { income: 0, expense: 0 };
    data[key][t.type] += t.amount;
  });
  return data;
}

let trendChartInst, donutChartInst, barChartInst, incomeChartInst, insightBarChartInst;

function initCharts() {
  const md = getMonthlyData();
  const labels = Object.keys(md).reverse();
  const incomes = labels.map(l => md[l].income);
  const expenses = labels.map(l => md[l].expense);
  const cumulative = [];
  let cum = 0;
  labels.forEach((l, i) => { cum += md[l].income - md[l].expense; cumulative.push(cum); });

  // Trend
  const tCtx = document.getElementById('trendChart').getContext('2d');
  trendChartInst = new Chart(tCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Cumulative P&L',
        data: cumulative,
        borderColor: '#4f8ef7',
        backgroundColor: 'rgba(79,142,247,0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#4f8ef7',
        pointRadius: 4,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 }, callback: v => fmtShort(v) } }
      }
    }
  });

  // Donut
  const catExp = {};
  transactions.filter(t => t.type === 'expense').forEach(t => { catExp[t.cat] = (catExp[t.cat] || 0) + t.amount; });
  const cats = Object.keys(catExp).sort((a, b) => catExp[b] - catExp[a]).slice(0, 5);
  const vals = cats.map(c => catExp[c]);
  const colors = cats.map(c => CAT_COLORS[c] || '#8890a8');
  const dCtx = document.getElementById('donutChart').getContext('2d');
  donutChartInst = new Chart(dCtx, {
    type: 'doughnut',
    data: { labels: cats, datasets: [{ data: vals, backgroundColor: colors, borderWidth: 0, hoverOffset: 4 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '70%',
      plugins: { legend: { display: false } }
    }
  });
  const total = vals.reduce((s, v) => s + v, 0);
  document.getElementById('donutLegend').innerHTML = cats.map((c, i) => `
    <div class="legend-item">
      <div class="legend-dot" style="background:${colors[i]}"></div>
      <span class="legend-label">${c}</span>
      <span class="legend-val">${((vals[i] / total) * 100).toFixed(0)}%</span>
    </div>`).join('');

  // Bar
  const bCtx = document.getElementById('barChart').getContext('2d');
  barChartInst = new Chart(bCtx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Income', data: incomes, backgroundColor: 'rgba(0,201,167,0.7)', borderRadius: 4 },
        { label: 'Expenses', data: expenses, backgroundColor: 'rgba(255,107,107,0.7)', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: true, labels: { color: '#7a8099', font: { size: 11 }, boxWidth: 10 } } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 }, callback: v => fmtShort(v) } }
      }
    }
  });

  // Income sources
  const catInc = {};
  transactions.filter(t => t.type === 'income').forEach(t => { catInc[t.cat] = (catInc[t.cat] || 0) + t.amount; });
  const incCats = Object.keys(catInc);
  const iCtx = document.getElementById('incomeChart').getContext('2d');
  incomeChartInst = new Chart(iCtx, {
    type: 'bar',
    data: {
      labels: incCats,
      datasets: [{ data: incCats.map(c => catInc[c]), backgroundColor: incCats.map(c => CAT_COLORS[c] || '#4f8ef7'), borderRadius: 6 }]
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 }, callback: v => fmtShort(v) } },
        y: { grid: { display: false }, ticks: { color: '#7a8099', font: { size: 11 } } }
      }
    }
  });

  // Insight bar
  const ibCtx = document.getElementById('insightBarChart').getContext('2d');
  insightBarChartInst = new Chart(ibCtx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Income', data: incomes, backgroundColor: 'rgba(79,142,247,0.7)', borderRadius: 4 },
        { label: 'Expenses', data: expenses, backgroundColor: 'rgba(124,92,232,0.7)', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: true, labels: { color: '#7a8099', font: { size: 11 }, boxWidth: 10 } } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#7a8099', font: { size: 11 }, callback: v => fmtShort(v) } }
      }
    }
  });
}

// ─── TRANSACTIONS ───────────────────────────────────────────────
function populateCatFilter() {
  const cats = [...new Set(transactions.map(t => t.cat))].sort();
  const sel = document.getElementById('catFilter');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All Categories</option>' + cats.map(c => `<option value="${c}" ${c === cur ? 'selected' : ''}>${c}</option>`).join('');
}

function filterTx() {
  const q = document.getElementById('txSearch').value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  const type = document.getElementById('typeFilter').value;
  let filtered = transactions.filter(t => {
    return (!q || t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q))
      && (!cat || t.cat === cat)
      && (!type || t.type === type);
  });
  filtered.sort((a, b) => {
    if (sortField === 'date') return sortDir * (new Date(b.date) - new Date(a.date));
    if (sortField === 'amount') return sortDir * (b.amount - a.amount);
    return 0;
  });
  renderTxTable(filtered);
}

function sortBy(field) {
  if (sortField === field) sortDir *= -1;
  else { sortField = field; sortDir = -1; }
  document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('sort' + field.charAt(0).toUpperCase() + field.slice(1) + 'Btn').classList.add('active');
  filterTx();
}

function renderTxTable(txs) {
  const isAdmin = currentRole === 'admin';
  document.getElementById('actionsHeader').style.display = isAdmin ? '' : 'none';
  if (!txs.length) {
    document.getElementById('txBody').innerHTML = `<tr><td colspan="6" class="tx-empty">No transactions found</td></tr>`;
    document.getElementById('txCount').textContent = '0 results';
    return;
  }
  document.getElementById('txBody').innerHTML = txs.map(t => `
    <tr>
      <td>
        <div class="tx-name-cell">
          <div class="tx-icon" style="background:${CAT_COLORS[t.cat]}22">${t.emoji}</div>
          <div>
            <div class="tx-name">${t.desc}</div>
            <div class="tx-date">${new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          </div>
        </div>
      </td>
      <td><span class="cat-badge" style="background:${CAT_COLORS[t.cat]}22; color:${CAT_COLORS[t.cat]}">${t.cat}</span></td>
      <td><span class="type-badge ${t.type === 'income' ? 'income-badge' : 'expense-badge'}">${t.type === 'income' ? '↑ Income' : '↓ Expense'}</span></td>
      <td style="color:var(--muted)">${new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
      <td class="${t.type === 'income' ? 'amount-pos' : 'amount-neg'}">${t.type === 'income' ? '+' : '-'}${fmt(t.amount)}</td>
      ${isAdmin ? `<td><button onclick="editTx(${t.id})" style="background:rgba(79,142,247,0.1);color:#4f8ef7;border:none;border-radius:6px;padding:5px 10px;cursor:pointer;font-size:12px;margin-right:4px">Edit</button><button onclick="deleteTx(${t.id})" style="background:rgba(255,107,107,0.1);color:#ff6b6b;border:none;border-radius:6px;padding:5px 10px;cursor:pointer;font-size:12px">Del</button></td>` : ''}
    </tr>`).join('');
  document.getElementById('txCount').textContent = `Showing ${txs.length} of ${transactions.length} transactions`;
}

// ─── INSIGHTS ───────────────────────────────────────────────────
function renderInsights() {
  const catExp = {};
  transactions.filter(t => t.type === 'expense').forEach(t => { catExp[t.cat] = (catExp[t.cat] || 0) + t.amount; });
  const topCat = Object.keys(catExp).sort((a, b) => catExp[b] - catExp[a])[0];

  const md = getMonthlyData();
  const mKeys = Object.keys(md);
  const latest = mKeys[mKeys.length - 1];
  const prev = mKeys[mKeys.length - 2];
  const diff = md[latest] && md[prev] ? md[latest].expense - md[prev].expense : 0;
  const maxExp = Math.max(...mKeys.map(k => md[k].expense));

  const savingsRate = totalIncome() > 0 ? ((netBalance() / totalIncome()) * 100).toFixed(1) : 0;

  document.getElementById('insightsGrid').innerHTML = `
    <div class="insight-card">
      <div class="insight-icon">🔥</div>
      <div class="insight-title">Top Spending Category</div>
      <div class="insight-value" style="color:${CAT_COLORS[topCat] || 'var(--accent)'}">${topCat}</div>
      <div class="insight-desc">Spent ${fmt(catExp[topCat])} — ${((catExp[topCat] / totalExpenses()) * 100).toFixed(0)}% of total expenses</div>
    </div>
    <div class="insight-card">
      <div class="insight-icon">${diff < 0 ? '📉' : '📈'}</div>
      <div class="insight-title">Monthly Expense Change</div>
      <div class="insight-value" style="color:${diff < 0 ? 'var(--green)' : 'var(--red)'}">${diff < 0 ? '-' : '+'}${fmt(Math.abs(diff))}</div>
      <div class="insight-desc">${diff < 0 ? 'Expenses decreased' : 'Expenses increased'} from ${prev || 'N/A'} to ${latest || 'N/A'}</div>
    </div>
    <div class="insight-card">
      <div class="insight-icon">💰</div>
      <div class="insight-title">Savings Rate</div>
      <div class="insight-value" style="color:${savingsRate > 20 ? 'var(--green)' : 'var(--amber)'}">${savingsRate}%</div>
      <div class="insight-desc">${savingsRate > 20 ? 'Excellent! You are saving well above 20%' : 'Try to save at least 20% of your income'}</div>
    </div>
    <div class="insight-card">
      <div class="insight-icon">📊</div>
      <div class="insight-title">Monthly Spending Bars</div>
      <div class="monthly-bars">
        ${mKeys.slice(-4).map(k => `
          <div class="month-row">
            <span class="month-label">${k}</span>
            <div class="month-bar-wrap"><div class="month-bar" style="width:${maxExp > 0 ? ((md[k].expense / maxExp) * 100).toFixed(0) : 0}%; background:${md[k].expense > md[k].income ? '#ff6b6b' : '#00c9a7'}"></div></div>
            <span class="month-amount">${fmtShort(md[k].expense)}</span>
          </div>`).join('')}
      </div>
    </div>`;
}

// ─── MODAL ─────────────────────────────────────────────────────
function openModal(id) {
  editingId = id || null;
  document.getElementById('modalTitle').textContent = id ? 'Edit Transaction' : 'Add Transaction';
  document.getElementById('saveBtn').textContent = id ? 'Update Transaction' : 'Save Transaction';
  if (id) {
    const t = transactions.find(x => x.id === id);
    document.getElementById('fDesc').value = t.desc;
    document.getElementById('fAmount').value = t.amount;
    document.getElementById('fType').value = t.type;
    document.getElementById('fCat').value = t.cat;
    document.getElementById('fDate').value = t.date;
  } else {
    document.getElementById('fDesc').value = '';
    document.getElementById('fAmount').value = '';
    document.getElementById('fType').value = 'expense';
    document.getElementById('fCat').value = 'Food';
    document.getElementById('fDate').value = new Date().toISOString().split('T')[0];
  }
  document.getElementById('modal').classList.add('open');
}
function closeModal() { document.getElementById('modal').classList.remove('open'); }

const EMOJI_MAP = { Salary: '💼', Freelance: '💻', Food: '🛒', Transport: '🚗', Housing: '🏠', Entertainment: '🎬', Healthcare: '🏥', Shopping: '📦', Investment: '📈', Other: '📌' };

function saveTransaction() {
  const desc = document.getElementById('fDesc').value.trim();
  const amount = parseFloat(document.getElementById('fAmount').value);
  const type = document.getElementById('fType').value;
  const cat = document.getElementById('fCat').value;
  const date = document.getElementById('fDate').value;
  if (!desc || !amount || !date) { alert('Please fill all fields'); return; }
  if (editingId) {
    const t = transactions.find(x => x.id === editingId);
    Object.assign(t, { desc, amount, type, cat, date, emoji: EMOJI_MAP[cat] || '📌' });
  } else {
    transactions.unshift({ id: nextId++, desc, amount, type, cat, date, emoji: EMOJI_MAP[cat] || '📌' });
  }
  closeModal();
  refreshAll();
}

function editTx(id) { openModal(id); }
function deleteTx(id) {
  if (confirm('Delete this transaction?')) {
    transactions = transactions.filter(t => t.id !== id);
    refreshAll();
  }
}

// ─── ROLE ───────────────────────────────────────────────────────
function setRole(role) {
  currentRole = role;
  const isAdmin = role === 'admin';
  document.getElementById('roleDot').className = 'role-dot' + (isAdmin ? ' admin' : '');
  document.getElementById('roleLabel').textContent = isAdmin ? 'Admin' : 'Viewer';
  document.getElementById('addTxBtn').classList.toggle('hidden', !isAdmin);
  filterTx();
}

// ─── NAV ────────────────────────────────────────────────────────
const pageTitles = { overview: 'Dashboard Overview', transactions: 'Transactions', insights: 'Insights' };
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const sec = item.dataset.section;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    item.classList.add('active');
    document.getElementById('sec-' + sec).classList.add('active');
    document.getElementById('pageTitle').textContent = pageTitles[sec];
    if (document.getElementById('sidebar').classList.contains('open')) toggleSidebar();
  });
});

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

// ─── THEME ──────────────────────────────────────────────────────
function toggleTheme() {
  isLight = !isLight;
  document.body.classList.toggle('light', isLight);
  document.getElementById('themeBtn').textContent = isLight ? '🌙 Dark' : '☀ Light';
}

// ─── REFRESH ────────────────────────────────────────────────────
function destroyCharts() {
  [trendChartInst, donutChartInst, barChartInst, incomeChartInst, insightBarChartInst].forEach(c => { if (c) c.destroy(); });
}

function refreshAll() {
  renderStats();
  destroyCharts();
  initCharts();
  populateCatFilter();
  filterTx();
  renderInsights();
}

// ─── INIT ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  refreshAll();
  // Close modal on overlay click
  document.getElementById('modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
});