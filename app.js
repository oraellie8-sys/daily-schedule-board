/* ============================================================
   日课 · Daily Practice
   Vanilla JS, no dependencies. Data is stored in localStorage.
   ============================================================ */

(() => {
  "use strict";

  const STORAGE_KEY = "rike.daily.dashboard.v1";
  const REVIEW_LIMIT = 500;
  const WEEKDAY_LABELS = ["日", "一", "二", "三", "四", "五", "六"];
  const WEEKDAY_LONG = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const WEEKDAY_SHORT_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const MONTH_LONG_EN = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];
  const MONTH_SHORT_EN = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const WEEKDAYS_MON_FIRST = [1, 2, 3, 4, 5, 6, 0];

  const QUOTES = [
    {
      text: "精通英语之后，人生会产生 180 度的大转变。",
      note: "学习，要先从模仿开始。",
      tag: "关于学习"
    },
    {
      text: "我们反复做的事情造就了我们。卓越不是一种行为，而是一种习惯。",
      note: "把正确的动作，重复到不需要决心。",
      tag: "关于习惯"
    },
    {
      text: "不必急着看到结果。树在扎根的时候，地面上什么也不会发生。",
      note: "安静地积累，也是一种前进。",
      tag: "关于耐心"
    },
    {
      text: "每天前进一小步，一年之后，就是三百六十五步。",
      note: "小步不停，比偶尔用力更重要。",
      tag: "关于坚持"
    },
    {
      text: "把想做的事写下来，它就从愿望变成了计划。",
      note: "清晰的下一步，能带走大部分焦虑。",
      tag: "关于行动"
    },
    {
      text: "真正的自律，是在没人看见的时候，依然选择做对的事。",
      note: "你如何度过今天，就如何度过一生。",
      tag: "关于自律"
    }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const els = {
    inlineTaskBtn: $("#inlineTaskBtn"),
    allTasksBtn: $("#allTasksBtn"),
    allTaskCount: $("#allTaskCount"),
    inlineGoalBtn: $("#inlineGoalBtn"),
    goalHistoryBtn: $("#goalHistoryBtn"),
    goalArchiveModal: $("#goalArchiveModal"),
    goalArchiveSub: $("#goalArchiveSub"),
    goalArchiveToolbar: $("#goalArchiveToolbar"),
    goalMonthFilter: $("#goalMonthFilter"),
    goalArchiveList: $("#goalArchiveList"),
    heroEyebrow: $("#heroEyebrow"),
    heroDateLabel: $("#heroDateLabel"),
    heroDay: $("#heroDay"),
    heroWeekday: $("#heroWeekday"),
    todayLabel: $("#todayLabel"),
    monthBadge: $("#monthBadge"),
    footerDate: $("#footerDate"),
    todoSummary: $("#todoSummary"),
    progressRing: $("#progressRing"),
    progressValue: $("#progressValue"),
    taskList: $("#taskList"),
    todoCard: $("#todoCard"),
    todoFooterText: $("#todoFooterText"),
    goalReminder: $("#goalReminder"),
    goalList: $("#goalList"),
    goalCount: $("#goalCount"),
    quoteIndex: $("#quoteIndex"),
    quoteContent: $("#quoteContent"),
    quoteText: $("#quoteText"),
    quoteNote: $("#quoteNote"),
    quoteTag: $("#quoteTag"),
    addQuoteBtn: $("#addQuoteBtn"),
    nextQuoteBtn: $("#nextQuoteBtn"),
    quoteModal: $("#quoteModal"),
    quoteForm: $("#quoteForm"),
    quoteInput: $("#quoteInput"),
    quoteInputError: $("#quoteInputError"),
    quoteCharCount: $("#quoteCharCount"),
    myQuotesSection: $("#myQuotesSection"),
    myQuotesCount: $("#myQuotesCount"),
    myQuoteList: $("#myQuoteList"),
    reviewInput: $("#reviewInput"),
    reviewStatus: $("#reviewStatus"),
    reviewCount: $("#reviewCount"),
    reviewHistoryBtn: $("#reviewHistoryBtn"),
    reviewHistoryCount: $("#reviewHistoryCount"),
    reviewsModal: $("#reviewsModal"),
    reviewsModalSub: $("#reviewsModalSub"),
    reviewHistoryList: $("#reviewHistoryList"),
    tasksModal: $("#tasksModal"),
    taskLibrary: $("#taskLibrary"),
    libraryTaskCount: $("#libraryTaskCount"),
    taskModal: $("#taskModal"),
    taskForm: $("#taskForm"),
    taskModalKicker: $("#taskModalKicker"),
    taskModalTitle: $("#taskModalTitle"),
    taskModalSub: $("#taskModalSub"),
    taskSubmitLabel: $("#taskSubmitLabel"),
    taskTypeHint: $("#taskTypeHint"),
    taskNameSuggestions: $("#taskNameSuggestions"),
    frequencyField: $("#frequencyField"),
    dateFieldLegend: $("#dateFieldLegend"),
    startDateLabel: $("#startDateLabel"),
    endDateWrap: $("#endDateWrap"),
    dateDash: $("#dateDash"),
    dateRange: $("#dateRange"),
    dateHint: $("#dateHint"),
    taskName: $("#taskName"),
    taskNameError: $("#taskNameError"),
    weekdayPicker: $("#weekdayPicker"),
    weekdayGrid: $("#weekdayGrid"),
    weekdayError: $("#weekdayError"),
    startDate: $("#startDate"),
    endDate: $("#endDate"),
    dateError: $("#dateError"),
    goalModal: $("#goalModal"),
    goalForm: $("#goalForm"),
    goalModalTitle: $("#goalModalTitle"),
    goalMonthText: $("#goalMonthText"),
    goalInput: $("#goalInput"),
    goalInputError: $("#goalInputError"),
    goalCharCount: $("#goalCharCount"),
    goalSubmitBtn: $("#goalSubmitBtn"),
    goalSubmitLabel: $("#goalSubmitLabel"),
    toast: $("#toast"),
    toastMessage: $("#toastMessage"),
    toastAction: $("#toastAction")
  };

  let state;
  let todayISO = getTodayISO();
  let activeModal = null;
  let lastFocusedElement = null;
  let editingTaskId = null;
  let editingGoalId = null;
  let suggestionItems = [];
  let suggestionIndex = -1;
  let goalArchiveFilter = "all";
  const expandedGoalMonths = new Set();
  let reviewTimer = null;
  let toastTimer = null;
  let toastAction = null;

  /* ---------- Date helpers ---------- */

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function toISODate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function getTodayISO() {
    return toISODate(new Date());
  }

  function parseISODate(iso) {
    const parts = String(iso || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (
      date.getFullYear() !== parts[0] ||
      date.getMonth() !== parts[1] - 1 ||
      date.getDate() !== parts[2]
    ) {
      return null;
    }
    return date;
  }

  function isValidISODate(iso) {
    return Boolean(parseISODate(iso));
  }

  function addDays(date, amount) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + amount);
    return next;
  }

  function daysAgoISO(amount) {
    return toISODate(addDays(new Date(), -amount));
  }

  function formatFullRange(startISO, endISO) {
    const start = parseISODate(startISO);
    const end = parseISODate(endISO);
    if (!start || !end) return "时间段未设置";
    if (startISO === endISO) return toISODate(start);
    return `${toISODate(start)} — ${toISODate(end)}`;
  }

  function formatCompactRange(startISO, endISO) {
    const start = parseISODate(startISO);
    const end = parseISODate(endISO);
    if (!start || !end) return "时间段未设置";
    const startText = `${pad(start.getMonth() + 1)}.${pad(start.getDate())}`;
    const endText = `${pad(end.getMonth() + 1)}.${pad(end.getDate())}`;
    if (startISO === endISO) return startText;
    if (start.getFullYear() !== end.getFullYear()) {
      return `${start.getFullYear()}.${startText} — ${end.getFullYear()}.${endText}`;
    }
    return `${startText} — ${endText}`;
  }

  function formatJoiningDate(iso) {
    const date = parseISODate(iso);
    if (!date) return "本月目标";
    return `${date.getMonth() + 1}月${date.getDate()}日加入`;
  }

  function getMonthEndISO(month = getCurrentMonth()) {
    const parts = String(month || "").split("-").map(Number);
    if (parts.length !== 2 || parts.some((part) => !Number.isFinite(part))) return getTodayISO();
    return toISODate(new Date(parts[0], parts[1], 0));
  }

  function formatMonthEnd(month = getCurrentMonth()) {
    const date = parseISODate(getMonthEndISO(month));
    if (!date) return "月底";
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function isMonthEndToday() {
    return todayISO === getMonthEndISO(getCurrentMonth());
  }

  /* ---------- Utilities ---------- */

  function uid(prefix = "id") {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return `${prefix}-${window.crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[character]));
  }

  function truncate(value, limit) {
    const text = String(value || "");
    return text.length > limit ? `${text.slice(0, limit)}…` : text;
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("日课：无法保存到本机存储。", error);
    }
  }

  /* ---------- Seed & storage ---------- */

  function createInitialState() {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    const periodStart = toISODate(firstOfMonth);
    const periodEnd = toISODate(endOfNextMonth);
    const today = toISODate(now);
    const month = today.slice(0, 7);
    const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonth = toISODate(previousMonthDate).slice(0, 7);
    const previousMonthNumber = previousMonthDate.getMonth() + 1;
    const previousCreatedA = toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 3));
    const previousAchievedA = toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 26));
    const previousCreatedB = toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 5));

    const englishTask = {
      id: uid("task"),
      name: "晨间英语精听 30 分钟",
      kind: "recurring",
      frequency: "daily",
      weekdays: [...WEEKDAYS_MON_FIRST],
      startDate: periodStart,
      endDate: periodEnd,
      createdAt: today
    };
    const readingTask = {
      id: uid("task"),
      name: "阅读《原子习惯》30 页",
      kind: "recurring",
      frequency: "daily",
      weekdays: [...WEEKDAYS_MON_FIRST],
      startDate: periodStart,
      endDate: periodEnd,
      createdAt: today
    };
    const weeklyTask = {
      id: uid("task"),
      name: "整理本周笔记与下周计划",
      kind: "recurring",
      frequency: "weekly",
      weekdays: [(now.getDay() + 2) % 7],
      startDate: periodStart,
      endDate: periodEnd,
      createdAt: today
    };
    const temporaryTask = {
      id: uid("task"),
      name: "给充电宝充电",
      kind: "temporary",
      frequency: "once",
      weekdays: [],
      startDate: today,
      endDate: today,
      createdAt: today
    };

    return {
      version: 1,
      tasks: [englishTask, readingTask, weeklyTask, temporaryTask],
      goals: [
        {
          id: uid("goal"),
          text: "完成 20 次英语影子跟读，能复述一段 3 分钟的访谈",
          month,
          createdAt: daysAgoISO(8),
          updatedAt: daysAgoISO(8)
        },
        {
          id: uid("goal"),
          text: "读完《原子习惯》，整理一份可以执行的读书笔记",
          month,
          createdAt: daysAgoISO(5),
          updatedAt: daysAgoISO(5)
        },
        {
          id: uid("goal"),
          text: "保持每周 3 次运动，本月累计完成 12 次",
          month,
          createdAt: daysAgoISO(2),
          updatedAt: daysAgoISO(2)
        },
        {
          id: uid("goal"),
          text: `完成 ${previousMonthNumber} 月英语口语挑战`,
          month: previousMonth,
          achievedAt: previousAchievedA,
          createdAt: previousCreatedA,
          updatedAt: previousAchievedA
        },
        {
          id: uid("goal"),
          text: "读完两本非虚构书籍",
          month: previousMonth,
          achievedAt: null,
          createdAt: previousCreatedB,
          updatedAt: previousCreatedB
        }
      ],
      checkins: {
        [today]: [englishTask.id]
      },
      reviews: {},
      customQuotes: [],
      quoteIndex: 0
    };
  }

  function normalizeTask(task) {
    if (!task || typeof task !== "object") return null;
    const name = String(task.name || "").trim().slice(0, 60);
    if (!name) return null;
    const startDate = isValidISODate(task.startDate) ? task.startDate : getTodayISO();
    const endDate = isValidISODate(task.endDate) && task.endDate >= startDate
      ? task.endDate
      : startDate;
    const kind = task.kind === "temporary" || task.frequency === "once" ? "temporary" : "recurring";
    const rawWeekdays = Array.isArray(task.weekdays) ? task.weekdays : [];
    const weekdays = [...new Set(rawWeekdays
      .map((day) => Number(day))
      .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))];

    return {
      id: typeof task.id === "string" && task.id ? task.id : uid("task"),
      name,
      kind,
      frequency: kind === "temporary" ? "once" : task.frequency === "weekly" ? "weekly" : "daily",
      weekdays: kind === "temporary" ? [] : weekdays.length ? weekdays : [...WEEKDAYS_MON_FIRST],
      startDate,
      endDate: kind === "temporary" ? startDate : endDate,
      createdAt: isValidISODate(task.createdAt) ? task.createdAt : startDate
    };
  }

  function normalizeGoal(goal) {
    if (!goal || typeof goal !== "object") return null;
    const text = String(goal.text || "").trim().slice(0, 120);
    if (!text) return null;
    const month = /^\d{4}-\d{2}$/.test(String(goal.month || ""))
      ? String(goal.month)
      : getTodayISO().slice(0, 7);
    return {
      id: typeof goal.id === "string" && goal.id ? goal.id : uid("goal"),
      text,
      month,
      achievedAt: isValidISODate(goal.achievedAt) ? goal.achievedAt : null,
      createdAt: isValidISODate(goal.createdAt) ? goal.createdAt : getTodayISO(),
      updatedAt: isValidISODate(goal.updatedAt) ? goal.updatedAt : getTodayISO()
    };
  }

  function normalizeCustomQuote(quote) {
    if (!quote || typeof quote !== "object") return null;
    const text = String(quote.text || "").trim().slice(0, 120);
    if (!text) return null;
    return {
      id: typeof quote.id === "string" && quote.id ? quote.id : uid("quote"),
      text,
      createdAt: isValidISODate(quote.createdAt) ? quote.createdAt : getTodayISO()
    };
  }

  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.warn("日课：无法读取本机存储。", error);
    }

    if (!raw) {
      return { state: createInitialState(), seeded: true };
    }

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.goals)) {
        throw new Error("Invalid stored state");
      }

      const checkins = {};
      if (parsed.checkins && typeof parsed.checkins === "object") {
        Object.entries(parsed.checkins).forEach(([date, ids]) => {
          if (isValidISODate(date) && Array.isArray(ids)) {
            checkins[date] = [...new Set(ids.filter((id) => typeof id === "string"))];
          }
        });
      }

      const reviews = {};
      if (parsed.reviews && typeof parsed.reviews === "object") {
        Object.entries(parsed.reviews).forEach(([date, text]) => {
          if (isValidISODate(date) && typeof text === "string" && text.trim()) {
            reviews[date] = text.slice(0, REVIEW_LIMIT);
          }
        });
      }

      const customQuotes = Array.isArray(parsed.customQuotes)
        ? parsed.customQuotes.map(normalizeCustomQuote).filter(Boolean)
        : [];
      const quoteCount = QUOTES.length + customQuotes.length;
      const quoteIndex = Number.isInteger(parsed.quoteIndex)
        ? Math.abs(parsed.quoteIndex) % quoteCount
        : 0;

      return {
        state: {
          version: 1,
          tasks: parsed.tasks.map(normalizeTask).filter(Boolean),
          goals: parsed.goals.map(normalizeGoal).filter(Boolean),
          checkins,
          reviews,
          customQuotes,
          quoteIndex
        },
        seeded: false
      };
    } catch (error) {
      console.warn("日课：本地数据不可用，已重新初始化。", error);
      return { state: createInitialState(), seeded: true };
    }
  }

  /* ---------- Data helpers ---------- */

  function getCurrentMonth() {
    return todayISO.slice(0, 7);
  }

  function getMonthGoals() {
    return state.goals.filter((goal) => goal.month === getCurrentMonth());
  }

  function getAllQuotes() {
    return [
      ...QUOTES,
      ...state.customQuotes.map((quote) => ({
        id: quote.id,
        text: quote.text,
        tag: "我的名言",
        custom: true
      }))
    ];
  }

  function isTaskActiveOn(task, iso) {
    if (!isValidISODate(iso)) return false;
    if (task.kind === "temporary") return iso === task.startDate;
    if (iso < task.startDate || iso > task.endDate) return false;
    if (task.frequency === "daily") return true;
    const date = parseISODate(iso);
    return Boolean(date) && task.weekdays.includes(date.getDay());
  }

  function getActiveTasks() {
    return state.tasks.filter((task) => isTaskActiveOn(task, todayISO));
  }

  function getDoneIds() {
    return new Set(state.checkins[todayISO] || []);
  }

  function frequencyLabel(task) {
    if (task.kind === "temporary") return "临时任务";
    if (task.frequency === "daily") return "每天";
    const orderedDays = WEEKDAYS_MON_FIRST.filter((day) => task.weekdays.includes(day));
    if (!orderedDays.length) return "每周";
    return `每周${orderedDays.map((day) => WEEKDAY_LABELS[day]).join("、")}`;
  }

  /* ---------- Rendering ---------- */

  function renderDate() {
    const date = parseISODate(todayISO) || new Date();
    const weekday = WEEKDAY_LONG[date.getDay()];
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const dateLabel = `${month + 1}月${day}日 · ${weekday}`;

    els.heroEyebrow.textContent = `${WEEKDAY_SHORT_EN[date.getDay()]} · ${pad(day)} ${MONTH_SHORT_EN[month]} ${year}`;
    els.heroDateLabel.textContent = `${year} / ${MONTH_LONG_EN[month]}`;
    els.heroDay.textContent = String(day);
    els.heroWeekday.textContent = weekday;
    els.todayLabel.textContent = dateLabel;
    els.monthBadge.textContent = `${year}.${pad(month + 1)}`;
    els.footerDate.textContent = `${year}.${pad(month + 1)}.${pad(day)}`;
    els.goalMonthText.textContent = `${year} 年 ${month + 1} 月 · ${formatMonthEnd()}截止`;
    document.title = `${month + 1}月${day}日 · 日课`;
  }

  function renderGoalReminder() {
    const goals = getMonthGoals();
    if (!isMonthEndToday() || !goals.length) {
      els.goalReminder.hidden = true;
      els.goalReminder.innerHTML = "";
      return;
    }

    els.goalReminder.hidden = false;
    els.goalReminder.innerHTML = `
      <div class="goal-reminder-head">
        <span class="goal-reminder-kicker">
          <svg class="icon" aria-hidden="true"><use href="#icon-target"/></svg>
          月底验收
        </span>
        <span class="goal-reminder-date">${escapeHTML(formatMonthEnd())}</span>
      </div>
      <p class="goal-reminder-title">本月目标今天到期</p>
      <p class="goal-reminder-copy">今天是本月最后一天，记得回看这些目标。</p>
      <ul class="goal-reminder-list">
        ${goals.map((goal) => `<li>${escapeHTML(goal.text)}</li>`).join("")}
      </ul>
      <button class="text-button goal-reminder-link" type="button" data-action="focus-goals">
        查看本月目标
        <svg class="icon" aria-hidden="true"><use href="#icon-arrow"/></svg>
      </button>
    `;
  }

  function renderTasks() {
    els.allTaskCount.textContent = String(state.tasks.length);
    renderGoalReminder();
    const tasks = getActiveTasks();
    const doneIds = getDoneIds();
    const completed = tasks.filter((task) => doneIds.has(task.id)).length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    const allDone = tasks.length > 0 && completed === tasks.length;

    els.progressRing.style.setProperty("--progress", String(progress));
    els.progressRing.setAttribute("role", "progressbar");
    els.progressRing.setAttribute("aria-valuemin", "0");
    els.progressRing.setAttribute("aria-valuemax", "100");
    els.progressRing.setAttribute("aria-valuenow", String(progress));
    els.progressRing.setAttribute("aria-label", `今日完成进度 ${progress}%`);
    els.progressValue.textContent = tasks.length ? `${progress}%` : "—";
    els.todoCard.classList.toggle("all-done", allDone);
    els.todoSummary.textContent = tasks.length ? `今天有 ${tasks.length} 件事要做` : "今天没有安排";

    if (!tasks.length) {
      els.todoFooterText.textContent = "今日待办为空";
      els.taskList.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon" aria-hidden="true">
            <svg class="icon"><use href="#icon-sun"/></svg>
          </span>
          <p>今天留白</p>
          <span>从一件小事开始，给今天一个清晰的落点。</span>
          <button class="empty-add-button" type="button" data-action="add-task">
            <svg class="icon" aria-hidden="true"><use href="#icon-plus"/></svg>
            添加一个任务
          </button>
        </div>
      `;
      return;
    }

    if (allDone) {
      els.todoFooterText.innerHTML = "今天全部完成，做得好";
    } else {
      els.todoFooterText.innerHTML = `已完成 <strong>${completed}</strong> / ${tasks.length}`;
    }

    els.taskList.innerHTML = tasks.map((task) => {
      const isDone = doneIds.has(task.id);
      const frequency = frequencyLabel(task);
      const compactRange = formatCompactRange(task.startDate, task.endDate);
      const fullRange = formatFullRange(task.startDate, task.endDate);
      const taskName = escapeHTML(task.name);
      const checkLabel = `${isDone ? "取消完成" : "完成任务"}：${task.name}`;

      return `
        <article class="task-item${isDone ? " is-done" : ""}" data-task-id="${escapeHTML(task.id)}">
          <button
            class="task-check"
            type="button"
            role="checkbox"
            aria-checked="${isDone}"
            aria-label="${escapeHTML(checkLabel)}"
            data-action="toggle-task"
            data-task-id="${escapeHTML(task.id)}"
          >
            <svg class="icon" aria-hidden="true"><use href="#icon-check"/></svg>
          </button>
          <div class="task-main">
            <p class="task-name">${taskName}</p>
            <div class="task-meta">
              <span class="task-tag${task.kind === "temporary" ? " is-temporary" : ""}">${escapeHTML(frequency)}</span>
              <span class="task-range" title="${escapeHTML(fullRange)}">${escapeHTML(compactRange)}</span>
            </div>
          </div>
          <div class="task-actions">
            <button
              class="task-action"
              type="button"
              aria-label="编辑任务：${escapeHTML(task.name)}"
              title="编辑任务"
              data-action="edit-task"
              data-task-id="${escapeHTML(task.id)}"
            >
              <svg class="icon" aria-hidden="true"><use href="#icon-edit"/></svg>
            </button>
            <button
              class="task-action is-danger"
              type="button"
              aria-label="删除任务：${escapeHTML(task.name)}"
              title="删除任务"
              data-action="delete-task"
              data-task-id="${escapeHTML(task.id)}"
            >
              <svg class="icon" aria-hidden="true"><use href="#icon-trash"/></svg>
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderGoals() {
    const goals = getMonthGoals();
    els.goalCount.textContent = goals.length ? `${goals.length} 个目标` : "暂无目标";

    if (!goals.length) {
      els.goalList.innerHTML = `
        <li class="goal-empty">
          <span class="empty-icon" aria-hidden="true">
            <svg class="icon"><use href="#icon-target"/></svg>
          </span>
          <p>这个月还没有目标</p>
          <span>不用很多，写下一件这个月真正想做成的事。</span>
        </li>
      `;
      renderGoalReminder();
      return;
    }

    els.goalList.innerHTML = goals.map((goal, index) => `
      <li class="goal-item" data-goal-id="${escapeHTML(goal.id)}">
        <span class="goal-index" aria-hidden="true">${pad(index + 1)}</span>
        <div class="goal-main">
          <p class="goal-text">${escapeHTML(goal.text)}</p>
          <div class="goal-meta-row">
            <span class="goal-date">${escapeHTML(formatJoiningDate(goal.createdAt))} · ${escapeHTML(formatMonthEnd(goal.month))}截止</span>
            <span class="goal-mini-state ${goal.achievedAt ? "is-done" : "is-pending"}">${goal.achievedAt ? "已达成" : "未达成"}</span>
          </div>
        </div>
        <div class="goal-actions">
          <button
            class="goal-action"
            type="button"
            aria-label="编辑目标：${escapeHTML(goal.text)}"
            title="编辑目标"
            data-action="edit-goal"
            data-goal-id="${escapeHTML(goal.id)}"
          >
            <svg class="icon" aria-hidden="true"><use href="#icon-edit"/></svg>
          </button>
          <button
            class="goal-action is-danger"
            type="button"
            aria-label="删除目标：${escapeHTML(goal.text)}"
            title="删除目标"
            data-action="delete-goal"
            data-goal-id="${escapeHTML(goal.id)}"
          >
            <svg class="icon" aria-hidden="true"><use href="#icon-trash"/></svg>
          </button>
        </div>
      </li>
    `).join("");
    renderGoalReminder();
  }

  function renderQuote(animate = false) {
    const quotes = getAllQuotes();
    const index = quotes.length ? Math.abs(state.quoteIndex || 0) % quotes.length : 0;
    const quote = quotes[index] || QUOTES[0];

    els.quoteText.textContent = quote.text;
    els.quoteNote.textContent = quote.note || "";
    els.quoteNote.hidden = !quote.note;
    els.quoteTag.textContent = quote.tag;
    els.quoteTag.classList.toggle("is-custom", Boolean(quote.custom));
    els.quoteIndex.textContent = `${pad(index + 1)} / ${pad(quotes.length)}`;

    if (animate) {
      els.quoteContent.classList.remove("is-switching");
      void els.quoteContent.offsetWidth;
      els.quoteContent.classList.add("is-switching");
    }
  }

  function renderMyQuotes() {
    const quotes = state.customQuotes;
    els.myQuotesSection.hidden = quotes.length === 0;
    els.myQuotesCount.textContent = `${quotes.length} 条`;

    if (!quotes.length) {
      els.myQuoteList.innerHTML = "";
      return;
    }

    els.myQuoteList.innerHTML = quotes.map((quote) => `
      <article class="my-quote-item" data-quote-id="${escapeHTML(quote.id)}">
        <div class="my-quote-copy">
          <p>${escapeHTML(quote.text)}</p>
        </div>
        <button
          class="my-quote-delete"
          type="button"
          aria-label="删除名言：${escapeHTML(quote.text)}"
          title="删除这句名言"
          data-action="delete-custom-quote"
          data-quote-id="${escapeHTML(quote.id)}"
        >
          <svg class="icon" aria-hidden="true"><use href="#icon-trash"/></svg>
        </button>
      </article>
    `).join("");
  }

  function openQuoteModal() {
    els.quoteForm.reset();
    els.quoteInputError.hidden = true;
    els.quoteInputError.textContent = "";
    els.quoteInput.removeAttribute("aria-invalid");
    els.quoteCharCount.textContent = "0 / 120";
    renderMyQuotes();
    openModal(els.quoteModal, els.addQuoteBtn);
    window.setTimeout(() => {
      if (activeModal === els.quoteModal) els.quoteInput.focus();
    }, 80);
  }

  function handleAddQuote(event) {
    event.preventDefault();
    const text = els.quoteInput.value.trim();

    els.quoteInputError.hidden = true;
    els.quoteInputError.textContent = "";
    els.quoteInput.removeAttribute("aria-invalid");

    if (!text) {
      els.quoteInputError.textContent = "先写下一句想提醒自己的话。";
      els.quoteInputError.hidden = false;
      els.quoteInput.setAttribute("aria-invalid", "true");
      els.quoteInput.focus();
      return;
    }

    state.customQuotes.push({
      id: uid("quote"),
      text: text.slice(0, 120),
      createdAt: todayISO
    });
    state.quoteIndex = QUOTES.length + state.customQuotes.length - 1;
    persist();
    closeModal();
    renderQuote(true);
    showToast("名言已添加。");
  }

  function deleteCustomQuote(quoteId) {
    const index = state.customQuotes.findIndex((quote) => quote.id === quoteId);
    if (index === -1) return;

    const currentCount = QUOTES.length + state.customQuotes.length;
    const currentIndex = Math.abs(state.quoteIndex || 0) % currentCount;
    const removedGlobalIndex = QUOTES.length + index;
    const [removed] = state.customQuotes.splice(index, 1);

    if (currentIndex === removedGlobalIndex) {
      state.quoteIndex = 0;
    } else if (currentIndex > removedGlobalIndex) {
      state.quoteIndex = currentIndex - 1;
    }

    persist();
    renderQuote();
    renderMyQuotes();
    showToast("已删除这句名言。", "撤销", () => {
      state.customQuotes.splice(Math.min(index, state.customQuotes.length), 0, removed);
      state.quoteIndex = QUOTES.length + index;
      persist();
      renderQuote(true);
      renderMyQuotes();
      showToast("名言已恢复。");
    });
  }

  function getPastReviews() {
    return Object.entries(state.reviews)
      .filter(([date, text]) => date < todayISO && typeof text === "string" && text.trim())
      .sort(([leftDate], [rightDate]) => rightDate.localeCompare(leftDate))
      .map(([date, text]) => ({ date, text }));
  }

  function renderReviewHistoryCount() {
    const count = getPastReviews().length;
    els.reviewHistoryCount.textContent = String(count);
    els.reviewHistoryCount.hidden = count === 0;
  }

  function renderReview() {
    const value = state.reviews[todayISO] || "";
    els.reviewInput.value = value;
    els.reviewCount.textContent = `${value.length} / ${REVIEW_LIMIT}`;
    setReviewStatus("idle", "自动保存在本机");
    renderReviewHistoryCount();
  }

  function renderReviewHistory() {
    const reviews = getPastReviews();
    els.reviewsModalSub.textContent = reviews.length
      ? `共 ${reviews.length} 天的复盘记录，按日期倒序排列。`
      : "还没有以前写下的复盘。";

    if (!reviews.length) {
      els.reviewHistoryList.innerHTML = `
        <div class="review-history-empty">
          <span class="empty-icon" aria-hidden="true">
            <svg class="icon"><use href="#icon-sun"/></svg>
          </span>
          <p>还没有历史复盘</p>
          <span>今天写下的内容，明天就会出现在这里。</span>
        </div>
      `;
      return;
    }

    els.reviewHistoryList.innerHTML = reviews.map(({ date, text }) => {
      const parsed = parseISODate(date);
      if (!parsed) return "";
      const year = parsed.getFullYear();
      const month = parsed.getMonth() + 1;
      const day = parsed.getDate();
      const weekday = WEEKDAY_LONG[parsed.getDay()];

      return `
        <article class="review-history-item">
          <time class="review-history-date" datetime="${escapeHTML(date)}">
            <span class="review-history-day">${pad(day)}</span>
            <span class="review-history-date-meta">${year}.${pad(month)}</span>
            <span class="review-history-weekday">${weekday}</span>
          </time>
          <p class="review-history-content">${escapeHTML(text)}</p>
        </article>
      `;
    }).join("");
  }

  function openReviewHistory() {
    if (reviewTimer || els.reviewInput.value !== (state.reviews[todayISO] || "")) {
      saveReview({ updateStatus: false });
      setReviewStatus("saved", "已保存");
    }
    renderReviewHistory();
    openModal(els.reviewsModal, els.reviewHistoryBtn);
  }

  function renderAll() {
    renderDate();
    renderTasks();
    renderGoals();
    renderQuote();
    renderReview();
  }

  /* ---------- Review ---------- */

  function setReviewStatus(type, message) {
    els.reviewStatus.classList.remove("is-saving", "is-saved");
    if (type === "saving") els.reviewStatus.classList.add("is-saving");
    if (type === "saved") els.reviewStatus.classList.add("is-saved");

    const dot = els.reviewStatus.querySelector(".save-dot");
    els.reviewStatus.textContent = "";
    if (dot) els.reviewStatus.appendChild(dot);
    els.reviewStatus.appendChild(document.createTextNode(message));
  }

  function saveReview({ updateStatus = true } = {}) {
    if (reviewTimer) {
      clearTimeout(reviewTimer);
      reviewTimer = null;
    }

    const value = els.reviewInput.value.slice(0, REVIEW_LIMIT);
    if (value.trim()) {
      state.reviews[todayISO] = value;
    } else {
      delete state.reviews[todayISO];
    }
    persist();

    if (updateStatus) {
      const now = new Date();
      setReviewStatus("saved", `已保存 · ${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
  }

  function handleReviewInput() {
    const value = els.reviewInput.value;
    els.reviewCount.textContent = `${value.length} / ${REVIEW_LIMIT}`;
    setReviewStatus("saving", "正在记录…");

    if (reviewTimer) clearTimeout(reviewTimer);
    reviewTimer = window.setTimeout(() => saveReview(), 550);
  }

  /* ---------- Tasks ---------- */

  function clearTaskErrors() {
    [els.taskName, els.startDate, els.endDate].forEach((input) => input.removeAttribute("aria-invalid"));
    [els.taskNameError, els.weekdayError, els.dateError].forEach((error) => {
      error.hidden = true;
      error.textContent = "";
    });
  }

  function setFieldError(input, errorElement, message) {
    input.setAttribute("aria-invalid", "true");
    errorElement.textContent = message;
    errorElement.hidden = false;
  }

  function setSelectedWeekday(day, selected) {
    const button = els.weekdayGrid.querySelector(`[data-weekday="${day}"]`);
    if (!button) return;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }

  function getSelectedTaskType() {
    return $('input[name="taskType"]:checked', els.taskForm)?.value === "temporary" ? "temporary" : "recurring";
  }

  function getTemporaryNameHistory() {
    const seen = new Set();
    return [...state.tasks]
      .reverse()
      .filter((task) => task.kind === "temporary" && task.id !== editingTaskId)
      .sort((left, right) => String(right.createdAt || "").localeCompare(String(left.createdAt || "")))
      .filter((task) => {
        const key = task.name.trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((task) => task.name);
  }

  function fuzzyNameScore(name, query) {
    const normalizedName = name.toLowerCase();
    const normalizedQuery = query.toLowerCase();
    if (!normalizedQuery) return -1;

    const index = normalizedName.indexOf(normalizedQuery);
    if (index === 0) return 0;
    if (index > 0) return 1 + index / 1000;

    let cursor = 0;
    for (const character of normalizedQuery) {
      cursor = normalizedName.indexOf(character, cursor);
      if (cursor === -1) return -1;
      cursor += 1;
    }
    return 2;
  }

  function getTaskNameMatches(query) {
    return getTemporaryNameHistory()
      .map((name) => ({ name, score: fuzzyNameScore(name, query) }))
      .filter((item) => item.score >= 0)
      .sort((left, right) => left.score - right.score || left.name.length - right.name.length)
      .slice(0, 6)
      .map((item) => item.name);
  }

  function hideTaskNameSuggestions() {
    els.taskNameSuggestions.hidden = true;
    els.taskNameSuggestions.innerHTML = "";
    els.taskName.setAttribute("aria-expanded", "false");
    els.taskName.removeAttribute("aria-activedescendant");
    suggestionItems = [];
    suggestionIndex = -1;
  }

  function renderTaskNameSuggestions() {
    if (getSelectedTaskType() !== "temporary") {
      hideTaskNameSuggestions();
      return;
    }

    const query = els.taskName.value.trim();
    if (!query) {
      hideTaskNameSuggestions();
      return;
    }

    const matches = getTaskNameMatches(query);
    if (!matches.length) {
      hideTaskNameSuggestions();
      return;
    }

    suggestionItems = matches;
    suggestionIndex = -1;
    els.taskNameSuggestions.innerHTML = matches.map((name, index) => `
      <div
        class="suggestion-item"
        id="taskNameSuggestion-${index}"
        role="option"
        aria-selected="false"
        data-suggestion-index="${index}"
      >
        <span class="suggestion-name">${escapeHTML(name)}</span>
        <span class="suggestion-kind">历史</span>
      </div>
    `).join("");
    els.taskNameSuggestions.hidden = false;
    els.taskName.setAttribute("aria-expanded", "true");
    els.taskName.removeAttribute("aria-activedescendant");
  }

  function setSuggestionIndex(nextIndex) {
    if (!suggestionItems.length) return;
    suggestionIndex = nextIndex;
    $$(".suggestion-item", els.taskNameSuggestions).forEach((item, index) => {
      const active = index === suggestionIndex;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    if (suggestionIndex >= 0) {
      const activeItem = $(`#taskNameSuggestion-${suggestionIndex}`);
      els.taskName.setAttribute("aria-activedescendant", `taskNameSuggestion-${suggestionIndex}`);
      activeItem?.scrollIntoView({ block: "nearest" });
    } else {
      els.taskName.removeAttribute("aria-activedescendant");
    }
  }

  function moveSuggestion(direction) {
    if (els.taskNameSuggestions.hidden) renderTaskNameSuggestions();
    if (!suggestionItems.length) return;
    if (suggestionIndex < 0) {
      setSuggestionIndex(direction > 0 ? 0 : suggestionItems.length - 1);
    } else {
      setSuggestionIndex((suggestionIndex + direction + suggestionItems.length) % suggestionItems.length);
    }
  }

  function chooseTaskNameSuggestion(index) {
    const name = suggestionItems[index];
    if (!name) return;
    els.taskName.value = name;
    els.taskNameError.hidden = true;
    els.taskName.removeAttribute("aria-invalid");
    hideTaskNameSuggestions();
    els.taskName.focus();
  }

  function syncTaskTypeUI() {
    const isTemporary = getSelectedTaskType() === "temporary";
    els.frequencyField.hidden = isTemporary;
    els.endDateWrap.hidden = isTemporary;
    els.dateDash.hidden = isTemporary;
    els.dateRange.classList.toggle("is-temporary", isTemporary);
    els.startDateLabel.textContent = isTemporary ? "执行日期" : "开始日期";
    els.dateFieldLegend.textContent = isTemporary ? "执行日期" : "时间段";
    els.taskName.placeholder = isTemporary
      ? "输入临时任务，如：做饭、给充电宝充电"
      : "例如：晨间英语精听 30 分钟";
    els.dateHint.textContent = isTemporary
      ? "临时任务只会出现在所选日期的今日待办中。"
      : "只有今天的日期落在这个时间段内，任务才会进入今日待办。";
    els.taskTypeHint.textContent = isTemporary
      ? "只做一次的事。输入名称时，会从历史临时任务中智能匹配。"
      : "按每天或每周频率重复执行，并出现在对应日期的待办中。";

    if (isTemporary) {
      if (!isValidISODate(els.startDate.value)) els.startDate.value = todayISO;
      els.endDate.value = els.startDate.value;
      els.weekdayError.hidden = true;
      els.weekdayError.textContent = "";
      renderTaskNameSuggestions();
    } else {
      hideTaskNameSuggestions();
    }
  }

  function syncFrequencyUI() {
    const frequency = $('input[name="frequency"]:checked', els.taskForm)?.value || "daily";
    const isWeekly = frequency === "weekly";
    els.weekdayPicker.hidden = !isWeekly;
    if (!isWeekly) {
      els.weekdayError.hidden = true;
      els.weekdayError.textContent = "";
    }
  }

  function resetTaskForm() {
    els.taskForm.reset();
    clearTaskErrors();

    $$(".weekday-btn", els.weekdayGrid).forEach((button) => {
      button.classList.remove("is-selected");
      button.setAttribute("aria-pressed", "false");
    });

    const todayWeekday = (parseISODate(todayISO) || new Date()).getDay();
    setSelectedWeekday(String(todayWeekday), true);

    els.startDate.value = todayISO;
    els.endDate.value = toISODate(addDays(parseISODate(todayISO) || new Date(), 30));
    hideTaskNameSuggestions();
    syncFrequencyUI();
    syncTaskTypeUI();
  }

  function openTaskModal(taskId = null, trigger = null) {
    const focusSource = trigger || document.activeElement;
    const task = taskId ? state.tasks.find((item) => item.id === taskId) : null;
    editingTaskId = task ? task.id : null;
    resetTaskForm();

    if (task) {
      els.taskModalKicker.textContent = "EDIT";
      els.taskModalTitle.textContent = "编辑任务";
      els.taskModalSub.textContent = "调整类型、名称、频率或日期，改动会立即生效。";
      els.taskSubmitLabel.textContent = "保存修改";
      els.taskName.value = task.name;

      const typeRadio = $(`input[name="taskType"][value="${task.kind === "temporary" ? "temporary" : "recurring"}"]`, els.taskForm);
      if (typeRadio) typeRadio.checked = true;

      const frequencyRadio = $(`input[name="frequency"][value="${task.frequency}"]`, els.taskForm);
      if (frequencyRadio) frequencyRadio.checked = true;

      $$(".weekday-btn", els.weekdayGrid).forEach((button) => {
        setSelectedWeekday(button.dataset.weekday, task.weekdays.includes(Number(button.dataset.weekday)));
      });

      els.startDate.value = task.startDate;
      els.endDate.value = task.endDate;
      syncFrequencyUI();
      syncTaskTypeUI();
    } else {
      els.taskModalKicker.textContent = "NEW";
      els.taskModalTitle.textContent = "新建任务";
      els.taskModalSub.textContent = "可以是每天坚持的事，也可以只是今天要做的一件小事。";
      els.taskSubmitLabel.textContent = "确认创建";
    }

    openModal(els.taskModal, focusSource);
    window.setTimeout(() => {
      if (activeModal === els.taskModal) els.taskName.focus();
    }, 80);
  }

  function handleTaskSubmit(event) {
    event.preventDefault();
    clearTaskErrors();

    const name = els.taskName.value.trim();
    const kind = getSelectedTaskType();
    const isTemporary = kind === "temporary";
    const frequency = $('input[name="frequency"]:checked', els.taskForm)?.value || "daily";
    const weekdays = $$(".weekday-btn.is-selected", els.weekdayGrid).map((button) => Number(button.dataset.weekday));
    const startDate = els.startDate.value;
    const endDate = isTemporary ? startDate : els.endDate.value;
    let isValid = true;

    if (!name) {
      setFieldError(els.taskName, els.taskNameError, "请先给任务起一个名字。");
      isValid = false;
    }

    if (!isTemporary && frequency === "weekly" && !weekdays.length) {
      els.weekdayError.textContent = "请至少选择一个执行的星期。";
      els.weekdayError.hidden = false;
      isValid = false;
    }

    if (!isValidISODate(startDate) || (!isTemporary && !isValidISODate(endDate))) {
      setFieldError(
        els.startDate,
        els.dateError,
        isTemporary ? "请选择临时任务的执行日期。" : "请选择完整的开始和结束日期。"
      );
      if (!isTemporary) els.endDate.setAttribute("aria-invalid", "true");
      isValid = false;
    } else if (!isTemporary && startDate > endDate) {
      setFieldError(els.startDate, els.dateError, "结束日期需要晚于开始日期。");
      els.endDate.setAttribute("aria-invalid", "true");
      isValid = false;
    }

    if (!isValid) {
      if (!name) {
        els.taskName.focus();
      } else if (!isTemporary && frequency === "weekly" && !weekdays.length) {
        $(".weekday-btn", els.weekdayGrid)?.focus();
      } else {
        els.startDate.focus();
      }
      return;
    }

    const taskData = {
      name: name.slice(0, 60),
      kind,
      frequency: isTemporary ? "once" : frequency,
      weekdays: isTemporary ? [] : frequency === "daily" ? [...WEEKDAYS_MON_FIRST] : weekdays,
      startDate,
      endDate
    };

    if (editingTaskId) {
      const task = state.tasks.find((item) => item.id === editingTaskId);
      if (task) {
        Object.assign(task, taskData);
        persist();
        closeModal();
        renderTasks();
        showToast("任务已更新。");
        return;
      }
    }

    state.tasks.push({
      id: uid("task"),
      ...taskData,
      createdAt: todayISO
    });

    persist();
    closeModal();
    renderTasks();
    showToast("执行任务已创建。");
  }

  function toggleTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task) return;

    const current = new Set(state.checkins[todayISO] || []);
    if (current.has(taskId)) {
      current.delete(taskId);
    } else {
      current.add(taskId);
    }

    if (current.size) {
      state.checkins[todayISO] = [...current];
    } else {
      delete state.checkins[todayISO];
    }

    persist();
    renderTasks();
  }

  function deleteTask(taskId) {
    const index = state.tasks.findIndex((task) => task.id === taskId);
    if (index === -1) return;

    const [removed] = state.tasks.splice(index, 1);
    persist();
    renderTasks();
    renderTaskLibraryIfOpen();
    showToast(`已删除「${truncate(removed.name, 16)}」`, "撤销", () => {
      state.tasks.splice(Math.min(index, state.tasks.length), 0, removed);
      persist();
      renderTasks();
      renderTaskLibraryIfOpen();
      showToast("任务已恢复。");
    });
  }

  /* ---------- Task library ---------- */

  function getHistoricalDoneIds() {
    const ids = new Set();
    Object.entries(state.checkins).forEach(([date, taskIds]) => {
      if (date < todayISO) taskIds.forEach((taskId) => ids.add(taskId));
    });
    return ids;
  }

  function getTaskLibraryStatus(task, todayDoneIds, historicalDoneIds) {
    if (isTaskActiveOn(task, todayISO)) {
      return todayDoneIds.has(task.id)
        ? { label: "今日已执行", tone: "done", title: "今天已经完成" }
        : { label: "今日未执行", tone: "pending", title: "今天还未完成" };
    }
    if (historicalDoneIds.has(task.id)) {
      return { label: "历史已执行", tone: "history", title: "此前已有完成记录" };
    }
    if (task.endDate < todayISO) {
      return { label: "逾期未执行", tone: "overdue", title: "执行日期已过，但没有完成记录" };
    }
    return { label: "今日未执行", tone: "pending", title: "今天不需要执行，等待后续安排" };
  }

  function librarySortScore(task) {
    if (isTaskActiveOn(task, todayISO)) return 0;
    if (task.endDate < todayISO) return 3;
    if (task.startDate > todayISO) return 2;
    return 1;
  }

  function renderTaskLibrary() {
    const tasks = [...state.tasks].sort((left, right) => {
      const score = librarySortScore(left) - librarySortScore(right);
      if (score !== 0) return score;
      return String(left.createdAt).localeCompare(String(right.createdAt));
    });
    const doneIds = getDoneIds();
    const historicalDoneIds = getHistoricalDoneIds();
    els.libraryTaskCount.textContent = String(tasks.length);

    if (!tasks.length) {
      els.taskLibrary.innerHTML = `
        <div class="task-library-empty">
          <span class="empty-icon" aria-hidden="true">
            <svg class="icon"><use href="#icon-list"/></svg>
          </span>
          <p>还没有创建任务</p>
          <span>回到今日待办底部，点击「添加任务」开始安排。</span>
        </div>
      `;
      return;
    }

    els.taskLibrary.innerHTML = tasks.map((task) => {
      const isTemporary = task.kind === "temporary";
      const status = getTaskLibraryStatus(task, doneIds, historicalDoneIds);
      const typeLabel = isTemporary ? "临时任务" : "持续任务";
      const frequency = isTemporary ? "" : frequencyLabel(task);
      const range = formatFullRange(task.startDate, task.endDate);
      const typeClass = isTemporary ? "is-temporary" : "is-recurring";

      return `
        <article class="library-item" data-task-id="${escapeHTML(task.id)}">
          <div class="library-main">
            <div class="library-title-row">
              <p class="library-name">${escapeHTML(task.name)}</p>
              <span class="task-status is-${status.tone}" title="${escapeHTML(status.title)}">${status.label}</span>
            </div>
            <div class="library-meta">
              <span class="library-type ${typeClass}">${typeLabel}</span>
              ${frequency ? `<span>${escapeHTML(frequency)}</span>` : ""}
              <span class="library-range">${escapeHTML(range)}</span>
            </div>
          </div>
          <div class="library-actions">
            <button
              class="library-action"
              type="button"
              aria-label="编辑任务：${escapeHTML(task.name)}"
              title="编辑任务"
              data-action="library-edit-task"
              data-task-id="${escapeHTML(task.id)}"
            >
              <svg class="icon" aria-hidden="true"><use href="#icon-edit"/></svg>
            </button>
            <button
              class="library-action is-danger"
              type="button"
              aria-label="删除任务：${escapeHTML(task.name)}"
              title="删除任务"
              data-action="library-delete-task"
              data-task-id="${escapeHTML(task.id)}"
            >
              <svg class="icon" aria-hidden="true"><use href="#icon-trash"/></svg>
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderTaskLibraryIfOpen() {
    if (activeModal === els.tasksModal) renderTaskLibrary();
  }

  function openTaskLibrary() {
    renderTaskLibrary();
    openModal(els.tasksModal, els.allTasksBtn);
  }

  function editTaskFromLibrary(taskId) {
    closeModal();
    window.setTimeout(() => openTaskModal(taskId, els.allTasksBtn), 0);
  }

  /* ---------- Goals ---------- */

  function openGoalModal(goalId = null, trigger = null) {
    const focusSource = trigger || document.activeElement;
    editingGoalId = goalId;
    els.goalForm.reset();
    els.goalInputError.hidden = true;
    els.goalInputError.textContent = "";
    els.goalInput.removeAttribute("aria-invalid");

    const goal = goalId ? state.goals.find((item) => item.id === goalId) : null;
    if (goal) {
      els.goalModalTitle.textContent = "编辑本月目标";
      els.goalSubmitLabel.textContent = "保存修改";
      els.goalInput.value = goal.text;
    } else {
      editingGoalId = null;
      els.goalModalTitle.textContent = "设定本月目标";
      els.goalSubmitLabel.textContent = "保存目标";
      els.goalInput.value = "";
    }

    els.goalCharCount.textContent = `${els.goalInput.value.length} / 120`;
    openModal(els.goalModal, focusSource);
    window.setTimeout(() => {
      if (activeModal === els.goalModal) els.goalInput.focus();
    }, 80);
  }

  function handleGoalSubmit(event) {
    event.preventDefault();
    const text = els.goalInput.value.trim();

    els.goalInputError.hidden = true;
    els.goalInputError.textContent = "";
    els.goalInput.removeAttribute("aria-invalid");

    if (!text) {
      els.goalInputError.textContent = "写下这个月真正想达成的一件事。";
      els.goalInputError.hidden = false;
      els.goalInput.setAttribute("aria-invalid", "true");
      els.goalInput.focus();
      return;
    }

    if (editingGoalId) {
      const goal = state.goals.find((item) => item.id === editingGoalId);
      if (goal) {
        goal.text = text.slice(0, 120);
        goal.updatedAt = todayISO;
        persist();
        closeModal();
        renderGoals();
        showToast("目标已更新。");
      }
    } else {
      state.goals.push({
        id: uid("goal"),
        text: text.slice(0, 120),
        month: getCurrentMonth(),
        achievedAt: null,
        createdAt: todayISO,
        updatedAt: todayISO
      });
      persist();
      closeModal();
      renderGoals();
      showToast("本月目标已设定。");
    }
  }

  function deleteGoal(goalId) {
    const index = state.goals.findIndex((goal) => goal.id === goalId);
    if (index === -1) return;

    const [removed] = state.goals.splice(index, 1);
    persist();
    renderGoals();
    showToast("已删除这条目标。", "撤销", () => {
      state.goals.splice(Math.min(index, state.goals.length), 0, removed);
      persist();
      renderGoals();
      showToast("目标已恢复。");
    });
  }

  /* ---------- Monthly goal archive ---------- */

  function getGoalArchiveGroups() {
    const groups = new Map();
    state.goals.forEach((goal) => {
      if (!groups.has(goal.month)) groups.set(goal.month, []);
      groups.get(goal.month).push(goal);
    });

    return [...groups.entries()]
      .sort(([leftMonth], [rightMonth]) => rightMonth.localeCompare(leftMonth))
      .map(([month, goals]) => {
        goals.sort((left, right) => String(left.createdAt).localeCompare(String(right.createdAt)));
        return {
          month,
          goals,
          achievedCount: goals.filter((goal) => goal.achievedAt).length
        };
      });
  }

  function formatGoalArchiveMonth(month) {
    const [year, monthNumber] = month.split("-");
    return `${year} 年 ${Number(monthNumber)} 月`;
  }

  function syncGoalArchiveFilter(groups) {
    const showFilter = groups.length > 1;
    els.goalArchiveToolbar.hidden = !showFilter;

    if (!showFilter) {
      goalArchiveFilter = "all";
      return;
    }

    if (goalArchiveFilter !== "all" && !groups.some((group) => group.month === goalArchiveFilter)) {
      goalArchiveFilter = "all";
    }

    els.goalMonthFilter.innerHTML = `
      <option value="all">全部月份</option>
      ${groups.map((group) => `<option value="${escapeHTML(group.month)}">${escapeHTML(formatGoalArchiveMonth(group.month))}</option>`).join("")}
    `;
    els.goalMonthFilter.value = goalArchiveFilter;
  }

  function renderGoalArchive() {
    const allGroups = getGoalArchiveGroups();
    if (!allGroups.length) {
      els.goalArchiveToolbar.hidden = true;
      els.goalArchiveSub.textContent = "按月份归档，查看每一个目标的达成情况。";
      els.goalArchiveList.innerHTML = `
        <div class="goal-archive-empty">
          <span class="empty-icon" aria-hidden="true">
            <svg class="icon"><use href="#icon-target"/></svg>
          </span>
          <p>还没有写下目标</p>
          <span>从本月开始，为每个月留下一个想实现的目标。</span>
        </div>
      `;
      return;
    }

    syncGoalArchiveFilter(allGroups);
    const groups = goalArchiveFilter === "all"
      ? allGroups
      : allGroups.filter((group) => group.month === goalArchiveFilter);

    if (goalArchiveFilter !== "all") expandedGoalMonths.add(goalArchiveFilter);

    els.goalArchiveSub.textContent = goalArchiveFilter === "all"
      ? `共 ${allGroups.length} 个月的目标 · 点击月份展开或收起`
      : `${formatGoalArchiveMonth(goalArchiveFilter)} · 点击月份可收起`;

    els.goalArchiveList.innerHTML = groups.map(({ month, goals, achievedCount }) => {
      const [year, monthNumber] = month.split("-");
      const isCurrent = month === getCurrentMonth();
      const expanded = expandedGoalMonths.has(month);
      const panelId = `goal-month-panel-${month}`;
      return `
        <section class="goal-month-group${isCurrent ? " is-current" : ""}${expanded ? " is-expanded" : ""}" data-month="${escapeHTML(month)}">
          <button
            class="goal-month-head"
            type="button"
            data-action="toggle-goal-month"
            data-month="${escapeHTML(month)}"
            aria-expanded="${expanded}"
            aria-controls="${escapeHTML(panelId)}"
          >
            <span class="goal-month-title">
              <span class="goal-month-year">${escapeHTML(year)}</span>
              <span class="goal-month-name">${Number(monthNumber)}月</span>
              ${isCurrent ? '<span class="goal-current-badge">本月</span>' : ""}
            </span>
            <span class="goal-month-head-side">
              <span class="goal-month-summary">已达成 ${achievedCount} / ${goals.length}</span>
              <svg class="icon goal-month-chevron" aria-hidden="true"><use href="#icon-arrow"/></svg>
            </span>
          </button>
          <div
            class="goal-month-collapse${expanded ? " is-expanded" : ""}"
            id="${escapeHTML(panelId)}"
            ${expanded ? "" : "inert"}
          >
            <div class="goal-month-collapse-inner">
              <div class="goal-month-list">
                ${goals.map((goal) => {
                  const achieved = Boolean(goal.achievedAt);
                  return `
                    <article class="goal-archive-item${achieved ? " is-achieved" : ""}" data-goal-id="${escapeHTML(goal.id)}">
                      <div class="goal-archive-body">
                        <p class="goal-archive-text">${escapeHTML(goal.text)}</p>
                        <p class="goal-archive-meta">${escapeHTML(formatJoiningDate(goal.createdAt))} · ${escapeHTML(formatMonthEnd(goal.month))}截止</p>
                      </div>
                      <div class="goal-archive-footer">
                        <span class="goal-achievement ${achieved ? "is-done" : "is-pending"}">${achieved ? "已达成" : "未达成"}</span>
                        ${achieved
                          ? `<button class="goal-undo-button" type="button" data-action="unachieve-goal" data-goal-id="${escapeHTML(goal.id)}">取消达成</button>`
                          : `<button class="goal-confirm-button" type="button" data-action="achieve-goal" data-goal-id="${escapeHTML(goal.id)}">
                              <svg class="icon" aria-hidden="true"><use href="#icon-check"/></svg>
                              确认达成
                            </button>`}
                      </div>
                    </article>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        </section>
      `;
    }).join("");
  }

  function toggleGoalMonth(month, button) {
    const group = button.closest(".goal-month-group");
    const collapse = group?.querySelector(".goal-month-collapse");
    if (!group || !collapse) return;

    const willExpand = !expandedGoalMonths.has(month);
    if (willExpand) {
      expandedGoalMonths.add(month);
    } else {
      expandedGoalMonths.delete(month);
    }

    group.classList.toggle("is-expanded", willExpand);
    collapse.classList.toggle("is-expanded", willExpand);
    button.setAttribute("aria-expanded", String(willExpand));
    if (willExpand) {
      collapse.removeAttribute("inert");
    } else {
      collapse.setAttribute("inert", "");
    }
  }

  function openGoalArchive() {
    goalArchiveFilter = "all";
    expandedGoalMonths.clear();
    renderGoalArchive();
    openModal(els.goalArchiveModal, els.goalHistoryBtn);
  }

  function setGoalAchieved(goalId, achieved) {
    const goal = state.goals.find((item) => item.id === goalId);
    if (!goal) return;
    goal.achievedAt = achieved ? todayISO : null;
    goal.updatedAt = todayISO;
    persist();
    renderGoals();
    if (activeModal === els.goalArchiveModal) renderGoalArchive();
    showToast(achieved ? "目标已标记为达成。" : "已取消达成状态。");
  }

  /* ---------- Modals ---------- */

  function openModal(modal, trigger = null) {
    lastFocusedElement = trigger instanceof HTMLElement ? trigger : document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      const autofocusTarget = modal.querySelector("[data-autofocus]");
      if (autofocusTarget) autofocusTarget.focus();
    });
  }

  function closeModal() {
    if (!activeModal) return;
    const modal = activeModal;
    modal.hidden = true;
    activeModal = null;
    document.body.classList.remove("modal-open");

    if (lastFocusedElement && document.contains(lastFocusedElement) && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function getFocusableElements(container) {
    return $$(
      'button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      container
    ).filter((element) => element.offsetParent !== null && element.getAttribute("aria-hidden") !== "true");
  }

  function trapModalFocus(event) {
    if (!activeModal || event.key !== "Tab") return;
    const focusable = getFocusableElements(activeModal);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Toast ---------- */

  function hideToast() {
    els.toast.classList.remove("is-visible");
    toastAction = null;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function showToast(message, actionLabel = "", action = null) {
    if (toastTimer) clearTimeout(toastTimer);
    els.toastMessage.textContent = message;
    toastAction = typeof action === "function" ? action : null;

    if (actionLabel && toastAction) {
      els.toastAction.hidden = false;
      els.toastAction.textContent = actionLabel;
    } else {
      els.toastAction.hidden = true;
    }

    els.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(hideToast, toastAction ? 6000 : 2800);
  }

  /* ---------- Events ---------- */

  function bindEvents() {
    els.inlineTaskBtn.addEventListener("click", () => openTaskModal(null, els.inlineTaskBtn));
    els.allTasksBtn.addEventListener("click", openTaskLibrary);
    els.inlineGoalBtn.addEventListener("click", () => openGoalModal(null, els.inlineGoalBtn));
    els.goalHistoryBtn.addEventListener("click", openGoalArchive);

    $$("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", closeModal);
    });

    [els.taskModal, els.goalModal, els.tasksModal, els.reviewsModal, els.goalArchiveModal, els.quoteModal].forEach((backdrop) => {
      backdrop.addEventListener("mousedown", (event) => {
        if (event.target === backdrop) closeModal();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (!activeModal) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      trapModalFocus(event);
    });

    els.taskForm.addEventListener("submit", handleTaskSubmit);
    els.goalForm.addEventListener("submit", handleGoalSubmit);

    $$('input[name="frequency"]', els.taskForm).forEach((radio) => {
      radio.addEventListener("change", syncFrequencyUI);
    });

    $$('input[name="taskType"]', els.taskForm).forEach((radio) => {
      radio.addEventListener("change", () => {
        const isTemporary = getSelectedTaskType() === "temporary";
        if (!isTemporary && els.endDate.value === els.startDate.value) {
          const start = parseISODate(els.startDate.value);
          if (start) els.endDate.value = toISODate(addDays(start, 30));
        }
        els.dateError.hidden = true;
        els.startDate.removeAttribute("aria-invalid");
        els.endDate.removeAttribute("aria-invalid");
        syncTaskTypeUI();
      });
    });

    els.weekdayGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".weekday-btn");
      if (!button) return;
      const isSelected = button.classList.toggle("is-selected");
      button.setAttribute("aria-pressed", String(isSelected));
      els.weekdayError.hidden = true;
      els.weekdayError.textContent = "";
    });

    [els.taskName, els.startDate, els.endDate].forEach((input) => {
      input.addEventListener("input", () => {
        input.removeAttribute("aria-invalid");
        if (input === els.taskName) {
          els.taskNameError.hidden = true;
        } else {
          els.dateError.hidden = true;
          els.startDate.removeAttribute("aria-invalid");
          els.endDate.removeAttribute("aria-invalid");
          if (input === els.startDate && getSelectedTaskType() === "temporary") {
            els.endDate.value = els.startDate.value;
          }
        }
        if (input === els.taskName) renderTaskNameSuggestions();
      });
    });

    els.taskName.addEventListener("keydown", (event) => {
      if (getSelectedTaskType() !== "temporary") return;
      const menuOpen = !els.taskNameSuggestions.hidden;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveSuggestion(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveSuggestion(-1);
      } else if (event.key === "Enter" && menuOpen && suggestionIndex >= 0) {
        event.preventDefault();
        chooseTaskNameSuggestion(suggestionIndex);
      } else if (event.key === "Escape" && menuOpen) {
        event.preventDefault();
        event.stopPropagation();
        hideTaskNameSuggestions();
      }
    });

    els.taskNameSuggestions.addEventListener("mousedown", (event) => {
      event.preventDefault();
    });

    els.taskNameSuggestions.addEventListener("click", (event) => {
      const item = event.target.closest("[data-suggestion-index]");
      if (!item) return;
      chooseTaskNameSuggestion(Number(item.dataset.suggestionIndex));
    });

    document.addEventListener("click", (event) => {
      if (els.taskNameSuggestions.hidden) return;
      if (!event.target.closest(".task-name-autocomplete")) hideTaskNameSuggestions();
    });

    els.taskList.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) return;
      const taskId = actionButton.dataset.taskId;
      const action = actionButton.dataset.action;
      if (action === "toggle-task") {
        toggleTask(taskId);
      } else if (action === "delete-task") {
        deleteTask(taskId);
      } else if (action === "edit-task") {
        openTaskModal(taskId, actionButton);
      } else if (action === "add-task") {
        openTaskModal(null, actionButton);
      }
    });

    els.taskLibrary.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) return;
      const taskId = actionButton.dataset.taskId;
      if (actionButton.dataset.action === "library-edit-task") {
        editTaskFromLibrary(taskId);
      } else if (actionButton.dataset.action === "library-delete-task") {
        deleteTask(taskId);
      }
    });

    els.goalReminder.addEventListener("click", (event) => {
      const actionButton = event.target.closest('[data-action="focus-goals"]');
      if (!actionButton) return;
      const goalsCard = $("#goalsCard");
      if (!goalsCard) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      goalsCard.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      goalsCard.classList.add("is-highlighted");
      window.setTimeout(() => goalsCard.classList.remove("is-highlighted"), 1800);
    });

    els.goalArchiveList.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) return;
      if (actionButton.dataset.action === "toggle-goal-month") {
        toggleGoalMonth(actionButton.dataset.month, actionButton);
        return;
      }
      const goalId = actionButton.dataset.goalId;
      if (actionButton.dataset.action === "achieve-goal") {
        setGoalAchieved(goalId, true);
      } else if (actionButton.dataset.action === "unachieve-goal") {
        setGoalAchieved(goalId, false);
      }
    });

    els.goalMonthFilter.addEventListener("change", () => {
      goalArchiveFilter = els.goalMonthFilter.value;
      expandedGoalMonths.clear();
      if (goalArchiveFilter !== "all") expandedGoalMonths.add(goalArchiveFilter);
      renderGoalArchive();
    });

    els.goalList.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) return;
      const goalId = actionButton.dataset.goalId;
      if (actionButton.dataset.action === "edit-goal") {
        openGoalModal(goalId, actionButton);
      } else if (actionButton.dataset.action === "delete-goal") {
        deleteGoal(goalId);
      }
    });

    els.nextQuoteBtn.addEventListener("click", () => {
      const quotes = getAllQuotes();
      state.quoteIndex = ((state.quoteIndex || 0) + 1) % quotes.length;
      persist();
      renderQuote(true);
    });

    els.addQuoteBtn.addEventListener("click", openQuoteModal);
    els.quoteForm.addEventListener("submit", handleAddQuote);

    els.quoteInput.addEventListener("input", () => {
      els.quoteCharCount.textContent = `${els.quoteInput.value.length} / 120`;
      els.quoteInputError.hidden = true;
      els.quoteInput.removeAttribute("aria-invalid");
    });

    els.myQuoteList.addEventListener("click", (event) => {
      const button = event.target.closest('[data-action="delete-custom-quote"]');
      if (!button) return;
      deleteCustomQuote(button.dataset.quoteId);
    });

    els.reviewInput.addEventListener("input", handleReviewInput);
    els.reviewInput.addEventListener("blur", () => saveReview());
    els.reviewHistoryBtn.addEventListener("click", openReviewHistory);

    els.goalInput.addEventListener("input", () => {
      els.goalCharCount.textContent = `${els.goalInput.value.length} / 120`;
      els.goalInputError.hidden = true;
      els.goalInput.removeAttribute("aria-invalid");
    });

    els.toastAction.addEventListener("click", () => {
      const action = toastAction;
      hideToast();
      if (action) action();
    });

    window.addEventListener("beforeunload", () => {
      if (reviewTimer || els.reviewInput.value !== (state.reviews[todayISO] || "")) {
        saveReview({ updateStatus: false });
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        checkDateRollover();
      }
    });

    window.setInterval(checkDateRollover, 60 * 1000);
  }

  function checkDateRollover() {
    const latestToday = getTodayISO();
    if (latestToday === todayISO) return;
    saveReview({ updateStatus: false });
    todayISO = latestToday;
    renderAll();
  }

  /* ---------- Init ---------- */

  function init() {
    const loaded = loadState();
    state = loaded.state;
    persist();
    bindEvents();
    renderAll();
  }

  init();
})();
