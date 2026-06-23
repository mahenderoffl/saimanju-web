(() => {
  const statusEl = document.getElementById('receipt-status');
  const statusContainer = document.getElementById('receipt-status-container');
  const contentEl = document.getElementById('receipt-content');
  const actionsEl = document.getElementById('receipt-actions');
  const grid = document.getElementById('receipt-grid');
  const dateEl = document.getElementById('print-date');

  const params = new URLSearchParams(window.location.search);
  const bookingId = params.get('booking_id') || `SMDS-${Math.floor(100000 + Math.random() * 900000)}`;
  const name = params.get('name');
  const phone = params.get('phone');
  const course = params.get('course') || params.get('course_type');
  const timing = params.get('timing') || params.get('preferred_time');

  if (!name || !phone) {
    statusEl.textContent = 'Error: Missing booking details.';
    document.querySelector('.loading-spinner').style.display = 'none';
    return;
  }

  const today = new Date();
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  dateEl.textContent = `Date: ${today.toLocaleDateString('en-IN', options)}`;

  try {
    statusContainer.style.display = 'none';
    contentEl.style.display = 'block';
    actionsEl.style.display = 'flex';

    grid.innerHTML = `
      <div class="grid-item full-width">
        <strong>Booking Reference ID</strong>
        <span class="mono-text" style="font-size: 1.4rem;">${bookingId}</span>
      </div>
      <div class="grid-item">
        <strong>Student Name</strong>
        <span>${name}</span>
      </div>
      <div class="grid-item">
        <strong>Phone Number</strong>
        <span class="mono-text">${phone}</span>
      </div>
      <div class="grid-item">
        <strong>Course Selected</strong>
        <span>${course}</span>
      </div>
      <div class="grid-item">
        <strong>Preferred Timing</strong>
        <span>${timing}</span>
      </div>
    `;
  } catch (err) {
    document.querySelector('.loading-spinner').style.display = 'none';
    statusEl.textContent = 'Unable to render receipt data. Please contact support.';
    statusEl.style.color = '#ef4444';
  }
})();
