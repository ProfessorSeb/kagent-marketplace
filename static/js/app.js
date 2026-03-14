// ── State ──
let currentSort = 'trending';
let currentCategory = 'all';
let searchQuery = '';

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  renderCategoryFilters();
  renderAgents();
  animateCounters();
  bindEvents();
});

// ── Animated Counters ──
function animateCounters() {
  const agents = DATA.agents;
  const totalAgents = agents.length;
  const totalDownloads = agents.reduce((s, a) => s + a.downloads, 0);
  const totalAuthors = new Set(agents.map(a => a.author)).size;

  animateNumber(document.getElementById('stat-agents'), totalAgents);
  animateNumber(document.getElementById('stat-downloads'), totalDownloads);
  animateNumber(document.getElementById('stat-authors'), totalAuthors);
}

function animateNumber(el, target) {
  const duration = 1200;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ── Category Filters ──
function renderCategoryFilters() {
  const container = document.getElementById('category-filters');
  const allBtn = document.createElement('button');
  allBtn.className = 'filter-pill active';
  allBtn.dataset.category = 'all';
  allBtn.textContent = 'All';
  container.appendChild(allBtn);

  DATA.categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'filter-pill';
    btn.dataset.category = cat.id;
    btn.textContent = cat.icon + ' ' + cat.label;
    container.appendChild(btn);
  });
}

// ── Sorting ──
function getScore(agent) {
  const now = Date.now();
  const submitted = new Date(agent.submitted_at).getTime();
  const daysSince = (now - submitted) / (1000 * 60 * 60 * 24);
  const recencyBonus = Math.max(0, 100 - daysSince);

  switch (currentSort) {
    case 'trending':
      return (agent.stars * 4) + (agent.downloads * 3) + (recencyBonus * 1.5) + (agent.verified ? 150 : 0);
    case 'downloads':
      return agent.downloads;
    case 'stars':
      return agent.stars;
    case 'newest':
      return submitted;
    default:
      return 0;
  }
}

// ── Render Agents ──
function renderAgents() {
  const grid = document.getElementById('agent-grid');
  const noResults = document.getElementById('no-results');
  grid.innerHTML = '';

  let agents = [...DATA.agents];

  // Filter by category
  if (currentCategory !== 'all') {
    agents = agents.filter(a => a.category === currentCategory);
  }

  // Filter by search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    agents = agents.filter(a =>
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.author.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.tags.some(t => t.includes(q))
    );
  }

  // Sort
  agents.sort((a, b) => getScore(b) - getScore(a));

  if (agents.length === 0) {
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';

  agents.forEach((agent, i) => {
    const card = document.createElement('div');
    card.className = 'agent-card' + (agent.featured ? ' featured' : '');
    card.style.animationDelay = (i * 0.06) + 's';
    card.onclick = () => openModal(agent);

    const sourceIcon = agent.docker_image ? '\ud83d\udc33' : '\ud83d\udce6';
    const sourceLabel = formatSourceType(agent.source_type);

    card.innerHTML =
      '<div class="card-rank">#' + (i + 1) + '</div>' +
      '<div class="card-header">' +
        '<span class="card-name">' + escapeHtml(agent.name) + '</span>' +
        (agent.verified ? '<span class="verified-badge" title="Verified">\u2713</span>' : '') +
      '</div>' +
      '<div class="card-author">by <a href="' + escapeHtml(agent.author_github) + '" target="_blank" onclick="event.stopPropagation()">' + escapeHtml(agent.author) + '</a></div>' +
      '<div class="card-desc">' + escapeHtml(agent.description) + '</div>' +
      '<div class="card-tags">' + agent.tags.slice(0, 4).map(t => '<span class="tag">' + escapeHtml(t) + '</span>').join('') + '</div>' +
      '<div class="card-footer">' +
        '<span>\u2b50 ' + agent.stars.toLocaleString() + '</span>' +
        '<span>\u2b07 ' + agent.downloads.toLocaleString() + '</span>' +
        '<span class="source-badge">' + sourceIcon + ' ' + sourceLabel + '</span>' +
      '</div>';

    grid.appendChild(card);
  });
}

function formatSourceType(type) {
  var map = {
    github_repo: 'repo',
    docker_image: 'docker',
    helm_chart: 'helm',
    npm_package: 'npm',
    pip_package: 'pip',
    raw_yaml: 'yaml'
  };
  return map[type] || type;
}

// ── Modal ──
function openModal(agent) {
  var overlay = document.getElementById('modal-overlay');
  var body = document.getElementById('modal-body');

  var catObj = DATA.categories.find(c => c.id === agent.category);
  var catLabel = catObj ? catObj.icon + ' ' + catObj.label : agent.category;
  var date = new Date(agent.submitted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  var html =
    '<div class="modal-header">' +
      '<div class="modal-title" id="modal-title">' +
        escapeHtml(agent.name) +
        (agent.verified ? ' <span class="verified-badge" title="Verified">\u2713</span>' : '') +
      '</div>' +
      '<div class="modal-meta">' +
        '<span>by <a href="' + escapeHtml(agent.author_github) + '" target="_blank">' + escapeHtml(agent.author) + '</a></span>' +
        '<span>' + catLabel + '</span>' +
        '<span>' + date + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="modal-desc">' + escapeHtml(agent.description) + '</div>' +
    '<div class="modal-stats">' +
      '<div class="modal-stat"><div class="modal-stat-val">' + agent.stars.toLocaleString() + '</div><div class="modal-stat-label">Stars</div></div>' +
      '<div class="modal-stat"><div class="modal-stat-val">' + agent.downloads.toLocaleString() + '</div><div class="modal-stat-label">Downloads</div></div>' +
    '</div>' +
    '<div class="install-block">' +
      '<div class="install-label">Install</div>' +
      '<div class="install-code">' + escapeHtml(agent.install_command) + '</div>' +
      '<button class="copy-btn" data-copy="' + escapeAttr(agent.install_command) + '">Copy</button>' +
    '</div>';

  if (agent.docker_image) {
    html +=
      '<div class="install-block">' +
        '<div class="install-label">Docker Image</div>' +
        '<div class="install-code">' + escapeHtml(agent.docker_image) + '</div>' +
        '<button class="copy-btn" data-copy="' + escapeAttr(agent.docker_image) + '">Copy</button>' +
      '</div>';
  }

  html +=
    '<div class="modal-actions">' +
      '<a href="' + escapeHtml(agent.source_url) + '" target="_blank" class="btn btn-primary">View Source \u2192</a>' +
      (agent.docker_image ? '<a href="' + escapeHtml(agent.source_url) + '" target="_blank" class="btn btn-blue">Docker Hub</a>' : '') +
    '</div>';

  body.innerHTML = html;

  // Bind copy buttons
  body.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      copyText(this.dataset.copy, this);
    });
  });

  overlay.classList.add('open');
  document.getElementById('modal-close').focus();
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    var original = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = original; }, 1500);
  });
}

// ── Events ──
function bindEvents() {
  // Search
  document.getElementById('search-input').addEventListener('input', function(e) {
    searchQuery = e.target.value.trim();
    renderAgents();
  });

  // Category filters
  document.getElementById('category-filters').addEventListener('click', function(e) {
    if (!e.target.classList.contains('filter-pill')) return;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    e.target.classList.add('active');
    currentCategory = e.target.dataset.category;
    renderAgents();
  });

  // Sort tabs
  document.querySelectorAll('.sort-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.sort-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      currentSort = this.dataset.sort;
      renderAgents();
    });
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
  });
}

// ── Utilities ──
function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
