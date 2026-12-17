import {
  Bot,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock3,
  ListTodo,
  NotebookTabs,
  Pause,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api/client.js';
import {
  BentoHourglassArt,
  BreathOrb,
  CopyButton,
  SixDotOrbit,
  TextReveal,
} from '../components/BentoMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatCard from '../components/StatCard.jsx';
import { addDaysISO, minutesToHours, todayISO } from '../utils/date.js';

const statusMeta = {
  TODO: { label: '待开始', bg: '#f4f4f1', ink: '#686866' },
  IN_PROGRESS: { label: '进行中', bg: '#a8ccf8', ink: '#121214' },
  DONE: { label: '已完成', bg: '#d8ee2e', ink: '#121214' },
};

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function buildDateStrip(centerISO) {
  return [-3, -2, -1, 0, 1, 2].map((offset) => {
    const iso = addDaysISO(offset);
    const d = new Date(`${iso}T00:00:00`);
    return {
      iso,
      week: iso === centerISO ? '今日' : WEEK_LABELS[d.getDay()],
      day: String(d.getDate()),
    };
  });
}

export default function DashboardPage({ onNavigate }) {
  const today = todayISO();
  const [selectedDate, setSelectedDate] = useState(today);
  const [summary, setSummary] = useState(null);
  const [dayTasks, setDayTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Lightweight Pomodoro / Breath micro-widget
  const [focusPreset, setFocusPreset] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const dateStrip = useMemo(() => buildDateStrip(today), [today]);

  useEffect(() => {
    if (!timerRunning) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning]);

  async function loadDashboard(targetDate = selectedDate) {
    setError('');
    try {
      const [summaryData, tasksData] = await Promise.all([
        api.dashboardSummary(),
        api.listTasks({ date: targetDate }),
      ]);
      setSummary(summaryData);
      setDayTasks(tasksData);
    } catch (err) {
      setError(err.message || '加载看板数据失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard(selectedDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  async function toggleTaskDone(task) {
    const nextStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    try {
      await api.updateTaskStatus(task.id, {
        status: nextStatus,
        actualMinutes: nextStatus === 'DONE' ? task.actualMinutes || task.plannedMinutes : task.actualMinutes,
      });
      await loadDashboard(selectedDate);
    } catch (err) {
      setError(err.message || '更新任务状态失败');
    }
  }

  function switchPreset(minutes) {
    setTimerRunning(false);
    setFocusPreset(minutes);
    setSecondsLeft(minutes * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  if (loading) {
    return (
      <div className="bn-card flex min-h-[360px] flex-col items-center justify-center gap-3 p-8">
        <SixDotOrbit />
        <p className="text-sm font-semibold text-[#121214]">正在整理今日便当盒看板…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bn-card p-6">
        <p className="text-sm font-semibold text-[#b42318]">{error}</p>
        <button type="button" onClick={() => loadDashboard(selectedDate)} className="bn-btn-primary mt-4">
          重新加载
        </button>
      </div>
    );
  }

  const dayData = (summary?.days || []).map((item) => ({
    date: item.date.slice(5),
    学习分钟: item.actualMinutes,
    完成任务: item.completedTasks,
  }));

  const summaryCopyText = [
    `KaoyanBuddy 备考简报（${today}）`,
    `总任务 ${summary.totalTasks} 项 · 已完成 ${summary.completedTasks} 项（${summary.completionRate}%）`,
    `计划投入 ${minutesToHours(summary.plannedMinutes)} · 实际学习 ${minutesToHours(summary.actualMinutes)}`,
    ...(summary.subjects || []).map(
      (s) => `- ${s.subjectName}: ${s.completedTasks}/${s.totalTasks} 项 · ${minutesToHours(s.actualMinutes)}`,
    ),
  ].join('\n');

  return (
    <div className="space-y-5">
      {/* Top Bento Hero + Focus Breath Card */}
      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <section className="bn-block-lavender bn-enter relative flex flex-col justify-between overflow-hidden p-6 sm:p-7">
          <div className="relative z-10 max-w-[70%] space-y-2.5 sm:max-w-[66%]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#121214] px-3 py-1 text-[11px] font-bold text-[#d8ee2e]">
                今日学习节奏
              </span>
              <span className="rounded-full bg-white/45 px-3 py-1 text-[11px] font-bold text-[#121214]">
                完成率 {summary.completionRate}%
              </span>
            </div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[#121214] sm:text-3xl">
              <TextReveal text="深度专注 · 备考时间块" />
            </h1>
            <p className="text-sm font-medium text-[#121214]/75">
              本周期已打卡 {summary.completedTasks}/{summary.totalTasks} 项任务，累计专注{' '}
              <strong className="t-num font-extrabold text-[#121214]">
                {minutesToHours(summary.actualMinutes)}
              </strong>
              。
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate?.('tasks')}
                className="bn-btn-primary h-10 px-4 text-xs"
              >
                <CalendarPlus size={15} aria-hidden="true" />
                管理今日时间块
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('ai')}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/55 px-4 text-xs font-bold text-[#121214] transition hover:bg-white/80"
              >
                <Bot size={15} aria-hidden="true" />
                AI 拆解复习
              </button>
            </div>
          </div>
          <BentoHourglassArt className="pointer-events-none absolute -bottom-1 right-1 h-36 w-40 opacity-95 sm:right-4 sm:h-44 sm:w-48" />
        </section>

        {/* Focus Timer + BreathOrb Micro-Widget */}
        <section className="bn-card bn-enter flex flex-col justify-between p-5 sm:p-6" style={{ animationDelay: '50ms' }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#686866]">
                FOCUS SPRINT · 专注呼吸
              </span>
              <p className="t-num mt-1 text-4xl font-extrabold tracking-tight text-[#121214]">
                {mm}:{ss}
              </p>
            </div>
            <BreathOrb />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[25, 45].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => switchPreset(preset)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    focusPreset === preset
                      ? 'bg-[#121214] text-white'
                      : 'bg-[#f4f4f1] text-[#686866] hover:text-[#121214]'
                  }`}
                >
                  {preset} 分钟
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchPreset(focusPreset)}
                className="grid h-9 w-9 place-items-center rounded-full bg-[#f4f4f1] text-[#121214] transition hover:bg-[#dcdcd8]"
                aria-label="重置计时"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setTimerRunning((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#d8ee2e] px-4 text-xs font-bold text-[#121214] transition hover:brightness-95"
              >
                {timerRunning ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                {timerRunning ? '暂停' : '开始专注'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Signature Bento 6-Day Pill Date Strip */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
        {dateStrip.map((item) => {
          const active = selectedDate === item.iso;
          return (
            <button
              key={item.iso}
              type="button"
              onClick={() => setSelectedDate(item.iso)}
              className={`flex flex-col items-center justify-center rounded-[20px] px-3 py-3 transition-all duration-200 ${
                active
                  ? 'bg-[#121214] text-white shadow-md'
                  : 'bg-white text-[#121214] shadow-sm hover:bg-[#f4f4f1]'
              }`}
            >
              <span className={`text-[11px] font-semibold ${active ? 'text-[#d8ee2e]' : 'text-[#686866]'}`}>
                {item.week}
              </span>
              <span className="t-num mt-0.5 text-lg font-extrabold">{item.day}</span>
            </button>
          );
        })}
      </div>

      {/* 4 Colorful Bento KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="总任务"
          value={summary.totalTasks}
          detail="近 7 天统计周期"
          icon={ListTodo}
          tone="white"
        />
        <StatCard
          label="已完成"
          value={summary.completedTasks}
          detail={`${summary.completionRate}% 达成率`}
          icon={CheckCircle2}
          tone="lime"
        />
        <StatCard
          label="计划投入"
          value={minutesToHours(summary.plannedMinutes)}
          detail="目标学习时间块"
          icon={Target}
          tone="amber"
        />
        <StatCard
          label="实际学习"
          value={minutesToHours(summary.actualMinutes)}
          detail="已打卡专注时长"
          icon={Clock3}
          tone="sky"
        />
      </div>

      {/* Middle Asymmetric Bento Row: 7-Day Chart + Selected Day Time Blocks */}
      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className="bn-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#121214]">近 7 天学习节奏</h2>
              <p className="text-xs text-[#686866]">薰衣草柱为学习分钟，琥珀柱为完成任务数</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold text-[#121214]">
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#8b7cf0]" /> 学习分钟
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#e5a93b]" /> 完成项数
              </span>
            </div>
          </div>

          {dayData.length ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dayData} barGap={6}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgba(18,18,20,0.08)" />
                  <XAxis dataKey="date" stroke="#686866" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="min" stroke="#686866" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    yAxisId="cnt"
                    orientation="right"
                    allowDecimals={false}
                    stroke="#686866"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#ffffff',
                      border: '1px solid rgba(18,18,20,0.1)',
                      borderRadius: 16,
                      boxShadow: '0 12px 28px -12px rgba(18,18,20,0.22)',
                      color: '#121214',
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    yAxisId="min"
                    dataKey="学习分钟"
                    fill="#8b7cf0"
                    radius={[10, 10, 4, 4]}
                    isAnimationActive={false}
                  />
                  <Bar
                    yAxisId="cnt"
                    dataKey="完成任务"
                    fill="#e5a93b"
                    radius={[10, 10, 4, 4]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="暂无近 7 天统计数据" />
          )}
        </section>

        <section className="bn-card flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[#121214]">
                  {selectedDate === today ? '今日时间块' : `${selectedDate.slice(5)} 时间块`}
                </h2>
                <p className="text-xs text-[#686866]">点击左侧圆点可一键打卡完成</p>
              </div>
              <span className="rounded-full bg-[#121214] px-3 py-1 text-xs font-bold text-[#d8ee2e]">
                {dayTasks.filter((t) => t.status === 'DONE').length}/{dayTasks.length}
              </span>
            </div>

            {dayTasks.length ? (
              <div className="space-y-2.5">
                {dayTasks.slice(0, 5).map((task) => {
                  const done = task.status === 'DONE';
                  const badge = statusMeta[task.status] || statusMeta.TODO;
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 rounded-[20px] bg-[#f4f4f1] p-3.5 transition hover:bg-[#ecece8]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task)}
                        className={`bn-check ${done ? 'is-on' : ''}`}
                        aria-label={done ? `取消完成 ${task.title}` : `完成 ${task.title}`}
                      >
                        {done && <Check size={14} strokeWidth={2.8} aria-hidden="true" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-bold ${
                            done ? 'text-[#686866] line-through' : 'text-[#121214]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#686866]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#121214]">
                            <i className="h-2 w-2 rounded-full" style={{ backgroundColor: task.subject.color }} />
                            {task.subject.name}
                          </span>
                          <span className="t-num">· {minutesToHours(task.plannedMinutes)}</span>
                        </div>
                      </div>
                      <span
                        className="bn-tag shrink-0"
                        style={{ backgroundColor: badge.bg, color: badge.ink }}
                      >
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="这一天还没有安排任务"
                description="可以前往任务流一键生成或手动拆块"
                action={
                  <button type="button" onClick={() => onNavigate?.('tasks')} className="bn-btn-lime">
                    去生成任务
                  </button>
                }
              />
            )}
          </div>

          {/* Pink Bento Quick Dock */}
          <div className="bn-block-pink mt-4 grid grid-cols-3 gap-2 p-2.5">
            <QuickDockButton icon={CalendarPlus} label="任务流" onClick={() => onNavigate?.('tasks')} />
            <QuickDockButton icon={NotebookTabs} label="调科目" onClick={() => onNavigate?.('subjects')} />
            <QuickDockButton icon={Bot} label="AI 问答" onClick={() => onNavigate?.('ai')} />
          </div>
        </section>
      </div>

      {/* Bottom Bento Subject Distribution */}
      <section className="bn-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#121214]">学科分布与目标进度</h2>
            <p className="text-xs text-[#686866]">按学科追踪实际投入时长与完成任务比例</p>
          </div>
          <CopyButton text={summaryCopyText} label="复制今日简报" okLabel="已复制简报" />
        </div>

        {summary.subjects.length ? (
          <div className="grid items-center gap-6 lg:grid-cols-[240px_1fr]">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.subjects}
                    dataKey="actualMinutes"
                    nameKey="subjectName"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={4}
                    isAnimationActive={false}
                  >
                    {summary.subjects.map((item) => (
                      <Cell key={item.subjectId} fill={item.color} stroke="#ffffff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#ffffff',
                      border: '1px solid rgba(18,18,20,0.1)',
                      borderRadius: 14,
                      color: '#121214',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              {summary.subjects.map((item) => {
                const pct = Math.min(
                  100,
                  Math.round((item.completedTasks / Math.max(item.totalTasks, 1)) * 100),
                );
                return (
                  <div key={item.subjectId} className="rounded-[20px] bg-[#f4f4f1] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#121214]">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.subjectName}</span>
                      </span>
                      <span className="t-num rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#121214]">
                        {minutesToHours(item.actualMinutes)}
                      </span>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#dcdcd8]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-[#686866]">
                      <span>
                        {item.completedTasks}/{item.totalTasks} 个任务完成
                      </span>
                      <span className="t-num font-bold text-[#121214]">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <EmptyState title="还没有科目进度" />
        )}
      </section>
    </div>
  );
}

function QuickDockButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-1.5 rounded-2xl bg-white/75 px-3 py-2.5 text-xs font-bold text-[#121214] transition hover:bg-white"
    >
      <Icon size={15} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
