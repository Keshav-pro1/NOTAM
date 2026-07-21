import React, { useState, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { chatApi, uploadApi, bookmarkApi } from '../services/api';
import {
  Send,
  Upload,
  FileText,
  Bookmark,
  Trash2,
  Sparkles,
  CheckCircle2,
  Bot,
  User,
  HelpCircle,
  Loader2,
  FileUp,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';

export default function ChatAssistant() {
  const [messages, setMessages] = useState([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [bookmarkedMap, setBookmarkedMap] = useState({});

  const chatEndRef = useRef(null);

  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    try {
      const res = await chatApi.getHistory();
      if (res.data && res.data.history) {
        const formatted = [];
        res.data.history.forEach((item) => {
          formatted.push({ sender: 'user', text: item.question, timestamp: item.timestamp });
          formatted.push({
            sender: 'assistant',
            text: item.answer,
            sources: item.sources || [],
            timestamp: item.timestamp,
            id: item._id,
          });
        });
        setMessages(formatted);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  // Dropzone File Upload Handler
  const onDrop = async (acceptedFiles) => {
    if (!acceptedFiles || acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];

    try {
      setUploading(true);
      setUploadSuccess('');
      setUploadError('');

      const res = await uploadApi.uploadPdf(file, 'Runway');
      const data = res.data;
      setUploadSuccess(`Successfully ingested "${file.name}" into RAG engine!`);

      // Add a system notification message to chat
      setMessages((prev) => [
        ...prev,
        {
          sender: 'system',
          text: `📄 NOTAM Document Ingested: "${file.name}". Chunks processed and ready for vector search.`,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      setUploadError(err.response?.data?.message || 'File upload failed. Ensure it is a valid PDF.');
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
  });

  // Handle Question Submit
  const handleSend = async (e) => {
    e?.preventDefault();
    const q = inputQuestion.trim();
    if (!q || loading) return;

    // Add user message immediately
    const userMsg = { sender: 'user', text: q, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await chatApi.ask(q);
      const chatData = res.data.chat;
      const ragResp = res.data.response;

      const answerText = chatData?.answer || ragResp?.answer || 'No answer found in ingested NOTAM documents.';
      const sources = chatData?.sources || ragResp?.sources || [];

      const assistantMsg = {
        sender: 'assistant',
        text: answerText,
        sources,
        timestamp: new Date(),
        id: chatData?._id,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Sorry, unable to process question with Python RAG backend. Please ensure http://localhost:8000 is online.',
          sources: [],
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (questionText) => {
    setInputQuestion(questionText);
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all chat history?')) {
      try {
        await chatApi.clearHistory();
        setMessages([]);
      } catch (err) {
        console.error('Clear history error:', err);
      }
    }
  };

  const handleBookmark = async (msg, index) => {
    try {
      await bookmarkApi.addBookmark({
        question: messages[index - 1]?.text || 'NOTAM Inquiry',
        answer: msg.text,
        sources: msg.sources || [],
        category: 'Chat Assistant',
      });
      setBookmarkedMap((prev) => ({ ...prev, [index]: true }));
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const exampleQuestions = [
    'Are there any runway closures at Indira Gandhi Intl Airport (VIDP)?',
    'Summarize ILS and Navaid status at Mumbai (VABB).',
    'What are the active airspace restrictions over North India?',
    'Check obstacle advisories for Kolkata (VECC).',
  ];

  return (
    <div className="h-[calc(100vh-6rem)] max-w-7xl mx-auto flex gap-6 pb-2">
      {/* Left Sidebar: PDF Upload & Examples */}
      <div className="w-80 hidden lg:flex flex-col gap-5 shrink-0 overflow-y-auto">
        {/* Upload Dropzone Box */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-aai-red" />
            Ingest NOTAM PDF
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload PDF containing official NOTAM advisories to index into Python RAG engine.
          </p>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
              isDragActive
                ? 'border-aai-red bg-rose-500/10'
                : 'border-slate-300 dark:border-slate-700 hover:border-aai-red dark:hover:border-aai-red bg-slate-50 dark:bg-slate-800/60'
            }`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex flex-col items-center gap-2 text-aai-red">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-bold">Ingesting PDF...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
                <FileUp className="w-8 h-8 text-sky-500" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Drag & Drop PDF file here
                </span>
                <span className="text-[10px] text-slate-400">or click to browse files</span>
              </div>
            )}
          </div>

          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{uploadSuccess}</span>
            </div>
          )}

          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>

        {/* Quick Example Questions */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-sky-500" />
            Example Queries
          </h3>

          <div className="space-y-2">
            {exampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleExampleClick(q)}
                className="w-full text-left p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 hover:bg-aai-rose dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-aai-red text-xs font-medium transition-all border border-slate-200/80 dark:border-slate-700/80 leading-relaxed"
              >
                "{q}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Chat Header */}
        <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-aai-red to-aai-maroon flex items-center justify-center text-white shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                AAI RAG Assistant
              </h2>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Vector Search Active
              </span>
            </div>
          </div>

          <button
            onClick={handleClearHistory}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all flex items-center gap-1.5 text-xs font-medium"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-slate-400">
              <div className="w-16 h-16 rounded-3xl bg-aai-rose dark:bg-slate-800 text-aai-red flex items-center justify-center shadow-inner">
                <Sparkles className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  How can I assist your flight operations today?
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  Ask about active NOTAM advisories, runway closures, NAVAID unserviceability, or airport weather alerts.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-3xl ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-sky-600 text-white'
                      : msg.sender === 'system'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gradient-to-br from-aai-red to-aai-maroon text-white'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                {/* Message Bubble */}
                <div className="space-y-2 max-w-2xl">
                  <div
                    className={`p-4 rounded-3xl text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white rounded-tr-none shadow-md font-medium'
                        : msg.sender === 'system'
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-700/80 shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Assistant Source Citations Badges */}
                    {msg.sender === 'assistant' && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-1.5">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                          Verified Sources:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, sIdx) => (
                            <span
                              key={sIdx}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 shadow-2xs"
                            >
                              <FileText className="w-3 h-3 text-aai-red" />
                              <span>{src.filename || src.source || `NOTAM-Chunk-${sIdx + 1}`}</span>
                              {src.relevance && (
                                <span className="text-[10px] text-sky-500 font-bold ml-1">
                                  ({Math.round(src.relevance * 100)}%)
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bubble Action Controls */}
                  {msg.sender === 'assistant' && (
                    <div className="flex items-center gap-3 px-2 text-xs text-slate-400">
                      <button
                        onClick={() => copyToClipboard(msg.text, idx)}
                        className="hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 transition-colors"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleBookmark(msg, idx)}
                        className={`flex items-center gap-1 transition-colors ${
                          bookmarkedMap[idx]
                            ? 'text-amber-500 font-semibold'
                            : 'hover:text-amber-500'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{bookmarkedMap[idx] ? 'Bookmarked' : 'Bookmark'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3 text-slate-400 text-xs font-semibold py-2">
              <div className="w-8 h-8 rounded-2xl bg-aai-red/10 text-aai-red flex items-center justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <span>Searching NOTAM vector database & drafting response...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder="Ask a question about flight advisories or NOTAMs..."
              className="flex-1 px-5 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-aai-red focus:ring-2 focus:ring-aai-red/20 transition-all"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !inputQuestion.trim()}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-aai-red to-aai-maroon hover:from-rose-600 hover:to-aai-red text-white font-bold text-sm shadow-lg shadow-aai-red/25 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <span>Ask</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
