(() => {
  const statusEl = document.getElementById('receipt-status');
  const statusContainer = document.getElementById('receipt-status-container');
  const contentEl = document.getElementById('receipt-content');
  const actionsEl = document.getElementById('receipt-actions');
  const grid = document.getElementById('receipt-grid');
  const dateEl = document.getElementById('print-date');

  const bookingId = new URLSearchParams(window.location.search).get('booking_id');

  if (!bookingId) {
    statusEl.textContent = 'Error: Missing booking ID.';
    document.querySelector('.loading-spinner').style.display = 'none';
    return;
  }

  const today = new Date();
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  dateEl.textContent = `Date: ${today.toLocaleDateString('en-IN', options)}`;

  fetch(`/api/receipt?booking_id=${encodeURIComponent(bookingId)}`)
    .then(r => r.json().then(data => ({ ok: r.ok, data })))
    .then(({ ok, data }) => {
      if (!ok) throw new Error(data.error || 'Failed to load receipt');
      const b = data.booking;

      statusContainer.style.display = 'none';
      contentEl.style.display = 'block';
      actionsEl.style.display = 'flex';

      grid.innerHTML = `
        <div class="grid-item full-width">
          <strong>Booking Reference ID</strong>
          <span class="mono-text" style="font-size: 1.4rem;">${b.id}</span>
        </div>
        <div class="grid-item">
          <strong>Student Name</strong>
          <span>${b.name}</span>
        </div>
        <div class="grid-item">
          <strong>Phone Number</strong>
          <span class="mono-text">${b.phone}</span>
        </div>
        <div class="grid-item">
          <strong>Course Selected</strong>
          <span>${b.course_type}</span>
        </div>
        <div class="grid-item">
          <strong>Preferred Timing</strong>
          <span>${b.preferred_time}</span>
        </div>
      `;
    })
    .catch(err => {
      document.querySelector('.loading-spinner').style.display = 'none';
      statusEl.textContent = err.message || 'Unable to load receipt data. Please contact support.';
      statusEl.style.color = '#ef4444';
    });
})();
