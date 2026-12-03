import { useState, useEffect, useRef } from 'react';
import { createSession, getSessions, sendMessage, getMessages, deleteSession } from '../services/chatbot.service';
import { Button, Spinner, Form } from 'react-bootstrap';
import { Send, Plus, MessageSquare, Trash2, Menu, Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Chatbot() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const activeTitle = sessions.find(session => session.id === activeSession || session.session_id === activeSession)?.title;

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
    } catch (err) { alert('Failed to create chat'); }
  };

  const handleSelectSession = async (id) => {
    setActiveSession(id);
    try {
      const msgs = await getMessages(id);
      setMessages(msgs);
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
    <div className="career-chat-page d-flex">

      {/* Sidebar */}
      <div className={`bg-light border-end d-flex flex-column ${sidebarOpen ? 'd-block' : 'd-none d-md-block'}`} style={{ width: '280px', minWidth: '280px' }}>
        <div className="p-3">
          <Button variant="outline-primary" className="chat-new-button w-100 d-flex align-items-center justify-content-center gap-2 mb-3" onClick={handleNewChat}>
            <Plus size={18} /> New Chat
          </Button>
        </div>
        <div className="flex-grow-1 overflow-auto px-2">
          {sessions.map(s => (
            <div
              key={s.id} onClick={() => handleSelectSession(s.id)}
              className={`d-flex justify-content-between align-items-center p-2 mb-1 rounded cursor-pointer ${activeSession === s.id ? 'bg-primary text-white' : 'hover-bg-light text-dark'}`}
              style={{ cursor: 'pointer', fontSize: '14px' }}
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
      <div className="chat-main flex-grow-1 d-flex flex-column bg-white">
        <div className="chat-conversation-header d-flex align-items-center">
          <Button variant="link" className="chat-menu-button d-md-none p-0 me-3" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle chat history">
            <Menu size={24} />
          </Button>
          <div>
            <h5 className="mb-0 fw-bold">{activeTitle || 'CareerMate Assistant'}</h5>
            <small>Your personal career workspace assistant</small>
          </div>
        </div>

        {!activeSession ? (
          <div className="chat-empty-state flex-grow-1 d-flex flex-column align-items-center justify-content-center text-muted p-4 text-center">
            <span className="chat-welcome-icon"><Bot size={30} /></span>
            <h3 className="fw-bold text-dark">How can I help you today?</h3>
            <p>Ask me about your resume, career goals, or interview preparation.</p>

            <div className="chat-suggestions d-flex flex-wrap gap-2 justify-content-center mt-3">
              <button className="chat-suggestion" onClick={() => handleSuggestedQuestion("Analyze my last interview performance")}>
                Analyze my last interview
              </button>
              <button className="chat-suggestion" onClick={() => handleSuggestedQuestion("How can I improve my communication skills?")}>
                Improve communication skills
              </button>
              <button className="chat-suggestion" onClick={() => handleSuggestedQuestion("Give me 10 questions for a React Developer interview")}>
                React Interview Questions
              </button>
              <button className="chat-suggestion" onClick={() => handleSuggestedQuestion("माझ्या Mock Interview मध्ये माझ्या चुका कोणत्या होत्या?")}>
                माझ्या इंटरव्ह्यूमधल्या चुका
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="chat-messages flex-grow-1 overflow-auto p-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`chat-message d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                  {msg.sender === 'ai' && (
                    <div className="chat-avatar assistant d-flex align-items-center justify-content-center me-2">
                      <Bot size={18}/>
                    </div>
                  )}

                  <div className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'assistant'}`}>
                    {msg.sender === 'ai' ? (
                      <div className="markdown-content">
                        <ReactMarkdown>{msg.message}</ReactMarkdown>
                      </div>
                    ) : (
                      <div>{msg.message}</div>
                    )}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="chat-avatar user d-flex align-items-center justify-content-center ms-2">
                      <User size={18}/>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="d-flex mb-3 justify-content-start align-items-center gap-2">
                  <div className="chat-avatar assistant d-flex align-items-center justify-content-center"><Bot size={18}/></div>
                  <div className="chat-bubble assistant"><Spinner animation="grow" size="sm" /> Thinking...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-compose p-3 border-top bg-white">
              <Form onSubmit={handleSend} className="d-flex gap-2">
                <Form.Control
                  type="text"
                  placeholder="Type your career question here..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                />
                <Button id="send-btn" type="submit" variant="primary" className="chat-send-button d-flex align-items-center justify-content-center" disabled={loading || !input.trim()}>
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
