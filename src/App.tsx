import React, { useState, useEffect, useRef } from 'react';
import { useLLM } from './hooks/useLLM';
import { MODELS } from './lib/webllm';
import { Send, Trash2, Cpu, Sparkles, Loader2, Info, AlertCircle } from 'lucide-react';

export default function App() {
    const {
        messages,
        loading,
        progress,
        isEngineReady,
        error,
        selectedModel,
        initEngine,
        sendMessage,
        clearChat,
        changeModel,
    } = useLLM();

    const [input, setInput] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading || !isEngineReady) return;
        const text = input;
        setInput('');
        await sendMessage(text);
    };

    return (
        <>
            <header className="app-header glass">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        padding: '0.5rem',
                        background: 'rgba(59, 130, 246, 0.1)',
                        borderRadius: '0.75rem',
                        display: 'flex'
                    }}>
                        <Sparkles size={20} color="#60a5fa" />
                    </div>
                    <h1 className="brand-title">AoiAstro WebUI</h1>
                </div>
                <div>
                    {isEngineReady && (
                        <button
                            onClick={clearChat}
                            className="icon-button"
                            title="Clear chat"
                        >
                            <Trash2 size={20} />
                        </button>
                    )}
                </div>
            </header>

            <main className="app-main glass">
                <div ref={scrollRef} className="chat-scroll-area">
                    {messages.length === 0 && !loading && !progress && (
                        <div className="welcome-screen">
                            <div className="hero-icon">
                                <Cpu size={40} />
                            </div>
                            <div style={{ width: '100%', maxWidth: '400px' }}>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Welcome to AoiAstro</h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                                    Local LLM inference directly in your browser. Fast, private, and offline.
                                </p>

                                <div className="model-select-group glass" style={{ marginBottom: '2rem', padding: '1rem', textAlign: 'left' }}>
                                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem', fontWeight: '800', letterSpacing: '0.05em' }}>
                                        SELECT MODEL
                                    </label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => changeModel(e.target.value)}
                                        className="model-dropdown"
                                        disabled={loading}
                                    >
                                        {MODELS.map(m => (
                                            <option key={m.id} value={m.id}>{m.name}</option>
                                        ))}
                                    </select>
                                    {selectedModel.includes('0.5B') && (
                                        <p style={{ fontSize: '0.7rem', color: 'var(--primary)', marginTop: '0.5rem', fontWeight: '500' }}>
                                            ✨ Recommended for iOS and stable mobile use.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {!isEngineReady && !loading && (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                    <button onClick={initEngine} className="cta-button">
                                        Start LLM Engine
                                    </button>
                                    {error && (
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            color: 'var(--accent)',
                                            background: 'rgba(244, 63, 94, 0.1)',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '0.75rem',
                                            maxWidth: '400px'
                                        }}>
                                            <AlertCircle size={16} />
                                            <span style={{ fontSize: '0.8125rem', textAlign: 'left' }}>{error}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`message-wrapper ${msg.role === 'user' ? 'message-user' : 'message-ai'}`}
                        >
                            <div className={`bubble ${msg.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                                {msg.content}
                                {msg.content === '' && msg.role === 'assistant' && (
                                    <Loader2 size={16} className="spin" style={{ color: 'var(--primary)', marginTop: '0.25rem' }} />
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {(loading || (progress && !isEngineReady)) && (
                    <div className="overlay">
                        <div className="progress-card">
                            <Loader2 size={32} color="#3b82f6" className="spin" />
                            <div style={{ width: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>Initialising...</span>
                                    <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                                        {Math.round((progress?.progress || 0) * 100)}%
                                    </span>
                                </div>
                                <div className="progress-bar-container">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${(progress?.progress || 0) * 100}%` }}
                                    />
                                </div>
                            </div>
                            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                {progress?.text?.split(']')[1] || 'Requesting Resources...'}
                            </p>
                        </div>
                    </div>
                )}
            </main>

            <footer className="app-footer">
                <form onSubmit={handleSend} className="input-container glass" style={{ padding: '0.25rem 0.5rem' }}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={!isEngineReady || loading}
                        placeholder={isEngineReady ? "Type a message..." : "Please initialize the engine first"}
                        className="chat-input"
                    />
                    <button
                        type="submit"
                        disabled={!isEngineReady || loading || !input.trim()}
                        className="icon-button send-button"
                    >
                        <Send size={20} />
                    </button>
                </form>
                <div className="footer-info" style={{ marginTop: '0.75rem' }}>
                    <Info size={10} />
                    Running locally with WebLLM • {MODELS.find(m => m.id === selectedModel)?.name}
                </div>
            </footer>
        </>
    );
}
