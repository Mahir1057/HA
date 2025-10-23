// fetch stats and update UI
async function refresh() {
  try {
    const res = await fetch('/api/stats');
    const json = await res.json();
    document.getElementById('host').textContent = json.host;
    document.getElementById('time').textContent = new Date(json.timestamp).toLocaleString();
    document.getElementById('uptime').textContent = json.uptimeSeconds;
    document.getElementById('visits').textContent = json.visitCount;
    document.getElementById('json').textContent = JSON.stringify(json, null, 2);
  } catch (err) {
    document.getElementById('json').textContent = 'Error fetching stats: ' + err;
  }
}

document.getElementById('btnVisit').addEventListener('click', async () => {
  try {
    const r = await fetch('/api/visit', { method: 'POST' });
    const j = await r.json();
    document.getElementById('visits').textContent = j.visitCount;
  } catch (e) {
    alert('Visit failed: ' + e);
  }
});

// demo login
document.getElementById('btnLogin').addEventListener('click', () => {
  const user = document.getElementById('username').value || 'demo';
  const modal = bootstrap.Modal.getInstance(document.getElementById('demoLogin'));
  modal.hide();
  alert(`Welcome ${user} — this is a demo login.`);
});

// refresh every 4 seconds so you can see host change when ALB load balances
refresh();
setInterval(refresh, 4000);
