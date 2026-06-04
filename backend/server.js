require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Authentication & Token Check Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header' });
  }

  const apiKey = authHeader.split(' ')[1];

  const query = `
    SELECT k.id as key_id, k.org_id, k.status, o.token_balance 
    FROM API_Keys k
    JOIN Organizations o ON k.org_id = o.id
    WHERE k.key_string = ?
  `;

  db.get(query, [apiKey], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(401).json({ error: 'Invalid API Key' });
    }
    if (row.status !== 'active') {
      return res.status(403).json({ error: 'API Key is revoked' });
    }
    if (row.token_balance <= 0) {
      return res.status(403).json({ error: 'Insufficient token balance' });
    }

    // Attach to request
    req.auth = {
      key_id: row.key_id,
      org_id: row.org_id,
      token_balance: row.token_balance
    };
    next();
  });
};

// Core Route
app.post('/api/v1/generate', authMiddleware, async (req, res) => {
  const { prompt } = req.body;
  
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const ollamaUrl = process.env.OLLAMA_URL;
  if (!ollamaUrl) {
    return res.status(500).json({ error: 'OLLAMA_URL environment variable is not configured' });
  }

  try {
    // Forward the prompt to the Ollama endpoint.
    // The exact structure can be adjusted based on the actual model name and endpoint.
    const ollamaResponse = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        model: 'llama3.2', // User specified Llama 3.2 1B
        prompt: prompt,
        stream: false
      })
    });

    if (!ollamaResponse.ok) {
      const errText = await ollamaResponse.text();
      return res.status(502).json({ error: 'Error from Ollama endpoint', details: errText });
    }

    const data = await ollamaResponse.json();
    const responseText = data.response || '';

    // Calculate tokens
    const promptWords = prompt.trim().split(/\s+/).length || 0;
    const responseWords = responseText.trim().split(/\s+/).length || 0;
    const estimatedTokens = Math.ceil((promptWords + responseWords) * 1.3);

    // Deduct tokens and log in ledger
    db.serialize(() => {
      db.run(
        `UPDATE Organizations SET token_balance = token_balance - ? WHERE id = ?`,
        [estimatedTokens, req.auth.org_id],
        function(err) {
          if (err) console.error('Failed to update token balance', err);
        }
      );

      db.run(
        `INSERT INTO Token_Ledger (org_id, api_key_id, tokens_used) VALUES (?, ?, ?)`,
        [req.auth.org_id, req.auth.key_id, estimatedTokens],
        function(err) {
          if (err) console.error('Failed to insert into Token_Ledger', err);
        }
      );
    });

    // Return the response to the client
    return res.json({
      response: responseText,
      usage: {
        estimated_tokens: estimatedTokens
      }
    });

  } catch (error) {
    console.error('Error proxying request:', error);
    return res.status(500).json({ error: 'Failed to process request. Make sure Ollama is running and accessible.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Proxy server is running on port ${PORT}`);
});
