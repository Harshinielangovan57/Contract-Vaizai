"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Send, Bot, User, FileText } from "lucide-react";

export function AIChat({ contractId }: { contractId?: string }) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string; citations?: string[] }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMsg, contractId })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.answer, citations: data.citations }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Error communicating with AI service." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] border border-[var(--color-border)] rounded-lg bg-[var(--color-surface)]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-[var(--color-text-muted)] mt-10">
            <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Ask a question about this contract.</p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => setInput("When does this contract expire?")}>When does this expire?</Button>
              <Button variant="outline" size="sm" onClick={() => setInput("What are the termination rights?")}>Termination rights?</Button>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === "user" ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-background)] text-[var(--color-text)] border border-[var(--color-border)]"}`}>
              <div className="flex items-center mb-1 space-x-2">
                {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                <span className="text-xs font-bold">{msg.role === "user" ? "You" : "Legal AI"}</span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/20 flex items-center space-x-2 text-xs opacity-80">
                  <FileText className="w-3 h-3" />
                  <span>Sources: {msg.citations.join(", ")}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-lg p-3 bg-[var(--color-background)] text-[var(--color-text)] border border-[var(--color-border)]">
              <p className="text-sm animate-pulse">Thinking...</p>
            </div>
          </div>
        )}
      </div>
      <div className="p-3 border-t border-[var(--color-border)] flex items-center space-x-2 bg-[var(--color-background)]">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask something..."
          className="flex-1 px-3 py-2 border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] bg-[var(--color-surface)] text-sm"
        />
        <Button onClick={sendMessage} disabled={loading || !input.trim()}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
