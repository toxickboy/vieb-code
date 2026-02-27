/* ═══════════════════════════════════════════════════
   OpportunityBoard · app.js
   All logic: CRUD, filtering, interested tracking, UI
   ═══════════════════════════════════════════════════ */

// ── Storage Keys ──────────────────────────────────────
const STORAGE_KEY      = 'ob_opportunities_v2';
const INTERESTED_KEY   = 'ob_interested_v2';

// ── State ─────────────────────────────────────────────
let opportunities  = [];  // all opportunity objects
let interested     = {};  // { [id]: count }
let myInterests    = {};  // { [id]: true/false } – per-session choice stored in sessionStorage
let editingId      = null;

// Modal action callback
let modalConfirmAction = () => {};

// ── COMPANY LOGO EMOJI MAP ─────────────────────────────
const companyEmojis = ['💼','🏢','🚀','💡','🌐','⚡','🔮','🧠','🎯','🔬','🛸','💎','🌟','🔥','🎪'];
function getLogoChar(company, id) {
  // Try first letter; fallback to emoji from a hash of id
  const firstChar = (company || '?')[0].toUpperCase();
  return /[A-Z0-9]/.test(firstChar) ? firstChar : companyEmojis[id.charCodeAt(0) % companyEmojis.length];
}
function getLogoGradient(id) {
  const gradients = [
    'linear-gradient(135deg,#6c63ff,#06b6d4)',
    'linear-gradient(135deg,#ec4899,#a78bfa)',
    'linear-gradient(135deg,#10b981,#06b6d4)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#8b5cf6,#ec4899)',
    'linear-gradient(135deg,#06b6d4,#10b981)',
    'linear-gradient(135deg,#3b82f6,#6c63ff)',
    'linear-gradient(135deg,#ef4444,#f59e0b)',
  ];
  const idx = (id.charCodeAt(0) + (id.charCodeAt(1) || 0)) % gradients.length;
  return gradients[idx];
}

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupDescCounter();
  setupScrollShadow();
  setMinDate();
  myInterests = JSON.parse(sessionStorage.getItem('ob_mine_v2') || '{}');
  renderAll();
});

// ── DATA PERSISTENCE ──────────────────────────────────
function loadData() {
  try {
    opportunities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    interested    = JSON.parse(localStorage.getItem(INTERESTED_KEY)) || {};
  } catch { opportunities = []; interested = {}; }
  // Seed demo data on first ever load
  if (opportunities.length === 0) seedDemoData();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY,    JSON.stringify(opportunities));
  localStorage.setItem(INTERESTED_KEY, JSON.stringify(interested));
  sessionStorage.setItem('ob_mine_v2', JSON.stringify(myInterests));
}

function seedDemoData() {
  const today = new Date();
  const futureDate = (days) => {
    const d = new Date(today); d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };
  const pastDate = (days) => {
    const d = new Date(today); d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  const demo = [
    { id: uid(), title: 'Software Engineer Intern', company: 'Google', type: 'Internship', branch: 'CSE', year: '3rd Year', deadline: futureDate(18), description: '12-week summer internship. Work on real products used by billions. Stipend ₹1.5L/month.', link: 'https://careers.google.com', createdAt: Date.now() - 5000 },
    { id: uid(), title: 'Data Analyst Trainee',    company: 'Flipkart', type: 'Placement', branch: 'IT',  year: '4th Year', deadline: futureDate(30), description: 'Full-time data analyst role. CTC ₹8 LPA. SQL & Python skills required.', link: '', createdAt: Date.now() - 4000 },
    { id: uid(), title: 'Embedded Systems Intern', company: 'Bosch',   type: 'Internship', branch: 'ECE', year: '3rd Year', deadline: futureDate(10), description: 'Work on automotive embedded projects. Stipend ₹25K/month.', link: '', createdAt: Date.now() - 3000 },
    { id: uid(), title: 'Frontend Developer Intern', company: 'Razorpay', type: 'Internship', branch: 'CSE', year: '2nd Year', deadline: futureDate(45), description: 'React.js front-end role. Build payment UIs. Stipend ₹45K/month.', link: '', createdAt: Date.now() - 2000 },
    { id: uid(), title: 'Structural Engineer',     company: 'L&T',     type: 'Placement', branch: 'CE',  year: '4th Year', deadline: futureDate(20), description: 'Graduate Engineer Trainee for infrastructure projects. CTC ₹6 LPA.', link: '', createdAt: Date.now() - 1500 },
    { id: uid(), title: 'Research Intern – AI/ML', company: 'IIT Delhi', type: 'Internship', branch: 'All', year: 'All', deadline: futureDate(7),  description: 'Work with professors on NLP and computer vision. Stipend ₹20K/month.', link: '', createdAt: Date.now() - 1000 },
    { id: uid(), title: 'Power Systems Intern',    company: 'NTPC',    type: 'Internship', branch: 'EE',  year: '3rd Year', deadline: pastDate(3),   description: 'Hands-on training on thermal & solar plant operations.', link: '', createdAt: Date.now() - 800 },
    { id: uid(), title: 'Product Management Intern', company: 'Swiggy', type: 'Internship', branch: 'All', year: '2nd Year', deadline: futureDate(55), description: 'Assist PMs on growth experiments. Stipend ₹50K/month.', link: '', createdAt: Date.now() - 500 },
  ];
  demo.forEach(o => { interested[o.id] = Math.floor(Math.random() * 40) + 1; });
  opportunities = demo;
  saveData();
}

// ── UID ───────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ── SWITCH VIEW ───────────────────────────────────────
function switchView(view) {
  const studentView = document.getElementById('view-student');
  const adminView   = document.getElementById('view-admin');
  const tabStudent  = document.getElementById('tab-student');
  const tabAdmin    = document.getElementById('tab-admin');

  if (view === 'student') {
    studentView.classList.remove('hidden');  adminView.classList.add('hidden');
    tabStudent.classList.add('active');      tabAdmin.classList.remove('active');
    tabStudent.setAttribute('aria-selected','true');
    tabAdmin.setAttribute('aria-selected','false');
    renderCards(filteredOpportunities());
  } else {
    adminView.classList.remove('hidden');    studentView.classList.add('hidden');
    tabAdmin.classList.add('active');        tabStudent.classList.remove('active');
    tabAdmin.setAttribute('aria-selected','true');
    tabStudent.setAttribute('aria-selected','false');
    renderAdminTable();
  }
}

// ── RENDER ALL ────────────────────────────────────────
function renderAll() {
  updateHeroStats();
  updateNavCount();
  renderCards(filteredOpportunities());
  renderAdminTable();
}

// ── HERO STATS ────────────────────────────────────────
function updateHeroStats() {
  const total      = opportunities.length;
  const totalIntr  = Object.values(interested).reduce((s,v) => s + v, 0);
  const companies  = new Set(opportunities.map(o => o.company)).size;
  document.getElementById('stat-total').textContent     = total;
  document.getElementById('stat-interested').textContent = totalIntr;
  document.getElementById('stat-companies').textContent  = companies;
}

function updateNavCount() {
  document.getElementById('total-opps').textContent = `${opportunities.length} Opportunit${opportunities.length === 1 ? 'y' : 'ies'}`;
}

// ── FILTERING ─────────────────────────────────────────
function filteredOpportunities() {
  const fType   = document.getElementById('filter-type').value;
  const fBranch = document.getElementById('filter-branch').value;
  const fYear   = document.getElementById('filter-year').value;
  const fSearch = document.getElementById('filter-search').value.trim().toLowerCase();

  return opportunities.filter(o => {
    if (fType   && o.type   !== fType)   return false;
    if (fBranch && o.branch !== fBranch && o.branch !== 'All') return false;
    if (fYear   && o.year   !== fYear   && o.year   !== 'All') return false;
    if (fSearch && !(
      o.title.toLowerCase().includes(fSearch) ||
      o.company.toLowerCase().includes(fSearch) ||
      (o.description || '').toLowerCase().includes(fSearch)
    )) return false;
    return true;
  }).sort((a, b) => b.createdAt - a.createdAt);
}

function applyFilters() {
  const results = filteredOpportunities();
  renderCards(results);
}

function resetFilters() {
  document.getElementById('filter-type').value   = '';
  document.getElementById('filter-branch').value = '';
  document.getElementById('filter-year').value   = '';
  document.getElementById('filter-search').value = '';
  applyFilters();
}

// ── RENDER STUDENT CARDS ──────────────────────────────
function renderCards(opps) {
  const grid       = document.getElementById('cards-grid');
  const emptyState = document.getElementById('empty-state');
  const resultsCnt = document.getElementById('results-count');

  resultsCnt.textContent = `${opps.length} result${opps.length !== 1 ? 's' : ''}`;

  if (opps.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }
  emptyState.classList.add('hidden');

  grid.innerHTML = opps.map((o, idx) => buildCardHTML(o, idx)).join('');
}

function isExpired(deadline) {
  if (!deadline) return false;
  return new Date(deadline) < new Date(new Date().toDateString());
}

function formatDeadline(deadline) {
  if (!deadline) return '';
  const d   = new Date(deadline);
  const now = new Date();
  const diff = Math.ceil((d - now) / 86400000);
  if (diff < 0)  return `Expired`;
  if (diff === 0) return `Today!`;
  if (diff <= 3)  return `${diff}d left ⚠️`;
  if (diff <= 7)  return `${diff} days left`;
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'2-digit' });
}

function buildCardHTML(o, idx) {
  const expired   = isExpired(o.deadline);
  const count     = interested[o.id] || 0;
  const isMine    = !!myInterests[o.id];
  const typeClass = { 'Internship':'badge-internship', 'Placement':'badge-placement', 'Part-Time':'badge-part-time' }[o.type] || 'badge-internship';
  const logoChar  = getLogoChar(o.company, o.id);
  const logoGrad  = getLogoGradient(o.id);
  const deadlineStr = formatDeadline(o.deadline);
  const delay     = Math.min(idx * 50, 300);
  const applyBtn  = o.link ? `<a href="${escHtml(o.link)}" target="_blank" rel="noopener" class="btn-apply-link" title="Apply Now" aria-label="Apply to ${escHtml(o.title)}">🔗</a>` : '';

  return `
  <article class="opp-card${expired ? ' expired' : ''}" data-id="${o.id}" style="animation-delay:${delay}ms">
    <div class="card-top">
      <div class="card-logo" style="background:${logoGrad}">${logoChar}</div>
      <div class="card-badges">
        <span class="badge ${typeClass}">${escHtml(o.type)}</span>
        ${expired ? '<span class="badge badge-expired">Closed</span>' : ''}
      </div>
    </div>
    <div class="card-body">
      <div class="card-title">${escHtml(o.title)}</div>
      <div class="card-company">${escHtml(o.company)}</div>
      <div class="card-meta">
        <span class="meta-tag">🎓 ${escHtml(o.branch)}</span>
        <span class="meta-tag">📅 ${escHtml(o.year)}</span>
      </div>
      ${o.description ? `<div class="card-desc">${escHtml(o.description)}</div>` : ''}
    </div>
    <div class="card-footer">
      <span class="card-deadline">📆 ${deadlineStr}</span>
      <div class="card-actions">
        ${applyBtn}
        <button
          class="btn-interested${isMine ? ' active' : ''}"
          id="btn-int-${o.id}"
          onclick="toggleInterested('${o.id}')"
          aria-label="${isMine ? 'Remove interest from' : 'Mark interest in'} ${escHtml(o.title)}"
          aria-pressed="${isMine}"
        >
          <span class="heart">${isMine ? '❤️' : '🤍'}</span>
          Interested
          <span class="count-badge" id="cnt-${o.id}">${count}</span>
        </button>
      </div>
    </div>
  </article>`;
}

// ── INTERESTED TOGGLE ─────────────────────────────────
function toggleInterested(id) {
  const wasInterested = !!myInterests[id];
  myInterests[id] = !wasInterested;

  if (!interested[id]) interested[id] = 0;
  interested[id] = Math.max(0, interested[id] + (myInterests[id] ? 1 : -1));
  saveData();

  // Patch DOM in place (no full re-render for snappy UX)
  const btn  = document.getElementById(`btn-int-${id}`);
  const cnt  = document.getElementById(`cnt-${id}`);
  if (btn && cnt) {
    if (myInterests[id]) {
      btn.classList.add('active');
      btn.querySelector('.heart').textContent = '❤️';
      btn.setAttribute('aria-pressed','true');
    } else {
      btn.classList.remove('active');
      btn.querySelector('.heart').textContent = '🤍';
      btn.setAttribute('aria-pressed','false');
    }
    cnt.textContent = interested[id];
    // Bounce animation
    btn.style.transform = 'scale(0.93)';
    setTimeout(() => btn.style.transform = '', 180);
  }

  // Update hero stats & admin table count
  updateHeroStats();
  const adminCntEl = document.getElementById(`admin-cnt-${id}`);
  if (adminCntEl) adminCntEl.textContent = interested[id];

  showToast(myInterests[id] ? '❤️ Added to your interests!' : '🤍 Removed from your interests', 'info');
}

// ── ADMIN TABLE ──────────────────────────────────────
function renderAdminTable() {
  const tbody      = document.getElementById('admin-tbody');
  const adminEmpty = document.getElementById('admin-empty');

  if (opportunities.length === 0) {
    tbody.innerHTML = '';
    adminEmpty.classList.remove('hidden');
    return;
  }
  adminEmpty.classList.add('hidden');

  tbody.innerHTML = [...opportunities]
    .sort((a,b) => b.createdAt - a.createdAt)
    .map(o => {
      const cnt = interested[o.id] || 0;
      const exp = isExpired(o.deadline);
      const dl  = o.deadline ? new Date(o.deadline).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'2-digit'}) : '—';
      return `
      <tr>
        <td class="td-title" title="${escHtml(o.title)}">${escHtml(o.title)}</td>
        <td title="${escHtml(o.company)}">${escHtml(o.company)}</td>
        <td>${escHtml(o.type)}</td>
        <td>${escHtml(o.branch)}</td>
        <td>${escHtml(o.year)}</td>
        <td style="${exp ? 'color:#f87171' : ''}">${dl}${exp ? ' ✓' : ''}</td>
        <td class="td-count" id="admin-cnt-${o.id}">${cnt}</td>
        <td class="td-actions">
          <button class="btn-edit-sm" onclick="startEdit('${o.id}')" aria-label="Edit ${escHtml(o.title)}">Edit</button>
          <button class="btn-del-sm"  onclick="confirmDelete('${o.id}')" aria-label="Delete ${escHtml(o.title)}">Del</button>
        </td>
      </tr>`;
    }).join('');
}

// ── FORM SUBMISSION ───────────────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const opp = {
    id:          editingId || uid(),
    title:       document.getElementById('f-title').value.trim(),
    company:     document.getElementById('f-company').value.trim(),
    type:        document.getElementById('f-type').value,
    deadline:    document.getElementById('f-deadline').value,
    branch:      document.getElementById('f-branch').value,
    year:        document.getElementById('f-year').value,
    description: document.getElementById('f-description').value.trim(),
    link:        document.getElementById('f-link').value.trim(),
    createdAt:   editingId ? (opportunities.find(o=>o.id===editingId)?.createdAt || Date.now()) : Date.now(),
  };

  if (editingId) {
    const idx = opportunities.findIndex(o => o.id === editingId);
    if (idx !== -1) opportunities[idx] = opp;
    showToast('✅ Opportunity updated!', 'success');
  } else {
    opportunities.unshift(opp);
    if (!interested[opp.id]) interested[opp.id] = 0;
    showToast('🚀 Opportunity posted!', 'success');
  }

  saveData();
  renderAll();
  resetForm();
}

// ── FORM VALIDATION ───────────────────────────────────
function validateForm() {
  let valid = true;
  const fields = [
    { id: 'f-title',    errId: 'err-title',    msg: 'Title is required.'    },
    { id: 'f-company',  errId: 'err-company',  msg: 'Company is required.'  },
    { id: 'f-type',     errId: 'err-type',     msg: 'Please select a type.' },
    { id: 'f-deadline', errId: 'err-deadline', msg: 'Deadline is required.' },
    { id: 'f-branch',   errId: 'err-branch',   msg: 'Please select a branch.' },
    { id: 'f-year',     errId: 'err-year',     msg: 'Please select a year.'  },
  ];
  fields.forEach(({ id, errId, msg }) => {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    if (!el.value.trim()) {
      err.textContent = msg;
      el.classList.add('error');
      valid = false;
    } else {
      err.textContent = '';
      el.classList.remove('error');
    }
  });
  return valid;
}

// ── EDIT ──────────────────────────────────────────────
function startEdit(id) {
  const o = opportunities.find(x => x.id === id);
  if (!o) return;
  editingId = id;

  document.getElementById('f-title').value       = o.title;
  document.getElementById('f-company').value     = o.company;
  document.getElementById('f-type').value        = o.type;
  document.getElementById('f-deadline').value    = o.deadline;
  document.getElementById('f-branch').value      = o.branch;
  document.getElementById('f-year').value        = o.year;
  document.getElementById('f-description').value = o.description || '';
  document.getElementById('f-link').value        = o.link || '';
  updateDescCount();

  document.getElementById('btn-submit').querySelector('.btn-text').textContent = 'Update Opportunity';
  document.getElementById('btn-cancel-edit').style.display = 'inline-flex';

  switchView('admin');
  document.getElementById('opportunity-form').scrollIntoView({ behavior:'smooth', block:'center' });
  showToast('✏️ Editing opportunity — make your changes and click Update.', 'info');
}

function resetForm() {
  editingId = null;
  document.getElementById('opportunity-form').reset();
  document.getElementById('desc-count').textContent = '0';
  ['err-title','err-company','err-type','err-deadline','err-branch','err-year'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
  ['f-title','f-company','f-type','f-deadline','f-branch','f-year','f-description','f-link'].forEach(id => {
    document.getElementById(id).classList.remove('error');
  });
  document.getElementById('btn-submit').querySelector('.btn-text').textContent = 'Post Opportunity';
  document.getElementById('btn-cancel-edit').style.display = 'none';
}

// ── DELETE ────────────────────────────────────────────
function confirmDelete(id) {
  const o = opportunities.find(x => x.id === id);
  if (!o) return;
  openModal({
    icon:    '🗑️',
    title:   'Delete Opportunity',
    body:    `Are you sure you want to delete "<strong>${escHtml(o.title)}</strong>" at ${escHtml(o.company)}? This cannot be undone.`,
    confirm: () => deleteOpportunity(id),
    danger:  true,
  });
}

function deleteOpportunity(id) {
  opportunities = opportunities.filter(o => o.id !== id);
  delete interested[id];
  delete myInterests[id];
  saveData();
  renderAll();
  closeModal();
  showToast('🗑️ Opportunity deleted.', 'error');
}

function confirmClearAll() {
  if (opportunities.length === 0) { showToast('Nothing to clear.', 'info'); return; }
  openModal({
    icon:    '⚠️',
    title:   'Clear All Opportunities',
    body:    `This will permanently remove all <strong>${opportunities.length}</strong> opportunities and all interest counts. Are you sure?`,
    confirm: () => {
      opportunities = []; interested = {}; myInterests = {};
      saveData(); renderAll(); closeModal();
      showToast('🗑️ All opportunities cleared.', 'error');
    },
    danger: true,
  });
}

// ── MODAL ─────────────────────────────────────────────
function openModal({ icon, title, body, confirm, danger }) {
  document.getElementById('modal-icon').textContent  = icon;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML    = body;
  document.getElementById('modal-confirm').textContent = danger ? '⚠️ Yes, Delete' : 'Confirm';
  document.getElementById('modal-confirm').className = danger ? 'btn-danger' : 'btn-primary';
  modalConfirmAction = confirm;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-cancel').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  modalConfirmAction = () => {};
}

// Close modal with Escape key
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── TOAST ─────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── MISC HELPERS ──────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function setMinDate() {
  const today = new Date().toISOString().split('T')[0];
  const dd    = document.getElementById('f-deadline');
  if (dd && !editingId) dd.setAttribute('min', today);
}

function setupDescCounter() {
  const ta = document.getElementById('f-description');
  ta.addEventListener('input', updateDescCount);
}
function updateDescCount() {
  const ta  = document.getElementById('f-description');
  document.getElementById('desc-count').textContent = ta.value.length;
}

function setupScrollShadow() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}
