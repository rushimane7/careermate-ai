import { useState, useEffect, useRef } from 'react';
import { createSession, getSessions, sendMessage, getMessages, deleteSession } from '../services/chatbot.service';
import { Button, Spinner, Form } from 'react-bootstrap';
import { Send, Plus, MessageSquare, Trash2, Menu, Bot, User, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// लोडिंग डॉट्ससाठी छोटा कम्पोनंट
const LoadingDots = () => (
  <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
    <span className="dot" style={{ width: '6px', height: '6px', background: '#5a52ad', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both' }}></span>
    <span className="dot" style={{ width: '6px', height: '6px', background: '#5a52ad', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }}></span>
    <span className="dot" style={{ width: '6px', height: '6px', background: '#5a52ad', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }}></span>
    <style>{`
      @keyframes bounce {
        0%, 80%, 100% { transform: scale(0); }
        40% { transform: scale(1); }
      }
    `}</style>
  </span>
);

export default function Chatbot() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => { fetchSessions(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const fetchSessions = async () => {
    try {
      const data = await getSessions();
      setSessions(data);
      if (data.length > 0 && !activeSession) handleSelectSession(data[0].id);
    } catch (err) { console.error(err); }
  };

  const handleNewChat = async () => {
    try {
      const data = await createSession();
      setSessions([data, ...sessions]);
      setActiveSession(data.session_id);
      setMessages([]);
      if (isMobile) setSidebarOpen(false);
    } catch (err) { alert('Failed to create chat'); }
  };

  const handleSelectSession = async (id) => {
    setActiveSession(id);
    try {
      const msgs = await getMessages(id);
      setMessages(msgs);
      if (isMobile) setSidebarOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this chat?')) return;
    try {
      await deleteSession(id);
      setSessions(sessions.filter(s => s.id !== id));
      if (activeSession === id) { setActiveSession(null); setMessages([]); }
    } catch (err) { alert('Failed to delete'); }
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || !activeSession) return;

    const userMsg = input;
    setInput('');
    setMessages([...messages, { sender: 'user', message: userMsg }]);
    setLoading(true);

    try {
      const data = await sendMessage(activeSession, userMsg);
      setMessages(prev => [...prev, { sender: 'ai', message: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', message: "⚠️ Error: AI service is currently busy. Please try again." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="d-flex career-chat-page" style={{ height: 'calc(100vh - 70px)', background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', position: 'relative' }}>

      {/* Global style to fix Markdown spacing */}
      <style>{`
        .markdown-content p { margin-bottom: 8px; }
        .markdown-content p:last-child { margin-bottom: 0; }
        .markdown-content ul, .markdown-content ol { margin-bottom: 8px; padding-left: 20px; }
        .markdown-content li { margin-bottom: 4px; }
        .markdown-content h1, .markdown-content h2, .markdown-content h3 {
          font-size: 16px;
          margin-top: 12px;
          margin-bottom: 6px;
          font-weight: 600;
        }
        .markdown-content h1:first-child, .markdown-content h2:first-child, .markdown-content h3:first-child { margin-top: 0; }
        .chat-bubble {
          max-width: 80%;
          padding: 10px 14px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.5;
          word-wrap: break-word;
        }
        .chat-bubble.user { background: #5a52ad; color: #fff; border-bottom-right-radius: 4px; }
        .chat-bubble.assistant { background: #fff; border: 1px solid #e9ecef; color: #252744; border-bottom-left-radius: 4px; }
        .chat-avatar { width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0; }
        .chat-avatar.assistant { background: #e8e6f7; color: #5a52ad; }
        .chat-avatar.user { background: #e9ecef; color: #495057; }
      `}</style>

      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 1040 }}
        />
      )}

      {/* Sidebar */}
      <div
        className={`chat-sidebar bg-light border-end d-flex flex-column ${sidebarOpen ? 'd-flex' : 'd-none'}`}
        style={{
          width: isMobile ? '280px' : '260px',
          minWidth: isMobile ? '280px' : '260px',
          position: isMobile ? 'fixed' : 'relative',
          height: '100%',
          zIndex: 1050,
          top: 0,
          left: 0,
          transform: isMobile && !sidebarOpen ? 'translateX(-100%)' : 'translateX(0)',
          transition: 'transform 0.3s ease',
          background: '#fff'
        }}
      >
        <div className="p-3 d-flex justify-content-between align-items-center">
          <Button variant="outline-primary" className="w-100 d-flex align-items-center justify-content-center gap-2 me-2" onClick={handleNewChat}>
            <Plus size={18} /> New Chat
          </Button>
          {isMobile && (
            <button className="btn btn-light rounded-circle p-1" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          )}
        </div>
        <div className="flex-grow-1 overflow-auto px-2">
          {sessions.map(s => (
            <div
              key={s.id} onClick={() => handleSelectSession(s.id)}
              className={`d-flex justify-content-between align-items-center p-2 mb-1 rounded cursor-pointer ${activeSession === s.id ? 'bg-primary text-white' : 'text-dark'}`}
              style={{ cursor: 'pointer', fontSize: '13px' }}
            >
              <div className="d-flex align-items-center gap-2 text-truncate">
                <MessageSquare size={14} />
                <span className="text-truncate">{s.title || 'New Chat'}</span>
              </div>
              <Trash2 size={14} onClick={(e) => handleDelete(e, s.id)} style={{ cursor: 'pointer', opacity: 0.7 }} />
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow-1 d-flex flex-column chat-main" style={{ minWidth: 0 }}>
        {/* Header */}
        <div className="chat-conversation-header d-flex align-items-center justify-content-between border-bottom p-3">
          <div className="d-flex align-items-center gap-2">
            {isMobile && (
              <button className="btn btn-light p-1" onClick={() => setSidebarOpen(true)}>
                <Menu size={20} />
              </button>
            )}
            <div>
              <h5 className="mb-0 fw-bold" style={{ fontSize: '15px', color: '#252744' }}>AI Career Assistant</h5>
              <small style={{ color: '#85899d', fontSize: '11px' }}>Ask anything about careers</small>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages flex-grow-1 p-3 overflow-auto" style={{ background: '#f6f7fb' }}>
          {messages.length === 0 && !loading && (
            <div className="d-flex flex-column align-items-center justify-content-center h-100 text-center" style={{ color: '#85899d' }}>
              <Bot size={48} style={{ color: '#5a52ad', marginBottom: '10px' }} />
              <h3 style={{ fontSize: '20px', color: '#252744' }}>How can I help you today?</h3>
              <p style={{ fontSize: '13px' }}>Ask me anything about careers, interviews, or coding.</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
              {msg.sender === 'ai' && (
                <div className="chat-avatar assistant d-flex align-items-center justify-content-center me-2">
                  <Bot size={18} />
                </div>
              )}
              <div className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'assistant'}`}>
                {msg.sender === 'ai' ? (
                  <ReactMarkdown className="markdown-content">{msg.message}</ReactMarkdown>
                ) : (
                  msg.message
                )}
              </div>
              {msg.sender === 'user' && (
                <div className="chat-avatar user d-flex align-items-center justify-content-center ms-2">
                  <User size={18} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="d-flex mb-3 justify-content-start">
              <div className="chat-avatar assistant d-flex align-items-center justify-content-center me-2">
                <Bot size={18} />
              </div>
              <div className="chat-bubble assistant d-flex align-items-center" style={{ padding: '10px 15px' }}>
                <LoadingDots />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-compose border-top p-3" style={{ background: '#fff' }}>
          <Form onSubmit={handleSend} className="d-flex gap-2">
            <Form.Control
              type="text"
              placeholder="Ask about careers, interviews..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading || !activeSession}
              style={{ borderRadius: '8px', fontSize: '13px' }}
            />
            <Button type="submit" className="chat-send-button d-flex align-items-center justify-content-center" disabled={loading || !input.trim() || !activeSession}>
              <Send size={18} />
            </Button>
          </Form>
        </div>
      </div>
    </div>
  );
}
