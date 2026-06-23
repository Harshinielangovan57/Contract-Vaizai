# Legal Contract Intelligence Platform

## Overview
This is an AI-powered contract review and contract search platform. It is designed to help legal teams, procurement teams, and business users upload contracts, extract metadata, detect risky clauses, and ask questions using a RAG-based AI workflow.

## Technology Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS v4, Lucide React Icons, Recharts.
- **Backend**: Express.js, Multer for file handling.
- **AI Integration**: Groq SDK (`llama3-8b-8192` model) used for generating contract summaries, answering RAG chat questions, and identifying legal risks.

## Architecture & Extensibility
This MVP is structured to easily integrate with a production backend and real AI/Data infrastructure:

1. **Ingestion Pipeline (Upload)**
   - Currently: Uses `multer` in Express to accept the file and mocks the extraction process via a `setTimeout`.
   - To Connect: Integrate an OCR service (e.g., AWS Textract, Google Document AI) in `backend/server.js` at the `/api/contracts/upload` endpoint.

2. **Embeddings & Vector Search (RAG)**
   - Currently: The AI Chat (`/api/ai/chat`) fetches the full JSON of the requested contract and feeds it directly into the Groq LLM context window. 
   - To Connect: When documents get large or the portfolio grows, you should chunk the OCR output, generate embeddings using an embedding model, and store them in a Vector DB (e.g., Pinecone, Weaviate). The chat endpoint should then first query the Vector DB to retrieve only the most relevant chunks before passing them to Groq.

3. **Risk Analysis Engine**
   - Currently: The `/api/ai/risk-review` endpoint takes a clause string and asks Groq to analyze it and return a JSON evaluation.
   - To Connect: You can improve this by using structured prompt chains or few-shot examples within the Groq call, and connecting it to a company "Playbook DB" where preferred fallback language is retrieved dynamically based on clause type.

## How to Run

1. **Start Backend**
   ```bash
   cd backend
   npm install
   node server.js
   ```
   *Runs on port 5000. Ensure you have the `.env` file with `GROQ_API_KEY` set.*

2. **Start Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *Runs on port 3000. Go to `http://localhost:3000` to view the app.*

## Included Sample Data
The backend seeds 12 realistic sample contracts ranging from Master Service Agreements to SaaS Subscriptions. It includes mock extracted clauses with risk scores and tracked obligations to demonstrate the dashboard metrics, AI risk review inbox, and obligation calendar workflows.
