import { Bot, CalendarCheck2, Flame, LogOut, NotebookTabs, PanelsTopLeft, Sparkles } from 'lucide-react';
import { isDemoModeActive } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const navItems = [
  { id: 'dashboard', label: '今日看板', mobileLabel: '看板', icon: PanelsTopLeft },
  { id: 'tasks', label: '时间块任务', mobileLabel: '任务', icon: CalendarCheck2 },
  { id: 'subjects', label: '学科目标', mobileLabel: '科目', icon: NotebookTabs },
  { id: 'ai', label: 'AI 伴学', mobileLabel: '问答', icon: Bot },
];

export default function Layout({ activeView, onViewChange, children }) {
  const { user, logout } = useAuth();
  const demoMode = isDemoModeActive();
  const initial = (user?.username || '考').slice(0, 1).toUpperCase();

  return (
    <div className="bn-canvas">
      {/* Desktop Left Bento Rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] p-4 lg:flex lg:flex-col lg:gap-4">
        <div className="bn-card flex flex-1 flex-col justify-between p-4">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#121214] text-[#d8ee2e] shadow-sm">
                  <Sparkles size={19} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-extrabold tracking-tight text-[#121214]">KaoyanBuddy</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#686866]">Color Bento</p>
                </div>
              </div>
            </div>

            <nav className="space-y-1.5" aria-label="主导航">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onViewChange(item.id)}
                    className={`flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-[#121214] text-white shadow-sm'
                        : 'text-[#686866] hover:bg-[#f4f4f1] hover:text-[#121214]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={17} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {active && <span className="h-2 w-2 rounded-full bg-[#d8ee2e]" aria-hidden="true" />}
                  </button>
                );
              })}
            </nav>

            {/* Bento Mini Accent Block */}
            <div className="bn-block-lime p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#121214]/70">
                  STUDY RHYTHM
                </span>
                <Flame size={15} className="text-[#121214]" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-sm font-extrabold text-[#121214]">按时间块推进</p>
              <p className="mt-0.5 text-[11.5px] font-medium text-[#121214]/75">
                拆清今日必做、限时复盘与晚间错题回看
              </p>
            </div>
          </div>

          {/* Dark Bento Profile Block */}
          <div className="bn-block-dark p-3.5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#a79cf4] text-sm font-extrabold text-[#121214]">
                {initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">{user?.username || '学习者'}</p>
                <p className="truncate text-[11px] text-white/60">
                  {demoMode ? '本地演示 · 离线保存' : user?.email || '已连接同步'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-white/12 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <LogOut size={14} aria-hidden="true" />
              退出登录
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="sticky top-0 z-30 border-b border-[#121214]/10 bg-[#e8e8e6]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#121214] text-[#d8ee2e]">
              <Sparkles size={17} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight text-[#121214]">KaoyanBuddy</p>
              <p className="text-[11px] text-[#686866]">
                {demoMode ? '本地演示模式' : user?.username || '考研规划'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121214] shadow-sm"
            aria-label="退出登录"
          >
            <LogOut size={14} aria-hidden="true" />
            退出
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-28 lg:pb-8 lg:pl-[264px]">
        <div className="mx-auto max-w-[1220px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          {demoMode && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#121214] shadow-sm">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#a79cf4]" aria-hidden="true" />
                当前处于本地演示模式，所有科目、任务与计时修改实时保存在浏览器本地。
              </span>
              <span className="rounded-full bg-[#d8ee2e] px-2.5 py-0.5 text-[11px] font-bold text-[#121214]">
                免后端演示
              </span>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Signature Floating Charcoal Pill TabBar (ScreenBench Bento) */}
      <nav className="bn-mobile-tabbar lg:hidden" aria-label="移动端导航">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`bn-mobile-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
