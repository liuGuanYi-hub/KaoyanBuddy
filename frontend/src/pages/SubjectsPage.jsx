import { Edit3, NotebookTabs, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { SixDotOrbit, TextReveal } from '../components/BentoMotion.jsx';
import EmptyState from '../components/EmptyState.jsx';

const blankForm = { name: '', category: '公共课', color: '#8b7cf0', targetHours: 120 };
const colors = ['#8b7cf0', '#e5a93b', '#5b9cf2', '#6ba853', '#ec78be', '#14b8a6', '#f97316'];

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    reload();
  }, []);

  function reload() {
    setLoading(true);
    api.listSubjects()
      .then(setSubjects)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    const payload = { ...form, targetHours: Number(form.targetHours) };
    try {
      if (editingId) {
        await api.updateSubject(editingId, payload);
      } else {
        await api.createSubject(payload);
      }
      setForm(blankForm);
      setEditingId(null);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    setError('');
    try {
      await api.deleteSubject(id);
      setConfirmDeleteId(null);
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(subject) {
    setEditingId(subject.id);
    setConfirmDeleteId(null);
    setForm({
      name: subject.name,
      category: subject.category,
      color: subject.color,
      targetHours: subject.targetHours,
    });
  }

  return (
    <div className="space-y-5">
      <section className="bn-block-sky bn-enter flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="rounded-full bg-white/55 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#121214]">
            SUBJECT MATRIX
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#121214]">
            <TextReveal text="学科与目标时长" />
          </h1>
          <p className="mt-1 text-xs font-medium text-[#121214]/75">
            为公共课与专业课配置色标与阶段目标小时数，同步映射看板图表与任务分类
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#121214] px-4 py-2 text-xs font-bold text-white">
          <NotebookTabs size={15} className="text-[#d8ee2e]" aria-hidden="true" />
          当前 {subjects.length} 门学科
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[360px_1fr]">
        <section className="bn-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#121214]">{editingId ? '编辑科目' : '新增科目'}</h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(blankForm);
                }}
                className="grid h-8 w-8 place-items-center rounded-full bg-[#f4f4f1] text-[#121214] hover:bg-[#dcdcd8]"
                aria-label="取消编辑"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Field
              label="科目名称"
              placeholder="如：数据结构 / 英语一"
              value={form.name}
              onChange={(value) => setForm((current) => ({ ...current, name: value }))}
            />
            <Field
              label="所属分类"
              placeholder="公共课 / 专业课"
              value={form.category}
              onChange={(value) => setForm((current) => ({ ...current, category: value }))}
            />

            <label className="block">
              <span className="mb-2 block text-xs font-bold text-[#121214]">Bento 色标</span>
              <div className="flex flex-wrap gap-2.5">
                {colors.map((color) => {
                  const selected = form.color === color;
                  return (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setForm((current) => ({ ...current, color }))}
                      className={`h-8 w-8 rounded-full transition-transform ${
                        selected ? 'scale-110 ring-2 ring-[#121214] ring-offset-2 ring-offset-white' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`选择颜色 ${color}`}
                    />
                  );
                })}
              </div>
            </label>

            <Field
              label="目标小时"
              type="number"
              value={form.targetHours}
              onChange={(value) => setForm((current) => ({ ...current, targetHours: value }))}
            />

            {error && (
              <p className="rounded-2xl bg-[#fdeae8] px-4 py-2.5 text-xs font-semibold text-[#b42318]">
                {error}
              </p>
            )}

            <button type="submit" disabled={saving} className="bn-btn-primary w-full">
              <Plus size={17} aria-hidden="true" />
              {saving ? '保存中…' : editingId ? '保存科目' : '添加科目'}
            </button>
          </form>
        </section>

        <section className="bn-card p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-extrabold text-[#121214]">科目卡片</h2>
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <SixDotOrbit />
              <p className="text-xs font-semibold text-[#686866]">读取科目列表…</p>
            </div>
          ) : subjects.length ? (
            <div className="grid gap-3.5 md:grid-cols-2">
              {subjects.map((subject) => (
                <article
                  key={subject.id}
                  className="rounded-[22px] bg-[#f4f4f1] p-4 transition hover:bg-[#ecece8]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white"
                          style={{ backgroundColor: subject.color }}
                        />
                        <h3 className="truncate text-base font-extrabold text-[#121214]">{subject.name}</h3>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="bn-tag bg-white text-[#121214]">{subject.category}</span>
                        <span className="bn-tag t-num bg-[#121214] text-[#d8ee2e]">
                          目标 {subject.targetHours} 小时
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(subject)}
                        className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#121214] shadow-sm hover:bg-[#dcdcd8]"
                        aria-label="编辑科目"
                      >
                        <Edit3 size={14} />
                      </button>
                      {confirmDeleteId === subject.id ? (
                        <div className="flex items-center gap-1 rounded-full bg-[#121214] p-1">
                          <button
                            type="button"
                            onClick={() => remove(subject.id)}
                            className="rounded-full bg-[#f2a6d8] px-2.5 py-0.5 text-[11px] font-bold text-[#121214]"
                          >
                            确认删
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 text-[11px] font-semibold text-white/80"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(subject.id)}
                          className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#b42318] shadow-sm hover:bg-[#fdeae8]"
                          aria-label="删除科目"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="还没有科目" description="在左侧创建一个考研科目开始规划" />
          )}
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
        required
        className="bn-input"
      />
    </label>
  );
}
