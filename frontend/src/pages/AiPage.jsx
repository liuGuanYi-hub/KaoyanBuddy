import { Bot, Send, Sparkles, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { AiThoughtPill, CopyButton, SixDotOrbit, TextReveal } from '../components/BentoMotion.jsx';

const QUICK_PROMPTS = [
  '帮我拆解今天 6 小时英语和数学复习时间块',
  '英语阅读错题怎么复盘最有效？',
  '专业课背诵总是遗忘怎么安排滚动复习？',
  '最后冲刺阶段如何平衡政治与专业课？',
];

export default function AiPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '可以问我复习节奏、科目时间块分配、错题复盘或考前冲刺规划。点击下方快捷提问或输入你的具体问题即可开始。',
      fallback: false,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  async function sendText(rawText) {
    const text = rawText.trim();
    if (!text || loading) {
      return;
    }

    setInput('');
    setError('');
    setMessages((current) => [...current, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const response = await api.chat({ message: text });
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: response.answer, fallback: Boolean(response.fallback) },
      ]);
    } catch (err) {
      setError(err.message || '请求失败');
    } finally {
      setLoading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    sendText(input);
  }

  return (
    <section className="bn-card mx-auto flex min-h-[560px] max-w-4xl flex-col overflow-hidden lg:h-[calc(100vh-5rem)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#121214]/10 bg-[#f4f4f1] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#121214] text-[#d8ee2e]">
            <Bot size={20} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#121214]">
              <TextReveal text="AI 考研伴学助教" />
            </h1>
            <p className="text-xs text-[#686866]">未配置 DeepSeek Key 时自动提供本地结构化复习建议</p>
          </div>
        </div>
        <AiThoughtPill active={loading} />
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 border-b border-[#121214]/8 bg-white px-5 py-3 sm:px-6">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => sendText(prompt)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f1] px-3 py-1.5 text-xs font-semibold text-[#121214] transition hover:bg-[#d8ee2e] disabled:opacity-50"
          >
            <Sparkles size={12} aria-hidden="true" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-[#e8e8e6]/45 p-5 sm:p-6">
        {messages.map((message, index) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={`${message.role}-${index}`}
              className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-[#121214] text-[#d8ee2e]">
                  <Bot size={17} aria-hidden="true" />
                </div>
              )}

              <div
                className={`max-w-[84%] rounded-[22px] px-4 py-3.5 text-sm leading-[1.75] shadow-sm ${
                  isUser ? 'bg-[#a79cf4] font-medium text-[#121214]' : 'bg-white text-[#121214]'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {!isUser && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#121214]/8 pt-2.5">
                    <span className="bn-tag bg-[#f4f4f1] text-[#686866]">
                      {message.fallback ? '本地降级建议' : '伴学助手'}
                    </span>
                    <CopyButton text={message.content} label="复制建议" okLabel="已复制" />
                  </div>
                )}
              </div>

              {isUser && (
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-[#d8ee2e] text-[#121214]">
                  <UserRound size={17} aria-hidden="true" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3 rounded-[20px] bg-white px-4 py-3 shadow-sm w-fit">
            <SixDotOrbit className="scale-75" />
            <span className="text-xs font-bold text-[#121214]">正在结合学习节奏生成建议…</span>
          </div>
        )}

        {error && (
          <p className="rounded-2xl bg-[#fdeae8] px-4 py-2.5 text-xs font-semibold text-[#b42318]">
            {error}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={submit} className="border-t border-[#121214]/10 bg-white p-4 sm:px-6">
        <div className="flex items-end gap-2.5 rounded-[22px] bg-[#f4f4f1] p-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                sendText(input);
              }
            }}
            rows={2}
            className="min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2 text-sm text-[#121214] outline-none placeholder:text-[#8c8c88]"
            placeholder="输入考研规划、错题复盘或时间分配问题（Enter 发送）"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#121214] text-[#d8ee2e] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-45"
            aria-label="发送"
          >
            <Send size={17} aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
