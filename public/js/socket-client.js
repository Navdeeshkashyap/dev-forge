// Browser-side Socket.io — runs in the user's browser, not Node.js.
const socket = io();

// ── Toast helper ─────────────────────────────────────────────────────────────
function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Connection ────────────────────────────────────────────────────────────────
socket.on('connect', () => {
  console.log('[socket] connected — id:', socket.id);
});

socket.on('disconnect', () => {
  console.log('[socket] disconnected');
});

// ── Global events (shown on any page) ────────────────────────────────────────
socket.on('ticket:new', (data) => {
  showToast(`New ${data.category} complaint filed`);
});
