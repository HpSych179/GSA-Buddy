import { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Wand2 } from 'lucide-react';
import { uploadGuide } from '@/lib/api';
import { motion } from 'framer-motion';

interface FileUploadProps {
  sessionId: string;
  userId: string;
  onUploadSuccess: (tasks: any[]) => void;
}

export default function FileUpload({ sessionId, userId, onUploadSuccess }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'extracting' | 'success' | 'error'>('idle');
  const [progressMsg, setProgressMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        await processFile(droppedFile);
      } else {
        showError("Only PDF files are supported right now.");
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setStatus('error');
  };

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('uploading');
    setProgressMsg('Uploading Monthly Guide PDF to workspace...');
    setErrorMsg('');

    try {
      // Simulate/Trigger Upload
      // We pass the file to our API helper
      setStatus('extracting');
      setProgressMsg('Task Intelligence Agent is parsing PDF content and extracting guidelines...');
      
      const tasks = await uploadGuide(selectedFile, sessionId, userId);
      
      setStatus('success');
      setProgressMsg('Guide parsed successfully! Tasks loaded into your workspace.');
      
      setTimeout(() => {
        onUploadSuccess(tasks);
      }, 1000);
      
    } catch (err: any) {
      console.error(err);
      showError(err.message || 'Failed to parse monthly guide. Please try again.');
    }
  };

  const triggerSampleLoad = async () => {
    setStatus('extracting');
    setProgressMsg('Loading Google Student Ambassador Sample Guide & running Task Intelligence...');
    
    // Simulate API call for sample load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const sampleFile = new File(["sample content"], "gsa_july_2026_guide.pdf", { type: "application/pdf" });
    const tasks = await uploadGuide(sampleFile, sessionId, userId);
    
    setStatus('success');
    setProgressMsg('Sample Guide loaded! Populating tasks dashboard...');
    
    setTimeout(() => {
      onUploadSuccess(tasks);
    }, 1000);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="text-center space-y-3 mb-10">
        <h2 className="text-3xl font-bold tracking-tight font-sans">Upload Monthly Task Guide</h2>
        <p className="text-muted text-sm max-w-lg mx-auto">
          Drag and drop the official GSA or GDG on Campus Monthly Activity Guide PDF to populate your tasks checklist, events calendar, and coordinate your AI agents.
        </p>
      </div>

      <motion.div 
        className={`border-2 border-dashed rounded-3xl p-10 text-center transition flex flex-col items-center justify-center min-h-[300px] bg-card text-card-foreground shadow-sm relative overflow-hidden ${
          dragActive ? 'border-google-blue bg-google-blue/5' : 'border-border hover:border-google-blue/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        layout
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        {status === 'idle' && (
          <div className="space-y-5 flex flex-col items-center">
            <div className="p-4 bg-muted/10 rounded-full border border-border">
              <UploadCloud className="w-10 h-10 text-muted" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold">
                Drag & drop your PDF guide here, or{' '}
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="text-google-blue hover:underline font-bold cursor-pointer"
                >
                  browse files
                </button>
              </p>
              <p className="text-xs text-muted">Supports PDF up to 20MB</p>
            </div>
            
            <div className="flex items-center gap-3 pt-4 border-t border-border w-full justify-center">
              <span className="text-xs text-muted">Or test the workspace with:</span>
              <button
                onClick={triggerSampleLoad}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-google-yellow bg-google-yellow/5 hover:bg-google-yellow/10 text-google-yellow text-xs font-semibold transition cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Use Sample GSA Guide
              </button>
            </div>
          </div>
        )}

        {(status === 'uploading' || status === 'extracting') && (
          <div className="space-y-6 flex flex-col items-center py-6">
            <div className="relative flex items-center justify-center">
              {/* Spinning outline */}
              <div className="w-14 h-14 border-4 border-google-blue/20 border-t-google-blue rounded-full animate-spin" />
              <FileText className="w-6 h-6 text-google-blue absolute" />
            </div>
            <div className="space-y-2 max-w-sm">
              <p className="text-sm font-semibold text-foreground font-sans">Processing Guide</p>
              <p className="text-xs text-muted leading-relaxed animate-pulse">{progressMsg}</p>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 flex flex-col items-center py-6">
            <div className="p-3 bg-google-green/10 rounded-full border border-google-green/20">
              <CheckCircle2 className="w-10 h-10 text-google-green animate-bounce" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">Success!</p>
              <p className="text-xs text-muted">{progressMsg}</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-5 flex flex-col items-center">
            <div className="p-3 bg-google-red/10 rounded-full border border-google-red/20">
              <AlertCircle className="w-10 h-10 text-google-red" />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-google-red">Upload Error</p>
              <p className="text-xs text-muted max-w-sm mx-auto">{errorMsg}</p>
            </div>
            <button
              onClick={() => setStatus('idle')}
              className="text-xs font-semibold px-4 py-2 border border-border rounded-xl hover:bg-muted/10 transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
