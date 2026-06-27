const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { Groq } = require('groq-sdk');
const pdfParse = require('pdf-parse');
const authRoutes = require('./src/routes/auth');
require('dotenv').config();

const app = express();
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// MongoDB Atlas connection
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ MongoDB connection error:', err.message));
}

// Auth routes
app.use('/api/auth', authRoutes);



const upload = multer({ dest: 'uploads/' });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Load mock data
const contractsPath = path.join(__dirname, 'src', 'data', 'contracts.json');
let contracts = [];
try {
  const data = fs.readFileSync(contractsPath, 'utf8');
  contracts = JSON.parse(data);
} catch (err) {
  console.error('Error loading mock data:', err);
}

// 1. Get all contracts
app.get('/api/contracts', (req, res) => {
  res.json(contracts);
});

// 2. Get single contract
app.get('/api/contracts/:id', (req, res) => {
  const contract = contracts.find(c => c.id === req.params.id);
  if (contract) {
    res.json(contract);
  } else {
    res.status(404).json({ error: 'Contract not found' });
  }
});

// 3. Mock File Upload
app.post('/api/contracts/upload', upload.single('file'), async (req, res) => {
  const { title, counterparty, type, status, expirationDate } = req.body;
  
  let riskScore = 0;
  
  try {
    if (req.file) {
      const dataBuffer = fs.readFileSync(req.file.path);
      const data = await pdfParse(dataBuffer);
      const extractedText = data.text.substring(0, 15000); // Limit context size
      
      const prompt = `Review the following contract text and calculate an overall risk score from 0 to 100, where 0 is no risk and 100 is extremely high risk. Consider standard legal risks like liability caps, auto-renewals, non-standard termination, governing law issues, etc.
Respond ONLY with the integer score, nothing else.

Contract Text:
"${extractedText}"`;

      const response = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama3-8b-8192',
        temperature: 0.1,
      });
      
      const scoreString = response.choices[0].message.content.trim();
      const match = scoreString.match(/\d+/);
      if (match) {
        riskScore = parseInt(match[0], 10);
        if (riskScore > 100) riskScore = 100;
      }
    }
  } catch (err) {
    console.error("AI Analysis Error:", err);
    riskScore = 50; // Fallback score
  }
  
  const newContract = {
    id: "c-new-" + Date.now(),
    title: title || (req.file ? req.file.originalname : "Newly Uploaded Contract"),
    counterparty: counterparty || "Unknown Entity",
    type: type || "Unknown",
    department: "Uncategorized",
    status: status || "Under Review",
    uploadDate: new Date().toISOString(),
    effectiveDate: null,
    expirationDate: expirationDate ? new Date(expirationDate).toISOString() : null,
    governingLaw: "Unknown",
    renewalType: "Unknown",
    riskScore: riskScore,
    owner: "Current User",
    tags: [],
    clauses: [],
    obligations: []
  };

  res.json({
    success: true,
    message: 'File uploaded and extracted successfully. Ready for review.',
    mockExtractedData: newContract
  });
});

// 3.5. Save Extracted Contract
app.post('/api/contracts/save', (req, res) => {
  const contract = req.body;
  if (!contract.id) {
    contract.id = "c-new-" + Date.now();
  }
  contracts.push(contract);
  
  try {
    fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2), 'utf8');
    res.json({ success: true, message: 'Contract saved successfully.' });
  } catch (err) {
    console.error('Error saving contract to file:', err);
    res.status(500).json({ error: 'Failed to save contract' });
  }
});



// 4. Save Reviewer Note
const notesPath = path.join(__dirname, 'src', 'data', 'notes.json');
let notes = [];
try {
  if (fs.existsSync(notesPath)) {
    notes = JSON.parse(fs.readFileSync(notesPath, 'utf8'));
  }
} catch (err) {
  notes = [];
}

app.post('/api/notes/save', (req, res) => {
  const noteData = { ...req.body, id: 'note-' + Date.now() };
  // Replace existing note for the same clauseId, or add new
  const existingIdx = notes.findIndex(n => n.clauseId === noteData.clauseId);
  if (existingIdx >= 0) {
    notes[existingIdx] = noteData;
  } else {
    notes.push(noteData);
  }
  try {
    fs.writeFileSync(notesPath, JSON.stringify(notes, null, 2), 'utf8');
    res.json({ success: true, message: 'Note saved successfully.' });
  } catch (err) {
    console.error('Error saving note:', err);
    res.status(500).json({ error: 'Failed to save note' });
  }
});

app.get('/api/notes', (req, res) => {
  res.json(notes);
});

// 5. AI Chat Endpoint
app.post('/api/ai/chat', async (req, res) => {
  const { question, contractId } = req.body;
  
  let contextData = '';
  if (contractId) {
    const contract = contracts.find(c => c.id === contractId);
    if (contract) contextData = JSON.stringify(contract, null, 2);
  } else {
    // portfolio mode
    contextData = JSON.stringify(contracts.map(c => ({id: c.id, title: c.title, counterparty: c.counterparty, expirationDate: c.expirationDate})), null, 2);
  }

  const prompt = `You are an AI assistant for a Legal Contract Intelligence Platform. Answer the following question based ONLY on the provided contract data context.
Context:
${contextData}

Question: ${question}

Provide a concise answer and cite any relevant clause types or contract titles.`;

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: prompt }
      ],
      model: 'llama3-8b-8192',
      temperature: 0.1,
    });
    
    res.json({
      answer: chatCompletion.choices[0].message.content,
      confidence: 0.92,
      citations: contractId ? ['Overview', 'Extracted Clauses'] : ['Repository Overview']
    });
  } catch (err) {
    console.error('Groq Error:', err);
    res.status(500).json({ error: 'AI processing failed' });
  }
});

// 5. Risk Review Endpoint
app.post('/api/ai/risk-review', async (req, res) => {
  const { clauseText } = req.body;
  
  const prompt = `Review the following legal clause and identify any risks. Suggest a safer alternative.
Clause: "${clauseText}"
Respond in JSON format with { "severity": "Low|Medium|High|Critical", "explanation": "...", "saferAlternative": "..." }`;

  try {
    const response = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3-8b-8192',
      temperature: 0.2,
      response_format: { type: "json_object" }
    });
    
    res.json(JSON.parse(response.choices[0].message.content));
  } catch (err) {
    console.error('Groq Error:', err);
    res.status(500).json({ error: 'Risk review failed' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
