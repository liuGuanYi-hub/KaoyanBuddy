import { CalendarPlus, Check, Edit3, Plus, RefreshCcw, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { SixDotOrbit, TextReveal } from '../components/BentoMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { minutesToHours, todayISO } from '../utils/date.js';

const blankTask = {
  subjectId: '',
  title: '',
  description: '',
  taskDate: todayISO(),
  status: 'TODO',
  priority: 'MEDIUM',
  plannedMinutes: 60,
  actualMinutes: 0,
};

const statusText = {
  TODO: '待开始',
  IN_PROGRESS: '进行中',
  DONE: '已完成',
};

const statusPillStyle = {
  TODO: { bg: '#f4f4f1', ink: '#686866' },
  IN_PROGRESS: { bg: '#a8ccf8', ink: '#121214' },
  DONE: { bg: '#d8ee2e', ink: '#121214' },
};

const priorityText = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
};

const priorityPillStyle = {
  LOW: { bg: '#f4f4f1', ink: '#686866' },
  MEDIUM: { bg: '#f0be63', ink: '#121214' },
  HIGH: { bg: '#f2a6d8', ink: '#121214' },
};

export default function TasksPage() {
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ date: todayISO(), status: '', subjectId: '' });
  const [form, setForm] = useState(blankTask);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.listSubjects(), api.listTasks(filters)])
      .then(([subjectData, taskData]) => {
        setSubjects(subjectData);
        setTasks(taskData);
        if (subjectData.length && !form.subjectId) {
          setForm((current) => ({ ...current, subjectId: String(subjectData[0].id) }));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reloadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  function reloadTasks() {
    setError('');
    api.listTasks(filters)
      .then(setTasks)
      .catch((err) => setError(err.message));
  }

  async function reloadSubjects() {
    const data = await api.listSubjects();
    setSubjects(data);
    if (data.length && !form.subjectId) {
      setForm((current) => ({ ...current, subjectId: String(data[0].id) }));
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.subjectId) {
      setError('请先创建或生成科目');
      return;
    }

    setSaving(true);
    setError('');
    const payload = {
      ...form,
      subjectId: Number(form.subjectId),
      plannedMinutes: Number(form.plannedMinutes),
      actualMinutes: Number(form.actualMinutes || 0),
    };

    try {
      if (editingId) {
        await api.updateTask(editingId, payload);
      } else {
        await api.createTask(payload);
      }
      setForm(
        subjects.length
          ? { ...blankTask, subjectId: String(subjects[0].id), taskDate: filters.date || todayISO() }
          : blankTask,
      );
      setEditingId(null);
      reloadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function generate() {
    setSaving(true);
    setError('');
    try {
      await api.generateTasks({ date: filters.date || todayISO(), totalMinutes: 360 });
      await reloadSubjects();
      reloadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(task) {
    setEditingId(task.id);
    setConfirmDeleteId(null);
    setForm({
      subjectId: String(task.subject.id),
      title: task.title,
      description: task.description || '',
      taskDate: task.taskDate,
      status: task.status,
      priority: task.priority,
      plannedMinutes: task.plannedMinutes,
      actualMinutes: task.actualMinutes,
    });
  }

  async function markDone(task) {
    setError('');
    try {
      const nextStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
      await api.updateTaskStatus(task.id, {
        status: nextStatus,
        actualMinutes: nextStatus === 'DONE' ? task.actualMinutes || task.plannedMinutes : task.actualMinutes,
      });
      reloadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    setError('');
    try {
      await api.deleteTask(id);
      setConfirmDeleteId(null);
      reloadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bn-block-amber bn-enter flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="rounded-full bg-white/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#121214]">
            DAILY BENTO BLOCKS
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#121214]">
            <TextReveal text="时间块任务流" />
          </h1>
          <p className="mt-1 text-xs font-medium text-[#121214]/75">
            支持按日期与学科筛选、手动拆块、以及一键按每日 6 小时节奏自动分配复习块
          </p>
        </div>
        <button type="button" onClick={generate} disabled={saving} className="bn-btn-primary shrink-0">
          <CalendarPlus size={16} aria-hidden="true" />
          一键生成今日计划
        </button>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[360px_1fr]">
        {/* Left Form Card */}
        <section className="bn-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#121214]">{editingId ? '编辑任务块' : '新增任务块'}</h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(subjects.length ? { ...blankTask, subjectId: String(subjects[0].id) } : blankTask);
                }}
                className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f1] text-[#121214] hover:bg-[#dcdcd8]"
                aria-label="取消编辑"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#121214]">所属科目</span>
              <select
                value={form.subjectId}
                onChange={(event) => setForm((current) => ({ ...current, subjectId: event.target.value }))}
                className="bn-input"
              >
                <option value="">请选择科目</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </label>

            <Field
              label="任务标题"
              placeholder="如：阅读真题精读两篇"
              value={form.title}
              onChange={(value) => setForm((current) => ({ ...current, title: value }))}
            />

            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-[#121214]">补充说明</span>
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                rows={3}
                placeholder="拆解方法、错因提示或目标页数"
                className="bn-input resize-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="日期"
                type="date"
                value={form.taskDate}
                onChange={(value) => setForm((current) => ({ ...current, taskDate: value }))}
              />
              <Field
                label="计划分钟"
                type="number"
                value={form.plannedMinutes}
                onChange={(value) => setForm((current) => ({ ...current, plannedMinutes: value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="状态"
                value={form.status}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
                options={statusText}
              />
              <Select
                label="优先级"
                value={form.priority}
                onChange={(value) => setForm((current) => ({ ...current, priority: value }))}
                options={priorityText}
              />
            </div>

            <Field
              label="实际分钟"
              type="number"
              value={form.actualMinutes}
              onChange={(value) => setForm((current) => ({ ...current, actualMinutes: value }))}
            />

            <button type="submit" disabled={saving} className="bn-btn-primary w-full">
              <Plus size={17} aria-hidden="true" />
              {saving ? '保存中…' : editingId ? '保存修改' : '加入时间块'}
            </button>
          </form>
        </section>

        {/* Right List & Filters */}
        <section className="bn-card p-5 sm:p-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#121214]">任务列表</h2>
              <p className="whitespace-nowrap text-xs font-medium text-[#686866]">
                当前显示：{filters.date || '全部日期'} · 共 {tasks.length} 项
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              <input
                type="date"
                value={filters.date}
                onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))}
                className="bn-input py-2 text-xs"
                aria-label="按日期筛选"
              />
              <select
                value={filters.status}
                onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
                className="bn-input py-2 text-xs"
                aria-label="按状态筛选"
              >
                <option value="">全部状态</option>
                {Object.entries(statusText).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={filters.subjectId}
                onChange={(event) => setFilters((current) => ({ ...current, subjectId: event.target.value }))}
                className="bn-input py-2 text-xs"
                aria-label="按科目筛选"
              >
                <option value="">全部科目</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setFilters({ date: '', status: '', subjectId: '' })}
                className="bn-btn-ghost h-auto py-2 text-xs"
              >
                查看全部
              </button>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-2xl bg-[#fdeae8] px-4 py-2.5 text-xs font-semibold text-[#b42318]">
              {error}
            </p>
          )}

          <div className="mt-5">
            {loading ? (
              <div className="flex flex-col items-center gap-3 py-10">
                <SixDotOrbit />
                <p className="text-xs font-semibold text-[#686866]">加载任务列表…</p>
              </div>
            ) : tasks.length ? (
              <div className="space-y-3">
                {tasks.map((task) => {
                  const done = task.status === 'DONE';
                  const stStyle = statusPillStyle[task.status] || statusPillStyle.TODO;
                  const prStyle = priorityPillStyle[task.priority] || priorityPillStyle.MEDIUM;

                  return (
                    <article
                      key={task.id}
                      className="rounded-[22px] bg-[#f4f4f1] p-4 transition hover:bg-[#ecece8]"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => markDone(task)}
                            className={`bn-check mt-0.5 ${done ? 'is-on' : ''}`}
                            aria-label="切换完成状态"
                          >
                            {done ? <Check size={14} strokeWidth={2.8} /> : null}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: task.subject.color }}
                              />
                              <h3
                                className={`text-sm font-extrabold ${
                                  done ? 'text-[#686866] line-through' : 'text-[#121214]'
                                }`}
                              >
                                {task.title}
                              </h3>
                              <span className="bn-tag bg-white text-[#121214]">{task.subject.name}</span>
                              <span className="bn-tag" style={{ backgroundColor: stStyle.bg, color: stStyle.ink }}>
                                {statusText[task.status]}
                              </span>
                              <span className="bn-tag" style={{ backgroundColor: prStyle.bg, color: prStyle.ink }}>
                                {priorityText[task.priority]}优先级
                              </span>
                            </div>

                            {task.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#686866]">{task.description}</p>
                            )}
                            <p className="t-num mt-2 text-xs font-medium text-[#686866]">
                              {task.taskDate} · 计划 {minutesToHours(task.plannedMinutes)} · 实际{' '}
                              {minutesToHours(task.actualMinutes)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
                          <button
                            type="button"
                            onClick={() => markDone(task)}
                            className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#121214] shadow-sm transition hover:bg-[#d8ee2e]"
                            aria-label={done ? '恢复未完成' : '标记完成'}
                          >
                            {done ? <RefreshCcw size={14} /> : <Check size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(task)}
                            className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#121214] shadow-sm transition hover:bg-[#dcdcd8]"
                            aria-label="编辑任务"
                          >
                            <Edit3 size={14} />
                          </button>
                          {confirmDeleteId === task.id ? (
                            <div className="flex items-center gap-1 rounded-full bg-[#121214] p-1">
                              <button
                                type="button"
                                onClick={() => remove(task.id)}
                                className="rounded-full bg-[#f2a6d8] px-2.5 py-0.5 text-[11px] font-bold text-[#121214]"
                              >
                                确认删除
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 text-[11px] font-semibold text-white/80"
                              >
                                取消
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(task.id)}
                              className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#b42318] shadow-sm transition hover:bg-[#fdeae8]"
                              aria-label="删除任务"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="当前筛选条件下没有任务"
                description="切换全部日期或点击右上角“一键生成今日计划”"
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, type = 'text', placeholder, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-[#121214]">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        required={label !== '实际分钟'}
        className="bn-input"
      />
    </label>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-[#121214]">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="bn-input">
        {Object.entries(options).map(([optionValue, labelText]) => (
          <option key={optionValue} value={optionValue}>
            {labelText}
          </option>
        ))}
      </select>
    </label>
  );
}
