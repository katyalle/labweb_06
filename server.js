const restify = require('restify');
const path = require('node:path');
const { mkdir, appendFile } = require('node:fs/promises');
const { randomUUID } = require('node:crypto');

const HOST = '0.0.0.0';
const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'feedback.jsonl');

const server = restify.createServer({ name: 'lab6-server' });

server.use(restify.plugins.bodyParser({ maxBodySize: 10 * 1024, mapParams: false }));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(body) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return 'Request body must be a JSON object.';
    }
    const { name, email, subject, message, rating } = body;
    if (typeof name !== 'string' || typeof email !== 'string' ||
        typeof subject !== 'string' || typeof message !== 'string') {
        return 'Name, email, subject and message must be strings.';
    }
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
        return 'All fields are required.';
    }
    if (name.trim().length > 100) return 'Name is too long (max 100).';
    if (email.trim().length > 254) return 'Email is too long.';
    if (subject.trim().length > 150) return 'Subject is too long (max 150).';
    if (message.trim().length > 2000) return 'Message is too long (max 2000).';
    if (!EMAIL_RE.test(email.trim())) return 'A valid email address is required.';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return 'Rating must be an integer from 1 to 5.';
    }
    return null;
}
server.post('/api/contact', async (req, res) => {
    const error = validate(req.body);
    if (error) {
        res.send(400, { ok: false, error });
        return;
    }
    const { name, email, subject, message, rating } = req.body;
    const record = {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        rating
    };
    try {
        await mkdir(DATA_DIR, { recursive: true });
        await appendFile(DATA_FILE, JSON.stringify(record) + '\n', 'utf8');
        res.send(201, { ok: true, message: 'Feedback saved locally.', id: record.id });
    } catch (err) {
        console.error('Failed to save feedback:', err);
        res.send(500, { ok: false, error: 'Internal server error.' });
    }
});
const serveFiles = restify.plugins.serveStatic({
    directory: PUBLIC_DIR,
    default: 'index.html'
});
server.get('/*', (req, res, next) => {
    serveFiles(req, res, (err) => {
        if (err) {
            res.send(404, { ok: false, error: 'Not found.' });
            return next(false);
        }
        return next();
    });
});
server.listen(PORT, HOST, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});