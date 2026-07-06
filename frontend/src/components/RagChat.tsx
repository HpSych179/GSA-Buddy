import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, AlertCircle, Quote } from 'lucide-react';
import { queryRag } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
}

interface RagChatProps {
  sessionId: string;
}

export default function RagChat({ sessionId }: RagChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Hi! I'm GSA Buddy. I've indexed your uploaded monthly guide. You can ask me anything about goals, budgets, deadlines, or requirements, and I'll find the exact information for you." 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const sampleQuestions = [
    "What deliverables are required for events?",
    "What is the budget and reimbursement policy?",
    "What is the deadline for workshop submission?"
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    
    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await queryRag(text, sessionId);
      const assistantMsg: Message = {
        role: 'assistant',
        content: response.answer,
        sources: response.sources
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I encountered an issue querying the RAG system. Please make sure the guide has been uploaded successfully."
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="border border-border bg-card text-card-foreground rounded-3xl p-6 shadow-sm h-[calc(100vh-180px)] flex flex-col justify-between overflow-hidden">
      {/* Header */}
      <div className="pb-4 border-b border-border/60 flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-google-blue/10 border border-google-blue/20 text-google-blue">
          <MessageSquare className="w-4.5 h-4.5" />
        </div>
        <div>
          <h3 className="text-sm font-bold font-sans text-foreground">RAG Guide Assistant</h3>
          <p className="text-[10px] text-muted">Answers queries backed only by text chunks and embeddings of your uploaded guide.</p>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto py-4 px-1 space-y-4 scrollbar-thin">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 text-xs font-bold ${
              msg.role === 'user' 
                ? 'bg-google-blue/10 border-google-blue/20 text-google-blue' 
                : 'bg-google-green/10 border-google-green/20 text-google-green'
            }`}>
              {msg.role === 'user' ? 'U' : 'AI'}
            </div>

            <div className="space-y-2">
              {/* Message Bubble */}
              <div className={`p-4 rounded-3xl text-xs leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-google-blue text-white rounded-tr-none' 
                  : 'bg-muted/15 border border-border/40 rounded-tl-none text-foreground'
              }`}>
                {msg.content}
              </div>

              {/* RAG Citations */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[9px] text-muted font-bold uppercase tracking-wider mr-1 flex items-center gap-1">
                    <Quote className="w-2.5 h-2.5" /> Citations:
                  </span>
                  {msg.sources.map((source, sIdx) => (
                    <span 
                      key={sIdx}
                      className="text-[9px] px-2 py-0.5 rounded-full border border-border/80 bg-background text-muted font-semibold shadow-sm hover:border-google-blue/30 transition-all cursor-default"
                    >
                      {source}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-full flex items-center justify-center border shrink-0 text-xs font-bold bg-google-green/10 border-google-green/20 text-google-green">
              AI
            </div>
            <div className="flex items-center gap-2 p-4 bg-muted/15 border border-border/40 rounded-3xl rounded-tl-none">
              <div className="w-2 h-2 bg-google-blue rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-google-red rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-google-yellow rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion tags */}
      {messages.length === 1 && (
        <div className="pt-2 pb-4 flex flex-col gap-2">
          <span className="text-[10px] text-muted font-bold font-sans">Quick Suggestions:</span>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="text-[10px] font-semibold px-3 py-1.5 border border-border hover:border-google-blue bg-background hover:bg-google-blue/5 rounded-full transition cursor-pointer text-left text-muted hover:text-google-blue"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input box */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="pt-4 border-t border-border/60 flex items-center gap-3"
      >
        <input
          type="text"
          placeholder="Ask a question about GSA guidelines..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 px-4 py-2.5 border border-border rounded-2xl text-xs bg-background focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue/15 transition-all text-foreground"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 bg-google-blue hover:bg-google-blue-hover disabled:bg-google-blue/40 text-white rounded-2xl transition cursor-pointer shadow-sm shrink-0"
        >
          <Send className="w-4 h-4 fill-current" />
        </button>
      </form>
    </div>
  );
}
