import { ArrowRight, CalendarCheck2, Clock3, GraduationCap, NotebookTabs, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { BentoHourglassArt, TextReveal } from '../components/BentoMotion.jsx';

export default function AuthPage() {
  const { login, register, enterDemoMode } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({ username: form.username, password: form.password });
      }
    } catch (err) {
      setError(err.message || '操作失败，请检查账号或改用免后端演示');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoEnter() {
    setLoading(true);
    setError('');
    try {
      await enterDemoMode();
    } catch (err) {
      setError(err.message || '启动演示模式失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bn-canvas grid min-h-screen place-items-center px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-5xl items-stretch gap-5 lg:grid-cols-[1.15fr_0.95fr]">
        {/* Left: Color Bento Showcase Grid */}
        <section className="bn-enter flex flex-col gap-4">
          <div className="bn-block-lavender relative flex flex-1 flex-col justify-center overflow-hidden p-6 sm:p-8">
            <div className="relative z-10 max-w-[68%] space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#121214]">
                <GraduationCap size={14} aria-hidden="true" />
                KaoyanBuddy · Color Bento
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#121214] sm:text-4xl">
                <TextReveal text="把备考装进彩色便当盒" />
              </h1>
              <p className="text-sm font-medium leading-relaxed text-[#121214]/75">
                以高对比时间块拆解英语、政治、数学与专业课节奏，每一天进度直观可见。
              </p>
            </div>
            <BentoHourglassArt className="pointer-events-none absolute -bottom-2 right-2 h-36 w-40 opacity-95 sm:right-4 sm:h-44 sm:w-48" />
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            <div className="bn-block-lime flex flex-col justify-between p-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#121214] text-[#d8ee2e]">
                <CalendarCheck2 size={16} aria-hidden="true" />
              </span>
              <div className="mt-4">
                <p className="text-sm font-extrabold text-[#121214]">时间块任务</p>
                <p className="mt-0.5 text-xs font-medium text-[#121214]/75">一键生成今日学习块</p>
              </div>
            </div>

            <div className="bn-block-amber flex flex-col justify-between p-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/60 text-[#121214]">
                <Clock3 size={16} aria-hidden="true" />
              </span>
              <div className="mt-4">
                <p className="text-sm font-extrabold text-[#121214]">7 日趋势复盘</p>
                <p className="mt-0.5 text-xs font-medium text-[#121214]/75">计划与实际投入对比</p>
              </div>
            </div>

            <div className="bn-block-sky col-span-2 flex flex-col justify-between p-4 sm:col-span-1">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/60 text-[#121214]">
                <NotebookTabs size={16} aria-hidden="true" />
              </span>
              <div className="mt-4">
                <p className="text-sm font-extrabold text-[#121214]">科目 + AI 伴学</p>
                <p className="mt-0.5 text-xs font-medium text-[#121214]/75">备考规划随问随拆</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Matte White Bento Auth Card */}
        <section className="bn-card bn-enter flex flex-col justify-between p-6 sm:p-8" style={{ animationDelay: '60ms' }}>
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#686866]">WORKSPACE ACCESS</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#121214]">
                  {isRegister ? '创建备考档案' : '进入学习工作台'}
                </h2>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#121214] text-[#d8ee2e]">
                <Sparkles size={20} aria-hidden="true" />
              </div>
            </div>

            <div className="bn-segmented mt-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={!isRegister ? 'is-active' : ''}
              >
                登录
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={isRegister ? 'is-active' : ''}
              >
                注册
              </button>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              <Field
                label="用户名"
                placeholder="输入你的备考昵称"
                value={form.username}
                onChange={(value) => setForm((current) => ({ ...current, username: value }))}
                autoComplete="username"
              />
              {isRegister && (
                <Field
                  label="邮箱"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(value) => setForm((current) => ({ ...current, email: value }))}
                  autoComplete="email"
                />
              )}
              <Field
                label="密码"
                type="password"
                placeholder="输入登录密码"
                value={form.password}
                onChange={(value) => setForm((current) => ({ ...current, password: value }))}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />

              {error && (
                <p className="rounded-2xl bg-[#fdeae8] px-4 py-2.5 text-xs font-semibold text-[#b42318]">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="bn-btn-primary w-full">
                {loading ? '处理中…' : isRegister ? '创建账号并进入' : '登录工作台'}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="mt-6 border-t border-[#121214]/10 pt-5">
            <button
              type="button"
              onClick={handleDemoEnter}
              disabled={loading}
              data-action="enter-demo"
              className="bn-btn-lime w-full"
            >
              <Sparkles size={16} aria-hidden="true" />
              本地演示预览（免后端）
            </button>
            <p className="mt-2 text-center text-[11.5px] text-[#686866]">
              无需启动 Spring Boot / MySQL，立即体验完整 4 大板块与示例数据
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({ label, type = 'text', placeholder, value, onChange, autoComplete }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-[#121214]">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required
        className="bn-input"
      />
    </label>
  );
}
