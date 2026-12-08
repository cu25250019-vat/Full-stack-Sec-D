// DELIBERATELY VULNERABLE - for local lab use only. Never deploy.
const fs = require('fs');
const path = require('path');
const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: false }));

const comments = []; // stored on the server, shown to every visitor

app.use(express.static(path.join(__dirname, 'public')));
const page = fs.readFileSync(path.join(__dirname, 'views', 'index.html'), 'utf8');

app.get('/', (req, res) => {
  // BUG: user input is placed into HTML without encoding
  const list = comments.map(c => `<li>${c}</li>`).join('');
  res.send(page
    .replace('{{mode}}', 'vulnerable')
    .replace('{{label}}', 'VULNERABLE version')
    .replace('{{comments}}', () => list));
});

app.post('/comment', (req, res) => {
  comments.push(String(req.body.comment || ''));
  res.redirect('/');
});

app.listen(3000, '127.0.0.1', () => console.log('Vulnerable app: http://localhost:3000'));
