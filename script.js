/* ════════════════════════════════════════════
   Sorsogon Student Hub — Script
   Clock, Status, Theme, Ticker, Admin Panel
   ════════════════════════════════════════════ */

// ── DOM ─────────────────────────────────────
const clockEl       = document.getElementById('clock');
const statusText    = document.getElementById('statusText');
const statusPill    = document.getElementById('statusPill');
const btnDark       = document.getElementById('btnDark');
const btnLight      = document.getElementById('btnLight');
const tickerTrack   = document.getElementById('tickerTrack');
const tickerPause   = document.getElementById('tickerPause');
const adminPanel    = document.getElementById('adminPanel');
const adminToggle   = document.getElementById('adminToggle');
const adminList     = document.getElementById('adminList');
const adminAddBtn   = document.getElementById('adminAddBtn');
const announcementInput = document.getElementById('announcementInput');

/* ════════════════════════════════════════════
   1. CLOCK — 12-hour AM/PM
   ════════════════════════════════════════════ */
const statusSchedule = [
  { from: 0,  to: 5,  text: '🌙 Rest Mode',              color: 'rgba(139,139,200,0.9)' },
  { from: 5,  to: 7,  text: '☀️ Early Bird',              color: '#f5c518' },
  { from: 7,  to: 12, text: '📖 Currently in Class',      color: '#22c55e' },
  { from: 12, to: 13, text: '🍱 Lunch Break',             color: '#f59e0b' },
  { from: 13, to: 17, text: '💻 Study / Lab Session',     color: '#60a5fa' },
  { from: 17, to: 19, text: '🤝 Available for Mentoring', color: '#a78bfa' },
  { from: 19, to: 22, text: '🔧 Side Project Mode',       color: '#34d399' },
  { from: 22, to: 24, text: '🌙 Winding Down',            color: 'rgba(139,139,200,0.9)' },
];

const updateClock = () => {
  const now  = new Date();
  let   h    = now.getHours();
  const m    = String(now.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  clockEl.textContent = `${String(h).padStart(2,'0')}:${m} ${ampm}`;

  const hour   = now.getHours();
  const status = statusSchedule.find(s => hour >= s.from && hour < s.to);
  if (status) {
    statusText.textContent           = status.text;
    statusPill.style.borderColor     = status.color.replace('0.9','0.3');
    statusPill.style.background      = status.color.replace('0.9','0.1');
    statusPill.style.color           = status.color;
    const dot = statusPill.querySelector('.status-dot');
    if (dot) dot.style.background    = status.color;
  }
};

updateClock();
setInterval(updateClock, 1000);

/* ════════════════════════════════════════════
   2. THEME TOGGLE
   ════════════════════════════════════════════ */
const THEME_KEY = 'hf-dashboard-theme';

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  btnDark.classList.toggle('active',  theme === 'dark');
  btnLight.classList.toggle('active', theme === 'light');
};

applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
btnDark.addEventListener('click',  () => applyTheme('dark'));
btnLight.addEventListener('click', () => applyTheme('light'));

/* ════════════════════════════════════════════
   3. ANNOUNCEMENTS — Storage + Ticker + Admin
   ════════════════════════════════════════════ */
const ANN_KEY = 'hf-announcements';

// Default announcements (shown first time)
const defaultAnnouncements = [
  '📢 No classes on Friday due to school event',
  '📋 Submit your OJT requirements by end of month',
  '🏆 Inter-school coding competition — sign up now!',
];

// Load from localStorage or use defaults
const loadAnnouncements = () => {
  const saved = localStorage.getItem(ANN_KEY);
  return saved ? JSON.parse(saved) : defaultAnnouncements;
};

// Save to localStorage
const saveAnnouncements = (list) => {
  localStorage.setItem(ANN_KEY, JSON.stringify(list));
};

// Rebuild the ticker HTML from current list
const renderTicker = (list) => {
  const separator = ' \u00a0\u00a0•\u00a0\u00a0 ';
  // Duplicate for seamless loop
  const content = [...list, ...list]
    .map(a => `<span>${a}${separator}</span>`)
    .join('');
  tickerTrack.innerHTML = content;
};

// Rebuild the admin list UI
const renderAdminList = (list) => {
  adminList.innerHTML = '';

  if (list.length === 0) {
    adminList.innerHTML = '<li style="color:var(--text-muted);font-size:0.8rem;padding:0.5rem;">No announcements yet.</li>';
    return;
  }

  list.forEach((text, index) => {
    const li = document.createElement('li');
    li.className = 'admin-list-item';

    li.innerHTML = `
      <span class="admin-item-text" id="item-text-${index}">${text}</span>
      <div class="admin-item-actions">
        <button class="admin-btn admin-btn--edit"   data-index="${index}">✏️ Edit</button>
        <button class="admin-btn admin-btn--delete" data-index="${index}">🗑 Delete</button>
      </div>
    `;

    // Edit button — turns text into inline input
    li.querySelector('.admin-btn--edit').addEventListener('click', () => {
      const span = document.getElementById(`item-text-${index}`);
      const currentText = span.textContent;

      // Replace span with input
      const input = document.createElement('input');
      input.type      = 'text';
      input.value     = currentText;
      input.className = 'admin-item-text editing';
      input.id        = `item-text-${index}`;
      span.replaceWith(input);
      input.focus();

      // Swap Edit button to Save button
      const editBtn = li.querySelector('.admin-btn--edit');
      editBtn.textContent  = '💾 Save';
      editBtn.classList.add('admin-btn--save');

      editBtn.addEventListener('click', () => {
        const updated = input.value.trim();
        if (!updated) return;
        const list = loadAnnouncements();
        list[index] = updated;
        saveAnnouncements(list);
        renderTicker(list);
        renderAdminList(list);
      }, { once: true });
    });

    // Delete button
    li.querySelector('.admin-btn--delete').addEventListener('click', () => {
      const list = loadAnnouncements();
      list.splice(index, 1);
      saveAnnouncements(list);
      renderTicker(list);
      renderAdminList(list);
    });

    adminList.appendChild(li);
  });
};

// Add new announcement
adminAddBtn.addEventListener('click', () => {
  const text = announcementInput.value.trim();
  if (!text) return;

  const list = loadAnnouncements();
  list.push(text);
  saveAnnouncements(list);
  renderTicker(list);
  renderAdminList(list);

  announcementInput.value = '';
  announcementInput.focus();
});

// Allow pressing Enter to add
announcementInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') adminAddBtn.click();
});

// Toggle admin panel visibility
adminToggle.addEventListener('click', () => {
  const isHidden = adminPanel.style.display === 'none';
  adminPanel.style.display = isHidden ? 'flex' : 'none';
  adminToggle.textContent  = isHidden ? '✖ Close Editor' : '⚙️ Edit Announcements';
  if (isHidden) renderAdminList(loadAnnouncements());
});

// ── Init ─────────────────────────────────────
const initialList = loadAnnouncements();
renderTicker(initialList);

/* ════════════════════════════════════════════
   4. TICKER PAUSE
   ════════════════════════════════════════════ */
let tickerPaused = false;
tickerPause.addEventListener('click', () => {
  tickerPaused = !tickerPaused;
  tickerTrack.classList.toggle('paused', tickerPaused);
  tickerPause.textContent = tickerPaused ? '▶' : '⏸';
});