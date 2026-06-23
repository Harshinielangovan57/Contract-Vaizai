const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { Groq } = require('groq-sdk');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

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
app.post('/api/contracts/upload', upload.single('file'), (req, res) => {
  // Simulate processing time
  setTimeout(() => {
    res.json({
      success: true,
      message: 'File uploaded and extracted successfully.',
      mockExtractedData: {
        id: "c-new-" + Date.now(),
        title: req.file ? req.file.originalname : "Newly Uploaded Contract",
        counterparty: "Unknown Entity",
        riskScore: Math.floor(Math.random() * 100),
        status: "Under Review"
      }
    });
  }, 2000);
});

// 4. AI Chat Endpoint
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
