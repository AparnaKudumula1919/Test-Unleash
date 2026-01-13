import express from 'express';
import cors from 'cors';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbFile = join(__dirname, 'data', 'annotations.json');
const adapter = new JSONFile(dbFile);
const db = new Low(adapter, { annotations: [] });

await db.read();

if (!db.data) {
  db.data = { annotations: [] };
  await db.write();
}


app.get('/api/annotations', async (req, res) => {
  try {
    await db.read();
    res.json(db.data.annotations);
  } catch (error) {
    console.error('Error fetching annotations:', error);
    res.status(500).json({ error: 'Failed to fetch annotations' });
  }
});

app.post('/api/annotations', async (req, res) => {
  try {
    const { position, text } = req.body;

    if (!position || !position.x || !position.y || !position.z) {
      return res.status(400).json({ error: 'Position (x, y, z) is required' });
    }

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Check max 256 bytes
    const textBytes = Buffer.byteLength(text, 'utf8');
    if (textBytes > 256) {
      return res.status(400).json({ error: 'Text must be 256 bytes or less' });
    }

    const newAnnotation = {
      id: randomUUID(),
      position: {
        x: parseFloat(position.x),
        y: parseFloat(position.y),
        z: parseFloat(position.z),
      },
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    await db.read();
    db.data.annotations.push(newAnnotation);
    await db.write();

    res.status(201).json(newAnnotation);
  } catch (error) {
    console.error('Error creating annotation:', error);
    res.status(500).json({ error: 'Failed to create annotation' });
  }
});

app.delete('/api/annotations/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await db.read();
    const index = db.data.annotations.findIndex((ann) => ann.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Annotation not found' });
    }

    db.data.annotations.splice(index, 1);
    await db.write();

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting annotation:', error);
    res.status(500).json({ error: 'Failed to delete annotation' });
  }
});
app.get('/', (req, res) => {
  res.json({ 
    message: 'Annotations API Server',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      annotations: 'GET /api/annotations',
      createAnnotation: 'POST /api/annotations',
      deleteAnnotation: 'DELETE /api/annotations/:id'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Database file: ${dbFile}`);
});