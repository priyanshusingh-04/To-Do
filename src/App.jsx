import { useEffect, useMemo, useState } from "react";
import {
  Activity, Bell, CalendarDays, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Circle, Clock3, Command, Ellipsis,
  Home, Layers3, ListTodo, Moon, Plus, Search, Settings, Sun,
  Target, UserRound, BriefcaseBusiness, BookOpen, X, Trash2, Pencil,
  SlidersHorizontal
} from "lucide-react";

const today = new Date();
const dateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateKey(d);
};
const initialTasks = [
  { id: 1, title: "Review project proposal", category: "Work", time: "09:30", priority: "High", dueDate: addDays(0), completed: false },
  { id: 2, title: "Finish dashboard layout", category: "Personal", time: "11:00", priority: "Medium", dueDate: addDays(0), completed: false },
  { id: 3, title: "Study SQL window functions", category: "Learning", time: "13:30", priority: "High", dueDate: addDays(0), completed: false },
  { id: 4, title: "Take a proper lunch break", category: "Personal", time: "14:00", priority: "Low", dueDate: addDays(0), completed: false },
  { id: 5, title: "Send internship applications", category: "Work", time: "16:00", priority: "Medium", dueDate: addDays(0), completed: false },
  { id: 6, title: "Plan the week ahead", category: "Personal", time: "08:00", priority: "Low", dueDate: addDays(0), completed: true },
  { id: 7, title: "Read a chapter", category: "Learning", time: "10:00", priority: "Low", dueDate: addDays(2), completed: false },
  { id: 8, title: "Prepare project notes", category: "Work", time: "15:00", priority: "Medium", dueDate: addDays(3), completed: false },
];

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [tasks, setTasks] = useState(() => readStorage("daymark-tasks", initialTasks));
  const [theme, setTheme] = useState(() => readStorage("daymark-theme", "dark"));
  const [appName, setAppName] = useState(() => readStorage("daymark-app-name", "Hustle Mode"));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeView, setActiveView] = useState("Overview");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("time");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [menuTask, setMenuTask] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dateKey(today));
  const [monthCursor, setMonthCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  useEffect(() => localStorage.setItem("daymark-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => {
    localStorage.setItem("daymark-theme", JSON.stringify(theme));
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    localStorage.setItem("daymark-app-name", JSON.stringify(appName));
    document.title = `${appName} — Make room for what matters`;
  }, [appName]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const todayTasks = tasks.filter((task) => task.dueDate === dateKey(today));
  const todayDone = todayTasks.filter((task) => task.completed).length;
  const completion = todayTasks.length ? Math.round((todayDone / todayTasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    let result = [...tasks];
    if (activeView === "Today") result = result.filter((task) => task.dueDate === dateKey(today));
    else if (activeView === "Upcoming") result = result.filter((task) => task.dueDate > dateKey(today) && !task.completed);
    else if (activeView === "Completed") result = result.filter((task) => task.completed);
    else if (activeView === "Selected date") result = result.filter((task) => task.dueDate === selectedDate);
    if (activeCategory !== "All") result = result.filter((task) => task.category === activeCategory);
    if (search.trim()) result = result.filter((task) => `${task.title} ${task.category}`.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === "priority") {
      const rank = { High: 0, Medium: 1, Low: 2 };
      result.sort((a, b) => rank[a.priority] - rank[b.priority]);
    } else if (sortBy === "date") result.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    else result.sort((a, b) => a.time.localeCompare(b.time));
    return result;
  }, [tasks, activeView, activeCategory, search, sortBy, selectedDate]);

  const openNewTask = () => { setEditingTask(null); setModalOpen(true); };
  const saveTask = (taskData) => {
    if (editingTask) {
      setTasks((prev) => prev.map((task) => task.id === editingTask.id ? { ...task, ...taskData } : task));
    } else {
      setTasks((prev) => [...prev, { ...taskData, id: Date.now(), completed: false }]);
    }
    setModalOpen(false);
    setEditingTask(null);
  };
  const toggleTask = (id) => setTasks((prev) => prev.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  const deleteTask = (id) => { setTasks((prev) => prev.filter((task) => task.id !== id)); setMenuTask(null); };
  const editTask = (task) => { setEditingTask(task); setModalOpen(true); setMenuTask(null); };

  const goToView = (view, category = "All") => {
    setActiveView(view);
    setActiveCategory(category);
  };

  const selectedDateObject = new Date(`${selectedDate}T00:00:00`);
  const selectedDateTitle = selectedDateObject.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const selectedDateWeekday = selectedDateObject.toLocaleDateString("en-US", { weekday: "long" });
  const title = activeView === "Overview"
    ? "Your overview"
    : activeView === "Selected date"
      ? selectedDateTitle
      : activeView;
  const taskSectionTitle = activeView === "Overview"
    ? "Today's tasks"
    : activeView === "Selected date"
      ? `Tasks for ${selectedDateWeekday}`
      : title;
  const subtitle = activeView === "Overview"
    ? "A clear space to focus on what matters."
    : activeView === "Today"
      ? "Make today count, one task at a time."
      : activeView === "Selected date"
        ? "Tasks planned for this date."
        : "Keep your next steps in sight.";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Check size={21} strokeWidth={3} /></span><span>{appName}</span></div>
        <button className="new-task-button" onClick={openNewTask}><Plus size={19} /> New task</button>
        <nav className="main-nav" aria-label="Main navigation">
          <NavItem icon={<Home />} label="Overview" active={activeView === "Overview"} count={tasks.length} onClick={() => goToView("Overview")} />
          <NavItem icon={<CalendarDays />} label="Today" active={activeView === "Today"} count={todayTasks.length} onClick={() => goToView("Today")} />
          <NavItem icon={<Layers3 />} label="Upcoming" active={activeView === "Upcoming"} count={tasks.filter(t => t.dueDate > dateKey(today) && !t.completed).length} onClick={() => goToView("Upcoming")} />
          <NavItem icon={<CheckCircle2 />} label="Completed" active={activeView === "Completed"} count={completedCount} onClick={() => goToView("Completed")} />
        </nav>
        <div className="sidebar-divider" />
        <div className="spaces-heading"><span>My spaces</span><button className="icon-button small" title="Add a task in a new space" onClick={openNewTask}><Plus size={18} /></button></div>
        <div className="space-list">
          <button className={`space-item ${activeCategory === "Personal" ? "space-active" : ""}`} onClick={() => goToView("Overview", "Personal")}><span className="space-dot personal" />Personal<span className="space-count">{tasks.filter(t => t.category === "Personal").length}</span></button>
          <button className={`space-item ${activeCategory === "Work" ? "space-active" : ""}`} onClick={() => goToView("Overview", "Work")}><span className="space-dot work" />Work<span className="space-count">{tasks.filter(t => t.category === "Work").length}</span></button>
          <button className={`space-item ${activeCategory === "Learning" ? "space-active" : ""}`} onClick={() => goToView("Overview", "Learning")}><span className="space-dot learning" />Learning<span className="space-count">{tasks.filter(t => t.category === "Learning").length}</span></button>
        </div>
        <div className="sidebar-bottom">
  <button
    className="bottom-link"
    onClick={() => setSettingsOpen(true)}
  >
    <Settings size={18} />
    Settings
  </button>
</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
            <h1>{activeView === "Overview" ? <>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, <span>Soren</span></> : title}</h1>
            <p className="page-subtitle">{subtitle}</p>
          </div>
          <div className="top-actions">
            <label className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><i /></button>
            <button className="icon-button theme-toggle" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}</button>
          </div>
        </header>

        <div className="dashboard-grid">
          <section className="center-column">
            <div className="stats-grid">
              <StatCard icon={<CheckCircle2 />} label="Tasks completed" value={`${String(todayDone).padStart(2, "0")} / ${String(todayTasks.length).padStart(2, "0")}`} />
              <StatCard icon={<Clock3 />} label="Focus time" value="2h 35m" />
              <StatCard icon={<Activity />} label="Completion" value={`${completion}%`} progress={completion} />
            </div>
            <div className="section-heading">
              <div><h2>{taskSectionTitle}</h2>{activeCategory !== "All" && <span className="filter-label">{activeCategory} <button onClick={() => setActiveCategory("All")}><X size={12}/></button></span>}</div>
              <label className="sort-control"><SlidersHorizontal size={15}/><span>Sort:</span><select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="time">Time</option><option value="priority">Priority</option><option value="date">Date</option></select><ChevronDown size={15}/></label>
            </div>
            <div className="task-panel">
              {visibleTasks.length === 0 ? (
                <div className="empty-state"><span className="empty-icon"><ListTodo size={25}/></span><h3>Nothing on your list</h3><p>Add a task or try another view.</p><button className="text-button" onClick={openNewTask}><Plus size={16}/> Create a task</button></div>
              ) : visibleTasks.map((task) => (
                <div className={`task-row ${task.completed ? "is-completed" : ""}`} key={task.id}>
                  <button className={`task-check ${task.completed ? "checked" : ""}`} aria-label={task.completed ? "Mark incomplete" : "Mark complete"} onClick={() => toggleTask(task.id)}>{task.completed && <Check size={15} strokeWidth={3}/>}</button>
                  <div className="task-copy"><strong>{task.title}</strong><span>{task.category}<i>•</i>{task.time} <i>•</i>{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div>
                  <span className={`priority-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                  <div className="task-menu-wrap"><button className="icon-button task-more" aria-label="Task options" onClick={() => setMenuTask(menuTask === task.id ? null : task.id)}><Ellipsis size={19}/></button>
                    {menuTask === task.id && <div className="task-menu"><button onClick={() => editTask(task)}><Pencil size={14}/> Edit task</button><button className="delete-action" onClick={() => deleteTask(task.id)}><Trash2 size={14}/> Delete task</button></div>}
                  </div>
                </div>
              ))}
              <button className="add-task-inline" onClick={openNewTask}><Plus size={19}/> Add a new task</button>
            </div>
          </section>

          <aside className="right-column">
            <CalendarCard monthCursor={monthCursor} setMonthCursor={setMonthCursor} selectedDate={selectedDate} setSelectedDate={(date) => { setSelectedDate(date); setActiveView("Selected date"); setActiveCategory("All"); }} tasks={tasks} />
            <div className="focus-card"><div className="focus-icon"><Target size={27}/></div><div><h3>Today's focus</h3><p>Make steady progress, one thing at a time.</p></div><div className="focus-glow"/></div>
            <WeeklyCard tasks={tasks}/>
          </aside>
        </div>
      </main>
      {modalOpen && <TaskModal task={editingTask} onClose={() => { setModalOpen(false); setEditingTask(null); }} onSave={saveTask}/>}
      {settingsOpen && <SettingsModal appName={appName} setAppName={setAppName} theme={theme} setTheme={setTheme} onClose={() => setSettingsOpen(false)}/>}
    </div>
  );
}

function NavItem({ icon, label, active, count, onClick }) {
  return <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>{icon}<span>{label}</span><small>{count}</small></button>;
}
function StatCard({ icon, label, value, progress }) {
  return <div className="stat-card"><span className="stat-icon">{icon}</span><div className="stat-copy"><span>{label}</span><strong>{value}</strong>{progress !== undefined && <div className="progress-track"><i style={{ width: `${progress}%` }}/></div>}</div></div>;
}
function CalendarCard({ monthCursor, setMonthCursor, selectedDate, setSelectedDate, tasks }) {
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  return <div className="widget-card calendar-card">
    <div className="widget-title-row"><span className="widget-kicker">Your calendar</span><div className="calendar-arrows"><button onClick={() => setMonthCursor(new Date(year, month - 1, 1))}><ChevronLeft size={17}/></button><button onClick={() => setMonthCursor(new Date(year, month + 1, 1))}><ChevronRight size={17}/></button></div></div>
    <h3 className="calendar-month">{monthCursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
    <div className="calendar-grid">{["Su","Mo","Tu","We","Th","Fr","Sa"].map(day => <span className="weekday" key={day}>{day}</span>)}{cells.map((day, i) => {
      if (!day) return <span className="calendar-blank" key={`blank-${i}`}/>;
      const key = dateKey(new Date(year, month, day));
      const hasTasks = tasks.some(task => task.dueDate === key);
      return <button key={key} className={`calendar-day ${selectedDate === key ? "selected" : ""} ${key === dateKey(today) ? "today" : ""}`} onClick={() => setSelectedDate(key)}>{day}{hasTasks && <i/>}</button>;
    })}</div>
  </div>;
}
function WeeklyCard({ tasks }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(); date.setDate(date.getDate() - date.getDay() + i);
    const key = dateKey(date);
    const all = tasks.filter(t => t.dueDate === key);
    const done = all.filter(t => t.completed).length;
    return { label: date.toLocaleDateString("en-US", { weekday: "short" }), value: all.length ? Math.round(done / all.length * 100) : 0 };
  });
  const average = Math.round(days.reduce((sum, day) => sum + day.value, 0) / 7);
  return <div className="widget-card weekly-card"><div className="widget-title-row"><h3>Weekly completion</h3><strong>{average}%</strong></div><div className="weekly-chart">{days.map((day, i) => <div className="chart-column" key={day.label}><div className="chart-track"><i style={{ height: `${Math.max(day.value, 8)}%` }}/></div><span>{day.label}</span></div>)}</div></div>;
}

function SettingsModal({ appName, setAppName, theme, setTheme, onClose }) {
  const [draftName, setDraftName] = useState(appName);
  const [error, setError] = useState("");

  const saveSettings = (event) => {
    event.preventDefault();
    const cleanedName = draftName.trim();
    if (!cleanedName) {
      setError("Please enter an application name.");
      return;
    }
    setAppName(cleanedName);
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="task-modal settings-modal" onSubmit={saveSettings}>
        <div className="modal-heading">
          <div><span className="widget-kicker">Make it yours</span><h2>Settings</h2></div>
          <button type="button" className="icon-button" aria-label="Close settings" onClick={onClose}><X size={19}/></button>
        </div>
        <label className="form-field">
          <span>Application name</span>
          <input autoFocus maxLength={32} value={draftName} onChange={(event) => { setDraftName(event.target.value); setError(""); }} placeholder="Enter an app name" />
        </label>
        <p className="settings-help">This name appears in the sidebar and browser tab. You can change it again whenever you like.</p>
        {error && <p className="form-error">{error}</p>}
        <div className="settings-theme-row">
          <div><strong>Appearance</strong><span>Choose your preferred theme</span></div>
          <div className="theme-choice-group">
            <button type="button" className={`theme-choice ${theme === "dark" ? "selected" : ""}`} onClick={() => setTheme("dark")}><Moon size={15}/>Dark</button>
            <button type="button" className={`theme-choice ${theme === "light" ? "selected" : ""}`} onClick={() => setTheme("light")}><Sun size={15}/>Light</button>
          </div>
        </div>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button">Save settings</button>
        </div>
      </form>
    </div>
  );
}

function TaskModal({ task, onClose, onSave }) {
  const [title, setTitle] = useState(task?.title || "");
  const [category, setCategory] = useState(task?.category || "Personal");
  const [priority, setPriority] = useState(task?.priority || "Medium");
  const [dueDate, setDueDate] = useState(task?.dueDate || dateKey(today));
  const [time, setTime] = useState(task?.time || "09:00");
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) { setError("Please enter a task title."); return; }
    onSave({ title: title.trim(), category, priority, dueDate, time });
  };
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><form className="task-modal" onSubmit={submit}>
    <div className="modal-heading"><div><span className="widget-kicker">{task ? "Make an update" : "Make it happen"}</span><h2>{task ? "Edit task" : "Create a task"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div>
    <label className="form-field"><span>Task name</span><input autoFocus value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} placeholder="What needs to get done?"/></label>
    {error && <p className="form-error">{error}</p>}
    <div className="form-two"><label className="form-field"><span>Space</span><select value={category} onChange={(e) => setCategory(e.target.value)}><option>Personal</option><option>Work</option><option>Learning</option></select></label><label className="form-field"><span>Priority</span><select value={priority} onChange={(e) => setPriority(e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></label></div>
    <div className="form-two"><label className="form-field"><span>Due date</span><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></label><label className="form-field"><span>Time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)}/></label></div>
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{task ? "Save changes" : "Add task"}</button></div>
  </form></div>;
}

export default App;
