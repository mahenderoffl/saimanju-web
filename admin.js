(() => {
  const loginSection = document.getElementById('login-section') || document.getElementById('login-card');
  const dashboardSection = document.getElementById('dashboard-section') || document.getElementById('dashboard-card');
  const msg = document.getElementById('login-msg');
  const rows = document.getElementById('rows');
  const pageLabel = document.getElementById('page-label');
  let page = 1;
  let totalPages = 1;

  // SECURITY: Always start with dashboard hidden. Never assume authenticated.
  if (dashboardSection) dashboardSection.classList.add('hidden');
  if (loginSection) loginSection.classList.remove('hidden');

  function showLogin() {
    if (loginSection) loginSection.classList.remove('hidden');
    if (dashboardSection) dashboardSection.classList.add('hidden');
  }

  function showDashboard() {
    if (loginSection) loginSection.classList.add('hidden');
    if (dashboardSection) dashboardSection.classList.remove('hidden');
  }

  function filters() {
    return {
      phone: document.getElementById('f-phone')?.value.trim() || '',
      status: document.getElementById('f-status')?.value || '',
      date_from: document.getElementById('f-from')?.value || '',
      date_to: document.getElementById('f-to')?.value || '',
      page: String(page)
    };
  }

  function qs(obj) {
    const p = new URLSearchParams();
    Object.keys(obj).forEach(k => obj[k] && p.set(k, obj[k]));
    return p.toString();
  }

  async function loadBookings() {
    const r = await fetch(`/api/admin/bookings?${qs(filters())}`, { cache: 'no-store' });
    if (r.status === 401) {
      showLogin();
      throw new Error('Unauthorized');
    }

    const data = await r.json();
    if (!r.ok) throw new Error(data.error || 'Failed loading bookings');

    totalPages = data.total_pages || 1;
    if (pageLabel) pageLabel.textContent = `Page ${data.page} / ${totalPages}`;

    if (!rows) return;
    rows.innerHTML = (data.items || []).map(b => `
      <tr>
        <td>${new Date(b.created_at).toLocaleString()}</td>
        <td>${b.id}</td>
        <td>${b.name}</td>
        <td><a href="tel:${b.phone}">${b.phone}</a></td>
        <td>${b.course_type}</td>
        <td>${b.preferred_time}</td>
        <td>
          <select data-id="${b.id}" class="st">
            <option ${b.status === 'New' ? 'selected' : ''}>New</option>
            <option ${b.status === 'Called' ? 'selected' : ''}>Called</option>
            <option ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
          </select>
        </td>
        <td><button data-id="${b.id}" class="save">Save</button></td>
      </tr>
    `).join('');

    document.querySelectorAll('.save').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const sel = document.querySelector(`.st[data-id="${id}"]`);
        const status = sel?.value;
        const res = await fetch('/api/admin/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ booking_id: id, status })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok) alert(out.error || 'Update failed');
      });
    });
  }

  // Login form submit
  document.getElementById('login-btn')?.addEventListener('click', async () => {
    const username = document.getElementById('u')?.value.trim() || '';
    const password = document.getElementById('p')?.value || '';

    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (msg) msg.textContent = data.error || 'Login failed';
      return;
    }

    if (msg) msg.textContent = '';
    showDashboard();
    loadBookings();
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    showLogin();
  });

  // Filter / pagination
  document.getElementById('apply-btn')?.addEventListener('click', () => { page = 1; loadBookings(); });
  document.getElementById('prev-btn')?.addEventListener('click', () => { page = Math.max(1, page - 1); loadBookings(); });
  document.getElementById('next-btn')?.addEventListener('click', () => { page = Math.min(totalPages, page + 1); loadBookings(); });

  // Password / username toggle visibility
  function bindToggle(inputId, buttonId, showLabel, hideLabel) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);
    if (!input || !button) return;
    button.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      button.textContent = showing ? 'Show' : 'Hide';
      button.setAttribute('aria-label', showing ? showLabel : hideLabel);
      button.setAttribute('aria-pressed', showing ? 'false' : 'true');
    });
  }
  bindToggle('u', 'u-toggle', 'Show username', 'Hide username');
  bindToggle('p', 'pw-toggle', 'Show password', 'Hide password');

  // Testimonial Tab Logic
  const tabLeads = document.getElementById('tab-leads');
  const tabReviews = document.getElementById('tab-reviews');
  const secLeads = document.getElementById('section-leads');
  const secReviews = document.getElementById('section-reviews');
  const revRows = document.getElementById('review-rows');

  if (tabLeads && tabReviews) {
    tabLeads.addEventListener('click', () => {
      tabLeads.style.borderColor = 'var(--gold-bright)';
      tabLeads.style.color = 'var(--gold-bright)';
      tabReviews.style.borderColor = 'var(--border)';
      tabReviews.style.color = 'var(--text)';
      secLeads.classList.remove('hidden');
      secReviews.classList.add('hidden');
    });

    tabReviews.addEventListener('click', () => {
      tabReviews.style.borderColor = 'var(--gold-bright)';
      tabReviews.style.color = 'var(--gold-bright)';
      tabLeads.style.borderColor = 'var(--border)';
      tabLeads.style.color = 'var(--text)';
      secReviews.classList.remove('hidden');
      secLeads.classList.add('hidden');
      loadTestimonials();
    });
  }

  async function loadTestimonials() {
    if (!revRows) return;
    revRows.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading reviews...</td></tr>';
    try {
      const r = await fetch('/api/admin/testimonials', { cache: 'no-store' });
      if (r.status === 401) return showLogin();
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Failed to load testimonials');

      if (!data.items || data.items.length === 0) {
        revRows.innerHTML = '<tr><td colspan="5" style="text-align:center;">No testimonials found.</td></tr>';
        return;
      }

      revRows.innerHTML = data.items.map(t => `
        <tr>
          <td>${new Date(t.created_at).toLocaleDateString()}</td>
          <td style="font-weight: 600;">${t.name}</td>
          <td style="color: var(--gold-bright);">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</td>
          <td style="max-width: 400px; white-space: normal;">${t.text}</td>
          <td><button data-tid="${t.id}" class="del-review btn-outline" style="color: #ef4444; border-color: rgba(239,68,68,0.3);">Delete</button></td>
        </tr>
      `).join('');

      document.querySelectorAll('.del-review').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('Are you sure you want to permanently delete this testimonial?')) return;
          const id = btn.getAttribute('data-tid');
          btn.textContent = 'Deleting...';
          btn.disabled = true;
          try {
            const res = await fetch('/api/admin/testimonial-delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ testimonial_id: id })
            });
            if (!res.ok) throw new Error('Deletion failed');
            loadTestimonials();
          } catch (err) {
            alert(err.message);
            btn.textContent = 'Delete';
            btn.disabled = false;
          }
        });
      });
    } catch (err) {
      revRows.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#ef4444;">${err.message}</td></tr>`;
    }
  }

  // ============================================================
  //  HARD AUTH GATE — Runs on every single page load
  //  cache: 'no-store' = browser CANNOT serve a stale cached
  //  auth response. Server MUST validate the JWT cookie every time.
  //  If the server says no → login screen. No exceptions.
  // ============================================================
  (async () => {
    try {
      const r = await fetch('/api/admin/verify', { cache: 'no-store' });
      if (r.ok) {
        showDashboard();
        loadBookings();
      } else {
        showLogin();
      }
    } catch (_) {
      showLogin(); // Network error → safe default
    }
  })();

})();
