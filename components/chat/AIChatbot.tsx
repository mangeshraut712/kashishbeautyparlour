'use client';

import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { MessageSquare, Send, Bot, Minimize2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { chatbotEngine } from '@/lib/chatbot-engine';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export default function AIChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslations('Chatbot');
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: '👋 Hello! I\'m your Kashish Beauty assistant. I can help you with:\n\n✨ Beauty Services\n💄 Bridal Packages\n🎓 Training Courses\n📅 Booking Appointments\n💰 Pricing Information\n\nHow can I assist you today?' },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>(['Bridal Packages', 'Beauty Services', 'Training Courses', 'Book Now']);
    const launcherRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    useLayoutEffect(() => {
        // AnimatePresence keeps the outgoing controls mounted during the exit.
        if (launcherRef.current) launcherRef.current.inert = isOpen;
        if (panelRef.current) panelRef.current.inert = !isOpen;
        if (isOpen) {
            inputRef.current?.focus({ preventScroll: true });
        } else if (panelRef.current) {
            launcherRef.current?.focus({ preventScroll: true });
        }
    }, [isOpen]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (messageText: string) => {
        if (!messageText.trim() || isLoading) return;

        const userMessage = messageText.trim();
        setInput('');
        setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);
        setSuggestions([]);

        try {
            const data = chatbotEngine.chat(userMessage);
            setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
            if (data.suggestions && data.suggestions.length > 0) {
                setSuggestions(data.suggestions);
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages((prev) => [...prev, {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please contact us:\n\n📞 +91 7276784825\n💬 WhatsApp: +917276784825'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await sendMessage(input);
    };

    const handleSuggestionClick = async (suggestion: string) => {
        await sendMessage(suggestion);
    };

    // Don't render until mounted to avoid hydration issues
    if (!mounted) return null;

    return (
        <div className="group/chat contents">
            {/* Floating Toggle Button - RIGHT SIDE */}
            <AnimatePresence>
                {!isOpen && (
                    <div
                        className="fixed bottom-[calc(10px+env(safe-area-inset-bottom))] right-1 lg:bottom-24 lg:right-6 w-11 h-11 lg:w-14 lg:h-14 rounded-full z-[41] group-has-[[role=dialog][inert]]/chat:z-[61]"
                        onPointerDown={(event) => {
                            // The inert child no longer receives hits during its exit animation.
                            if (event.target === event.currentTarget) event.preventDefault();
                        }}
                    >
                        <motion.button
                            ref={launcherRef}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            onClick={() => setIsOpen(true)}
                            className="h-full w-full rounded-full bg-[#f8efdf] text-[#672c33] shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
                            aria-label="Open chat assistant"
                        >
                            <MessageSquare className="w-6 h-6" />

                        </motion.button>
                    </div>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <div
                        className="fixed bottom-5 lg:bottom-24 lg:max-h-[calc(100dvh-7rem)] right-[5vw] md:right-6 w-[90vw] md:w-[400px] h-[600px] max-h-[80vh] rounded-[2rem] z-[60]"
                        onPointerDown={(event) => {
                            // The inert child no longer receives hits during its exit animation.
                            if (event.target === event.currentTarget) event.preventDefault();
                        }}
                    >
                        <motion.div
                            ref={panelRef}
                            role="dialog"
                            aria-labelledby="assistant-title"
                            tabIndex={-1}
                            onKeyDown={(event) => {
                                if (event.key !== 'Escape' || event.defaultPrevented ||
                                    event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                                event.preventDefault();
                                event.stopPropagation();
                                setIsOpen(false);
                            }}
                            initial={{ opacity: 0, y: 100, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 100, scale: 0.8 }}
                            className="h-full w-full bg-white rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden border border-gray-100"
                        >
                            {/* Header */}
                            <div className="rounded-t-[2rem] p-6 gold-gradient text-black flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                                        <Bot className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 id="assistant-title" className="font-bold text-sm">{t('title')}</h3>
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                            <span className="text-[10px] uppercase tracking-widest font-black opacity-60">{t('status')}</span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-black/5 rounded-xl transition-colors" aria-label="Close chat">
                                    <Minimize2 className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                                {messages.map((m, i) => (
                                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium ${m.role === 'user'
                                            ? 'bg-primary text-black rounded-tr-none'
                                            : 'bg-white text-gray-700 shadow-sm border border-gray-100 rounded-tl-none'
                                            }`}>
                                            {m.content}
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white border border-gray-100 p-4 rounded-3xl rounded-tl-none">
                                            <div className="flex gap-1">
                                                <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" />
                                                <span className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce [animation-delay:0.2s]" />
                                                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Suggestion Chips */}
                            {suggestions.length > 0 && !isLoading && (
                                <div className="px-6 py-3 bg-white border-t border-gray-100">
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Quick Actions:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {suggestions.map((suggestion, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                className="px-3 py-1.5 bg-gradient-to-r from-primary/10 to-amber-500/10 hover:from-primary/20 hover:to-amber-500/20 border border-primary/20 rounded-full text-xs font-bold text-gray-700 transition-all hover:scale-105"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Input */}
                            <div className="rounded-b-[2rem] p-6 bg-white border-t border-gray-100">
                                <form onSubmit={handleSubmit} className="relative">
                                    <input
                                        type="text"
                                        ref={inputRef}
                                        id="chatbot-input"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder={t('placeholder')}
                                        aria-label={t('placeholder')}
                                        className="w-full pl-6 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all font-medium text-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!input.trim() || isLoading}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 gold-gradient text-black rounded-xl flex items-center justify-center shadow-lg disabled:opacity-50 transition-all hover:scale-105"
                                        aria-label="Send message"
                                    >
                                        <Send className="w-4 h-4" />
                                    </button>
                                </form>
                                <p className="text-[10px] text-center mt-4 text-gray-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                                    <Sparkles className="w-3 h-3" /> {t('poweredBy')}
                                </p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
