"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { UploadCloud, File, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "extracting" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const handleUpload = () => {
    if (!file) return;
    setStatus("uploading");
    
    // Mock upload progress
    let p = 0;
    const interval = setInterval(() => {
      p += 15;
      if (p >= 100) {
        clearInterval(interval);
        setStatus("extracting");
        handleExtraction();
      } else {
        setProgress(p);
      }
    }, 300);
  };

  const handleExtraction = async () => {
    // Send to backend mock endpoint
    const formData = new FormData();
    if (file) formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/api/contracts/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      
      setStatus("done");
      setTimeout(() => {
        // We'll redirect to the repository for now since it's a mock contract ID
        router.push("/contracts");
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus("idle");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 mt-10">
      <h1 className="text-2xl font-bold">Upload Contract</h1>

      <Card>
        <CardContent className="p-8">
          {status === "idle" && (
            <div 
              {...getRootProps()} 
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive ? "border-[var(--color-primary)] bg-blue-50/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]"}`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
              {file ? (
                <div className="text-center">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <>
                  <p className="font-medium text-lg">Drag & drop a contract here</p>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">Supports PDF and DOCX</p>
                </>
              )}
            </div>
          )}

          {status === "uploading" && (
            <div className="py-12 text-center space-y-4">
              <File className="w-12 h-12 text-[var(--color-primary)] animate-pulse mx-auto" />
              <p className="font-medium">Uploading contract...</p>
              <div className="w-full bg-[var(--color-border)] rounded-full h-2">
                <div className="bg-[var(--color-primary)] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}

          {status === "extracting" && (
            <div className="py-12 text-center space-y-4">
              <UploadCloud className="w-12 h-12 text-[var(--color-primary)] animate-bounce mx-auto" />
              <p className="font-medium">AI is extracting clauses and metadata...</p>
              <p className="text-sm text-[var(--color-text-muted)]">Running OCR and Groq LLM parsing.</p>
            </div>
          )}

          {status === "done" && (
            <div className="py-12 text-center space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <p className="font-medium text-xl">Extraction Complete</p>
              <p className="text-sm text-[var(--color-text-muted)]">Redirecting to repository...</p>
            </div>
          )}

          {status === "idle" && file && (
            <div className="mt-6 flex justify-end">
              <Button onClick={handleUpload}>Start Processing</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
