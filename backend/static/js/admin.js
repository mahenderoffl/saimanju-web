(() => {
    const tokenMeta = document.querySelector('meta[name="csrf-token"]');
    const token = tokenMeta ? tokenMeta.getAttribute('content') : '';
    const forms = document.querySelectorAll('.status-form');

    forms.forEach((form) => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const action = form.getAttribute('action');
            const status = form.querySelector('select[name="status"]').value;

            const body = new URLSearchParams();
            body.set('csrf_token', token);
            body.set('status', status);

            try {
                const res = await fetch(action, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-Token': token,
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: body.toString(),
                });
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || 'Failed to update status');
                }
            } catch (err) {
                alert(err.message || 'Failed to update status');
            }
        });
    });
})();
