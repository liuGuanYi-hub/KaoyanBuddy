const STATE_KEY = 'kaoyan_buddy_mock_state';
const TOKEN_PREFIX = 'mock-token-';

const seedSubjects = [
  { name: '英语', category: '公共课', color: '#8b7cf0', targetHours: 180 },
  { name: '政治', category: '公共课', color: '#e5a93b', targetHours: 120 },
  { name: '数学', category: '公共课', color: '#5b9cf2', targetHours: 220 },
  { name: '专业课', category: '专业课', color: '#6ba853', targetHours: 260 },
];

const seedTaskTitles = {
  英语: ['阅读真题精读', '长难句拆解', '核心词汇滚动复盘'],
  政治: ['选择题知识点复盘', '时政材料整理', '马原框架梳理'],
  数学: ['高数基础题限时练', '错题归因整理', '线代真题套卷'],
  专业课: ['核心章节框架复述', '名词解释背诵', '真题主观题演练'],
};

export const mockApi = {
  async register(payload) {
    await delay();
    const state = loadState();
    const username = payload.username.trim();
    const email = payload.email.trim().toLowerCase();

    if (state.users.some((user) => user.username === username)) {
      throw apiError('用户名已被使用', 400);
    }
    if (state.users.some((user) => user.email === email)) {
      throw apiError('邮箱已被使用', 400);
    }

    const user = {
      id: nextId(state, 'userSeq'),
      username,
      email,
      createdAt: now(),
    };
    state.users.push(user);
    ensureUserSeed(state, user.id);
    saveState(state);

    return { token: tokenFor(user.id), user };
  },

  async login(payload) {
    await delay();
    const state = loadState();
    const username = payload.username.trim();
    if (!username || !payload.password) {
      throw apiError('请输入用户名和密码', 400);
    }

    let user = state.users.find((item) => item.username === username);
    if (!user) {
      user = {
        id: nextId(state, 'userSeq'),
        username,
        email: `${username}@mock.local`,
        createdAt: now(),
      };
      state.users.push(user);
    }

    ensureUserSeed(state, user.id);
    saveState(state);
    return { token: tokenFor(user.id), user };
  },

  async me() {
    await delay(80);
    const { user } = requireUser();
    return user;
  },

  async listSubjects() {
    await delay();
    const { state, user } = requireUser();
    ensureUserSeed(state, user.id);
    saveState(state);
    return clone(state.subjects.filter((subject) => subject.userId === user.id).map(publicSubject));
  },

  async createSubject(payload) {
    await delay();
    const { state, user } = requireUser();
    const subject = {
      id: nextId(state, 'subjectSeq'),
      userId: user.id,
      name: payload.name.trim(),
      category: payload.category.trim(),
      color: payload.color,
      targetHours: Number(payload.targetHours || 120),
      createdAt: now(),
    };
    state.subjects.push(subject);
    saveState(state);
    return publicSubject(subject);
  },

  async updateSubject(id, payload) {
    await delay();
    const { state, user } = requireUser();
    const subject = findSubject(state, user.id, Number(id));
    Object.assign(subject, {
      name: payload.name.trim(),
      category: payload.category.trim(),
      color: payload.color,
      targetHours: Number(payload.targetHours || subject.targetHours),
    });
    saveState(state);
    return publicSubject(subject);
  },

  async deleteSubject(id) {
    await delay();
    const { state, user } = requireUser();
    const subjectId = Number(id);
    state.subjects = state.subjects.filter((subject) => !(subject.userId === user.id && subject.id === subjectId));
    state.tasks = state.tasks.filter((task) => !(task.userId === user.id && task.subjectId === subjectId));
    saveState(state);
    return null;
  },

  async listTasks(params = {}) {
    await delay();
    const { state, user } = requireUser();
    ensureUserSeed(state, user.id);
    saveState(state);
    return state.tasks
      .filter((task) => task.userId === user.id)
      .filter((task) => !params.date || task.taskDate === params.date)
      .filter((task) => !params.status || task.status === params.status)
      .filter((task) => !params.subjectId || task.subjectId === Number(params.subjectId))
      .sort((a, b) => `${a.taskDate}-${a.id}`.localeCompare(`${b.taskDate}-${b.id}`))
      .map((task) => publicTask(state, task));
  },

  async createTask(payload) {
    await delay();
    const { state, user } = requireUser();
    findSubject(state, user.id, Number(payload.subjectId));
    const task = {
      id: nextId(state, 'taskSeq'),
      userId: user.id,
      subjectId: Number(payload.subjectId),
      title: payload.title.trim(),
      description: payload.description?.trim() || '',
      taskDate: payload.taskDate,
      status: payload.status || 'TODO',
      priority: payload.priority || 'MEDIUM',
      plannedMinutes: Number(payload.plannedMinutes || 60),
      actualMinutes: Number(payload.actualMinutes || 0),
      completedAt: payload.status === 'DONE' ? now() : null,
      createdAt: now(),
    };
    state.tasks.push(task);
    saveState(state);
    return publicTask(state, task);
  },

  async updateTask(id, payload) {
    await delay();
    const { state, user } = requireUser();
    const task = findTask(state, user.id, Number(id));
    findSubject(state, user.id, Number(payload.subjectId));
    Object.assign(task, {
      subjectId: Number(payload.subjectId),
      title: payload.title.trim(),
      description: payload.description?.trim() || '',
      taskDate: payload.taskDate,
      status: payload.status || task.status,
      priority: payload.priority || task.priority,
      plannedMinutes: Number(payload.plannedMinutes || task.plannedMinutes),
      actualMinutes: Number(payload.actualMinutes ?? task.actualMinutes),
    });
    task.completedAt = task.status === 'DONE' ? task.completedAt || now() : null;
    saveState(state);
    return publicTask(state, task);
  },

  async updateTaskStatus(id, payload) {
    await delay();
    const { state, user } = requireUser();
    const task = findTask(state, user.id, Number(id));
    task.status = payload.status;
    if (payload.actualMinutes !== undefined && payload.actualMinutes !== null) {
      task.actualMinutes = Number(payload.actualMinutes);
    }
    task.completedAt = task.status === 'DONE' ? task.completedAt || now() : null;
    saveState(state);
    return publicTask(state, task);
  },

  async deleteTask(id) {
    await delay();
    const { state, user } = requireUser();
    state.tasks = state.tasks.filter((task) => !(task.userId === user.id && task.id === Number(id)));
    saveState(state);
    return null;
  },

  async generateTasks(payload) {
    await delay();
    const { state, user } = requireUser();
    ensureUserSeed(state, user.id, { includeTasks: false });
    const subjects = state.subjects.filter((subject) => subject.userId === user.id);
    const date = payload.date || todayISO();
    const totalMinutes = Number(payload.totalMinutes || 360);
    const plannedMinutes = Math.max(30, Math.floor(totalMinutes / Math.max(subjects.length, 1)));
    const created = [];

    subjects.forEach((subject) => {
      const title = `${subject.name} 今日复习`;
      const exists = state.tasks.some((task) => (
        task.userId === user.id
        && task.subjectId === subject.id
        && task.taskDate === date
        && task.title === title
      ));
      if (exists) {
        return;
      }

      const task = {
        id: nextId(state, 'taskSeq'),
        userId: user.id,
        subjectId: subject.id,
        title,
        description: '按计划完成知识点复盘、真题练习和错题整理。',
        taskDate: date,
        status: 'TODO',
        priority: 'MEDIUM',
        plannedMinutes,
        actualMinutes: 0,
        completedAt: null,
        createdAt: now(),
      };
      state.tasks.push(task);
      created.push(publicTask(state, task));
    });

    saveState(state);
    return created;
  },

  async dashboardSummary(params = {}) {
    await delay();
    const { state, user } = requireUser();
    ensureUserSeed(state, user.id);
    saveState(state);

    const end = params.end || todayISO();
    const start = params.start || shiftDateISO(end, -6);
    const tasks = state.tasks
      .filter((task) => task.userId === user.id)
      .filter((task) => task.taskDate >= start && task.taskDate <= end);

    const completedTasks = tasks.filter((task) => task.status === 'DONE').length;
    const plannedMinutes = sum(tasks, 'plannedMinutes');
    const actualMinutes = sum(tasks, 'actualMinutes');
    const subjects = state.subjects
      .filter((subject) => subject.userId === user.id)
      .map((subject) => {
        const subjectTasks = tasks.filter((task) => task.subjectId === subject.id);
        return {
          subjectId: subject.id,
          subjectName: subject.name,
          color: subject.color,
          totalTasks: subjectTasks.length,
          completedTasks: subjectTasks.filter((task) => task.status === 'DONE').length,
          plannedMinutes: sum(subjectTasks, 'plannedMinutes'),
          actualMinutes: sum(subjectTasks, 'actualMinutes'),
        };
      })
      .filter((subject) => subject.totalTasks > 0 || subject.actualMinutes > 0);

    return {
      totalTasks: tasks.length,
      completedTasks,
      completionRate: tasks.length ? Math.round((completedTasks / tasks.length) * 10000) / 100 : 0,
      plannedMinutes,
      actualMinutes,
      subjects,
      days: dateRange(start, end).map((date) => {
        const dayTasks = tasks.filter((task) => task.taskDate === date);
        return {
          date,
          totalTasks: dayTasks.length,
          completedTasks: dayTasks.filter((task) => task.status === 'DONE').length,
          actualMinutes: sum(dayTasks, 'actualMinutes'),
        };
      }),
    };
  },

  async chat(payload) {
    await delay(500);
    const { state, user } = requireUser();
    ensureUserSeed(state, user.id);
    return {
      fallback: true,
      answer: buildMockChatReply(payload.message || '', state, user),
    };
  },
};

function loadState() {
  const raw = localStorage.getItem(STATE_KEY);
  if (!raw) {
    return initialState();
  }
  try {
    return JSON.parse(raw);
  } catch {
    return initialState();
  }
}

function saveState(state) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function initialState() {
  return {
    userSeq: 1,
    subjectSeq: 1,
    taskSeq: 1,
    users: [],
    subjects: [],
    tasks: [],
  };
}

function requireUser() {
  const state = loadState();
  const token = localStorage.getItem('kaoyan_buddy_token') || '';
  const userId = Number(token.startsWith(TOKEN_PREFIX) ? token.split('-')[2] : 0);
  const user = state.users.find((item) => item.id === userId);
  if (!user) {
    localStorage.removeItem('kaoyan_buddy_token');
    window.dispatchEvent(new Event('kaoyan-buddy-auth-expired'));
    throw apiError('登录已过期，请重新登录', 401);
  }
  return { state, user };
}

function ensureUserSeed(state, userId, options = { includeTasks: true }) {
  const hasSubjects = state.subjects.some((subject) => subject.userId === userId);
  if (!hasSubjects) {
    seedSubjects.forEach((subject) => {
      state.subjects.push({
        ...subject,
        id: nextId(state, 'subjectSeq'),
        userId,
        createdAt: now(),
      });
    });
  }

  if (options.includeTasks === false) {
    return;
  }

  const hasTasks = state.tasks.some((task) => task.userId === userId);
  if (hasTasks) {
    return;
  }

  const subjects = state.subjects.filter((subject) => subject.userId === userId);
  const offsetsBySlot = [
    [-5, -2, 0],
    [-4, -1, 0],
    [-3, -1, 0],
    [-6, -2, 1],
  ];
  subjects.forEach((subject, subjectIndex) => {
    const titles = seedTaskTitles[subject.name] || [`${subject.name} 基础复盘`];
    const slotOffsets = offsetsBySlot[subjectIndex % offsetsBySlot.length];
    titles.forEach((title, titleIndex) => {
      const offset = slotOffsets[titleIndex % slotOffsets.length];
      const done = offset < 0 || (offset === 0 && subjectIndex === 0);
      const inProgress = !done && offset === 0 && subjectIndex === 1;
      state.tasks.push({
        id: nextId(state, 'taskSeq'),
        userId,
        subjectId: subject.id,
        title,
        description: done ? '完成后整理关键错因和可复用方法。' : '保持专注，结束后记录实际投入时长。',
        taskDate: shiftDateISO(todayISO(), offset),
        status: done ? 'DONE' : inProgress ? 'IN_PROGRESS' : 'TODO',
        priority: subjectIndex % 2 === 0 ? 'HIGH' : 'MEDIUM',
        plannedMinutes: 60 + subjectIndex * 15,
        actualMinutes: done ? 55 + subjectIndex * 15 : inProgress ? 25 : 0,
        completedAt: done ? now() : null,
        createdAt: now(),
      });
    });
  });
}

function publicTask(state, task) {
  return {
    id: task.id,
    subject: publicSubject(findSubject(state, task.userId, task.subjectId)),
    title: task.title,
    description: task.description,
    taskDate: task.taskDate,
    status: task.status,
    priority: task.priority,
    plannedMinutes: task.plannedMinutes,
    actualMinutes: task.actualMinutes,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
  };
}

function publicSubject(subject) {
  return {
    id: subject.id,
    name: subject.name,
    category: subject.category,
    color: subject.color,
    targetHours: subject.targetHours,
    createdAt: subject.createdAt,
  };
}

function findSubject(state, userId, subjectId) {
  const subject = state.subjects.find((item) => item.userId === userId && item.id === subjectId);
  if (!subject) {
    throw apiError('科目不存在', 404);
  }
  return subject;
}

function findTask(state, userId, taskId) {
  const task = state.tasks.find((item) => item.userId === userId && item.id === taskId);
  if (!task) {
    throw apiError('任务不存在', 404);
  }
  return task;
}

function tokenFor(userId) {
  return `${TOKEN_PREFIX}${userId}-${Date.now()}`;
}

function nextId(state, key) {
  const id = state[key];
  state[key] += 1;
  return id;
}

function apiError(message, status) {
  const error = new Error(message);
  error.status = status;
  error.fields = {};
  return error;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function delay(ms = 180) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function now() {
  return new Date().toISOString();
}

function todayISO() {
  return toLocalISO(new Date());
}

function shiftDateISO(dateISO, days) {
  const date = new Date(`${dateISO}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toLocalISO(date);
}

function dateRange(start, end) {
  const dates = [];
  const cursor = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  while (cursor <= last) {
    dates.push(toLocalISO(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

function toLocalISO(date) {
  const offset = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function sum(items, key) {
  return items.reduce((total, item) => total + Number(item[key] || 0), 0);
}

const CHAT_PROFILES = [
  {
    match: /6\s*小时|时间块|拆解|计划|安排|节奏/,
    focus: '今日 6 小时高密度时间块编排',
    diagnosis: '连续 6 小时学习不能靠意志力硬扛，必须按“高耗能输出—中耗能演练—低耗能复盘”交错排块，才能避免后半程注意力掉线和无效磨洋工。',
    blocks: [
      '1）上午双强块（合计 3 小时）：第 1 块 90 分钟专攻数学真题限时练或重难点突破，中间起身活动休息 15 分钟后接第 2 块 90 分钟英语阅读精读与长难句拆解。',
      '2）下午主攻块（合计 2 小时）：第 3 块 75 分钟推进专业课框架默写与真题演练；随后 45 分钟处理政治选择题错题与高频考点梳理，顺滑切换脑区负担。',
      '3）晚间复盘块（合计 1 小时）：用 35 分钟重做白天错题和模糊概念，再用 25 分钟对照当日任务完成度微调明日优先级与时间块长度。',
    ],
    closing: '建议每个大块里用看板的 25/45 分钟微冲刺计时推进，完成后及时打卡实际投入时长，既能直观看到今日达成率，也方便后续针对薄弱学科加块。',
  },
  {
    match: /英语|阅读|长难句|词汇|完形|作文/,
    focus: '英语阅读与错题复盘',
    diagnosis: '阅读失分往往不是单词全不认识，而是命题定位慢、同义替换识别不稳，以及复盘只停留在“看懂中文翻译”，导致下次遇到同类题型依然在两个干扰选项间摇摆。',
    blocks: [
      '1）限时精做块（50 分钟）：连续完成 2 篇真题阅读，单篇严格卡在 18 分钟内；做题时用不同符号标出“定位句模糊题”和“选项纠结题”，逼自己先建立时间压迫感。',
      '2）逐句拆解块（40 分钟）：对错题对应的长难句手写主干翻译，提炼题干与正确选项之间的同义替换词对（如抽象动词转具体表达、双否定转肯定），集中记在错题卡片中。',
      '3）高频词滚动块（25 分钟）：只背当日真题里影响做题判断的熟词僻义、逻辑连接词与作者态度词，不盲目从头泛背整本单词书。',
    ],
    closing: '晚间花 15 分钟遮住解析重选一次早上错题，能独立说出“为何排除三个干扰项”才算真正消化，次日同步调减低效泛读时长并及时在看板打卡。',
  },
  {
    match: /专业课|背诵|遗忘|记忆|名词解释|简答/,
    focus: '专业课滚动记忆与输出',
    diagnosis: '专业课背了就忘的核心原因，通常是按“整页通读”做被动输入，缺少目录骨架牵引与主动默写提取，合上书后脑海里没有检索路径。',
    blocks: [
      '1）框架先行块（35 分钟）：合上教材，用一张白纸默写本章一级标题与核心命题脉络，把零散名词解释和简答题挂到对应分支上，确保先建“抽屉”再装知识点。',
      '2）主动提取块（45 分钟）：采用“看标题—闭眼口述/默写关键词—核对漏点”的三步法推进新章节，每完成 3 个核心考点立即切换自测一次，强迫大脑检索。',
      '3）间隔回看块（30 分钟）：利用睡前或午后精力低谷时段，专门回顾第 1 天、第 3 天和第 7 天标记的模糊概念，把精力优先分配给真题高频考点。',
    ],
    closing: '今天结束后在工作台记录实际专注分钟数，并对掌握度低于七成的章节打上“高优先级”标签，明早第一块优先复盘，逐步压缩薄弱盲区。',
  },
  {
    match: /政治|冲刺|平衡|心态|焦虑|最后/,
    focus: '冲刺阶段双线平衡与稳态执行',
    diagnosis: '冲刺期最忌讳被焦虑推着“今天临时换科目”，导致专业课背诵断档、政治选择题又沦为机械刷题，看似忙碌实则核心提分动作没落地。',
    blocks: [
      '1）黄金高能块（90 分钟）：把上午头脑最清醒的时段固定锁死给专业课主观题输出或核心模块，保证拉分大头每天稳定推进，不受外界进度影响。',
      '2）政治提效块（45 分钟）：下午碎片或略疲惫时段集中刷 1 套选择题，只针对错题所在马原原理、毛中特会议或时政时间线翻查核心笔记，避免重复刷已全对模块。',
      '3）主观题框架块（35 分钟）：提炼分析题的“材料关键词→答题模板角度”映射，背核心踩分句与逻辑连接骨架，而不是逐字死记整段参考答案。',
    ],
    closing: '睡前花 10 分钟配合工作台的呼吸光球做减压收尾，核对今天已完成的时间块数量；只要日均有效专注稳在 5～6 小时，就能踏实稳住考前状态。',
  },
  {
    match: /数学|高数|线代|概率|计算|套卷/,
    focus: '数学限时运算与错因闭环',
    diagnosis: '数学卡壳通常集中在两处：看到综合题缺少第一步条件转化思路，或者思路正确但在求导、积分、矩阵变换和正负号处理中算错丢分。',
    blocks: [
      '1）限时演练块（75 分钟）：按考场节奏连续做选填小题或 2 道综合大题，遇到卡壳超过 4 分钟先标记跳过，训练取舍果断度与考场时间敏感度。',
      '2）错因归类块（45 分钟）：将错题明确标为“条件转化卡点 / 公式记混 / 计算粗心”三类；前两类写出第一步破题触发词，第三类必须从头重算拿到完整数值结果。',
      '3）题型浓缩块（30 分钟）：把同一考点（如中值定理证明、特征值相似对角化、二重积分换元）的 2～3 道变式放在一起对比条件差异。',
    ],
    closing: '当天晚上不用再开新题，用 20 分钟把白天红笔标出的算错题重新口算或演算一遍，把“看似会做实则丢分”的失误彻底消灭在当天。',
  },
];

function buildMockChatReply(rawMessage, state, user) {
  const message = rawMessage.trim() || '考研复习节奏规划';
  const today = todayISO();
  const subjects = state.subjects.filter((s) => s.userId === user.id);
  const todayTasks = state.tasks.filter((t) => t.userId === user.id && t.taskDate === today);
  const pending = todayTasks.filter((t) => t.status !== 'DONE');
  const subjectNames = subjects.slice(0, 4).map((s) => s.name).join('、') || '英语、政治、数学、专业课';
  const pendingHint = pending.length
    ? `结合你工作台当前的学科（${subjectNames}）与今日待推进的 ${pending.length} 项任务（如「${pending[0].title}」），建议按下面节奏落地：`
    : `结合你工作台当前的学科配置（${subjectNames}），建议按下面结构化节奏推进：`;

  const matched = CHAT_PROFILES.find((item) => item.match.test(message));
  if (matched) {
    return [
      `关于「${message}」，为你整理一套结构化可执行建议（聚焦：${matched.focus}）：`,
      `一、核心诊断：${matched.diagnosis}`,
      `二、分块执行（${pendingHint}）\n${matched.blocks.join('\n')}`,
      `三、当晚复盘闭环：${matched.closing}`,
    ].join('\n\n');
  }

  return [
    `关于「${message}」，为你整理一套针对性的备考推进方案：`,
    `一、核心思路：${pendingHint}不要同时在多个方向平均用力，而要先把问题切分成“必保底拿分项、可提分突破项、易失分巩固项”三层，并用 30～60 分钟的时间块逐个击破，保证每一段投入都有清晰产出。`,
    '二、三段可执行动作：\n'
      + '1）聚焦拆解块（45 分钟）：围绕当前最卡壳的 1 个具体考点或题型做限时训练，全程记录哪一步停顿超过 3 分钟，把真正拖慢节奏的卡点暴露出来。\n'
      + '2）归因修正块（40 分钟）：把错题或卡点按“概念不清、方法不会、审题或计算失误”分类，提炼 2～3 条可复用的破题触发条件写入复盘卡片。\n'
      + '3）巩固检验块（30 分钟）：换 2 道同类型变式题或脱稿复述一遍知识框架，验证自己是真的独立掌握，而不只是“看着解析觉得看懂了”。',
    '三、晚间闭环：睡前花 15 分钟重测白天标记的薄弱题，并在工作台把已完成的时间块打卡填好实际耗时；若某科连续两天超时，明天主动下调任务量并留出滚动复盘窗口。',
  ].join('\n\n');
}
