async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: opts.body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...opts,
    body: opts.body instanceof FormData ? opts.body : (opts.body ? JSON.stringify(opts.body) : undefined)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function showToast(msg) {
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="tick">✓</span><span>${msg}</span>`;
  wrap.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 3000);
}

const STATUS_CLASS = {
  "New": "p-new", "Assigned": "p-assigned", "In Progress": "p-progress",
  "Waiting for User": "p-waiting", "Reopened": "p-reopened",
  "Resolved": "p-resolved", "Closed": "p-closed"
};
const PRIO_COLOR = { High: "#dc2626", Medium: "#d97706", Low: "#16a34a" };

function statusPill(status) {
  return `<span class="pill ${STATUS_CLASS[status] || 'p-new'}"><span class="dot"></span>${status}</span>`;
}
function prioLabel(p) {
  return `<span class="prio-dot" style="background:${PRIO_COLOR[p]}"></span>${p}`;
}

async function requireSession(role, loginPath = '/login.html', meEndpoint = '/api/me') {
  const { user } = await api(meEndpoint);
  if (!user || (role && user.role !== role)) {
    window.location.href = loginPath;
    return null;
  }
  return user;
}

async function logout(redirectPath = '/login.html', logoutEndpoint = '/api/logout') {
  await api(logoutEndpoint, { method: 'POST' });
  window.location.href = redirectPath;
}
