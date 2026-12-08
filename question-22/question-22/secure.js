const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const app = express();

// FIX 1: security headers and a strict Content-Security-Policy
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"], // blocks inline scripts and event handlers
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

const comments = [];

// FIX 2: output encoding
const escapeHtml = s => s.replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

app.use(express.static(path.join(__dirname, 'public')));
const page = fs.readFileSync(path.join(__dirname, 'views', 'index.html'), 'utf8');

app.get('/', (req, res) => {
  const list = comments.map(c => `<li>${escapeHtml(c)}</li>`).join('');
  res.send(page
    .replace('{{mode}}', 'secure')
    .replace('{{label}}', 'SECURE version')
    .replace('{{comments}}', () => list));
});

app.post('/comment', (req, res) => {
  const text = String(req.body.comment || '').trim().slice(0, 500);
  if (text) comments.push(text);
  res.redirect('/');
});

app.listen(3001, '127.0.0.1', () => console.log('Secure app: http://localhost:3001'));
