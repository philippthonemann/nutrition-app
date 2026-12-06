import { AI_MODEL } from '../lib/ai-model.js';
import { requireOwner } from '../lib/require-owner.js';

export default async function handler(req, res) {
  
  if (req.method !== 'POST') return res.status(405).end();
  if (!await requireOwner(req, res)) return;

  try {
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body);
    if (!body) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      body = JSON.parse(Buffer.concat(chunks).toString());
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': (process.env.ANTHROPIC_API_KEY || process.env.VITE_ANTHROPIC_API_KEY),
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ ...body, model: AI_MODEL }),
    });
    const data = await response.json();
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
