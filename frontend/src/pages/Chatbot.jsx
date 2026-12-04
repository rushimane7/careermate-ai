import { useState, useEffect, useRef } from 'react';
import { createSession, getSessions, sendMessage, getMessages, deleteSession } from '../services/chatbot.service';
import { Button, Spinner, Form } from 'react-bootstrap';
import { Send, Plus, MessageSquare, Trash2, Menu, Bot, User, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Chatbot() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // मोबाईलवर सुरुवातीला बंद
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const messagesEndRef = useRef(null);

  // स्क्रीन साईझ बदलल्यावर साईडबार ॲडजस्ट करा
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
      if (isMobile) setSidebarOpen(false); // मोबाईलवर नवीन चॅट केल्यावर साईडबार बंद करा
    } catch (err) { alert('Failed to create chat'); }
  };

  const handleSelectSession = async (id) => {
    setActiveSession(id);
    try {
      const msgs = await getMessages(id);
      setMessages(msgs);
      if (isMobile) setSidebarOpen(false); // सेशन निवडल्यावर साईडबार बंद करा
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

  const handleSuggestedQuestion = (question) => {
    setInput(question);
    setTimeout(() => document.getElementById('send-btn')?.click(), 100);
  };

  return (
    <div className="d-flex" style={{ height: 'calc(100vh - 80px)', background: '#fff', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', position: 'relative' }}>

      {/* मोबाईलवर साईडबार ओव्हरले */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 1040 }}
        />
      )}

      {/* Sidebar */}
      <div
        className={`bg-light border-end d-flex flex-column ${sidebarOpen ? 'd-flex' : 'd-none'}`}
        style={{
          width: isMobile ? '280px' : '260px',
          minWidth: isMobile ? '280px' : '260px',
          position: isMobile ? 'fixed' : 'relative',
          height: '100%',
          zIndex: 1050,
          top: 0,
          left: 0,
          transform: isMobile && !sidebarOpen ? 'translateX(-100%)' : 'translateX(0)',
          transition: 'transform 0.3s ease'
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
              style={{ cursor: 'pointer', fontSize: '14px', backgroundColor: activeSession === s.id ? '' : '#f8f9fa' }}
            >
              <div className="d-flex align-items-center gap-2 text-truncate">
                <MessageSquare size={16} />
                <span className="text-truncate">{s.title}</span>
              </div>
              <Trash2 size={14} className={activeSession === s.id ? 'text-white' : 'text-muted'} onClick={(e) => handleDelete(e, s.id)} />
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-grow-1 d-flex flex-column bg-white" style={{ width: '100%' }}>
        <div className="p-3 border-bottom d-flex align-items-center gap-2" style={{ backgroundColor: '#f8f9fa' }}>
          {isMobile && (
            <Button variant="light" className="p-2 rounded-circle" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </Button>
          )}
          <h5 className="mb-0 fw-bold">AI Career Assistant</h5>
        </div>

        {!activeSession ? (
          <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center text-muted p-4 text-center">
            <Bot size={64} className="text-primary mb-3" />
            <h3 className="fw-bold text-dark">How can I help you today?</h3>
            <p>Ask me anything about careers, interviews, or coding.</p>
            <Button variant="primary" onClick={handleNewChat}>Start a New Chat</Button>
          </div>
        ) : (
          <>
            <div className="flex-grow-1 overflow-auto p-3 p-md-4" style={{ maxHeight: '100%' }}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                  {msg.sender === 'ai' && (
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 flex-shrink-0" style={{ width: '32px', height: '32px' }}>
                      <Bot size={18}/>
                    </div>
                  )}

                  <div
                    className={`p-3 rounded-3 ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-light text-dark'}`}
                    style={{ maxWidth: '90%', fontSize: '15px', wordBreak: 'break-word' }} // रुंदी वाढवली
                  >
                    {msg.sender === 'ai' ? (
                      <div className="markdown-content">
                        <ReactMarkdown>{msg.message}</ReactMarkdown>
                      </div>
                    ) : (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.message}</div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center ms-2 flex-shrink-0" style={{ width: '32px', height: '32px' }}>
                      <User size={18}/>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="d-flex mb-3 justify-content-start align-items-center gap-2">
                  <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}><Bot size={18}/></div>
                  <div className="bg-light p-3 rounded-3"><Spinner animation="grow" size="sm" /> Thinking...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 border-top bg-white">
              <Form onSubmit={handleSend} className="d-flex gap-2">
                <Form.Control
                  type="text"
                  placeholder="Ask about careers, interviews..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  style={{ borderRadius: '20px', padding: '12px 20px' }}
                />
                <Button id="send-btn" type="submit" variant="primary" className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '45px', height: '45px', flexShrink: 0 }} disabled={loading || !input.trim()}>
                  <Send size={20} />
                </Button>
              </Form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
