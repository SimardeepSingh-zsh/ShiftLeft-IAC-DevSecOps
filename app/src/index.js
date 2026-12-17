const express = require('express');

const app = express();
app.disable('x-powered-by');
const port = process.env.PORT || 3000;

// Simple health endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Example "secure" endpoint (no user input eval, no secrets in code)
app.get('/greet', (req, res) => {
  const name = (req.query.name || 'world').toString().slice(0, 50);
  res.json({ message: `Hello, ${name}!` });
});

// Example insecure pattern, kept on purpose so Semgrep has something to catch.
// It is remote code execution, so it is only registered when you explicitly
// opt in with ENABLE_INSECURE_DEMO=true. Never set that outside a sandbox.
if (process.env.ENABLE_INSECURE_DEMO === 'true') {
  app.get('/insecure-eval', (req, res) => {
    const userInput = req.query.code;
    // DO NOT DO THIS IN REAL CODE – used only for SAST demo
    // eslint-disable-next-line no-eval
    const result = eval(userInput || '1+1');
    res.json({ result });
  });
}

if (require.main === module) {
  app.listen(port, () => {
    console.log(`App listening on port ${port}`);
  });
}

module.exports = app;
