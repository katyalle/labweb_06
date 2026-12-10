const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        rating: Number(formData.get('rating'))
    };

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();

        if (response.ok) {
            statusEl.textContent = result.message;
            statusEl.style.color = 'green';
            form.reset();
        } else {
            statusEl.textContent = result.error || result.message || 'Error';
            statusEl.style.color = 'red';
        }
    } catch (err) {
        statusEl.textContent = 'Network error. Is the server running?';
        statusEl.style.color = 'red';
    }
});