import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // Task states
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem('omnisync-tasks')
      return savedTasks ? JSON.parse(savedTasks) : []
    } catch {
      return []
    }
  })

  const [taskInput, setTaskInput] = useState('')
  const [taskPriority, setTaskPriority] = useState('Medium')
  const [taskDueDate, setTaskDueDate] = useState('')
  const [filter, setFilter] = useState('all')
  const [taskSearch, setTaskSearch] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [currentMonth, setCurrentMonth] = useState(new Date())

  // AI Assistant states
  const [assistantMessage, setAssistantMessage] = useState('')
  const [assistantLoading, setAssistantLoading] = useState(false)
  const [assistantInput, setAssistantInput] = useState('')

  // Save tasks in local storage
  useEffect(() => {
    localStorage.setItem('omnisync-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Connect to backend
  async function sendMessage(e) {
    e.preventDefault()

    if (!assistantInput.trim()) return

    setAssistantLoading(true)
    setAssistantMessage('')

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: assistantInput
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Request failed')
      }

      if (data.action && data.action.type === 'add_task') {
        const newTask = {
          id: Date.now(),
          title: data.action.title,
          completed: false,
          priority: 'Medium',
          dueDate: data.action.dueDate || null
        }

        setTasks(previousTasks => [...previousTasks, newTask])
      }

      setAssistantMessage(data.reply)
      setAssistantInput('')

    } catch (error) {
      setAssistantMessage(
        'Unable to connect to OmniSync backend. Please try again.'
      )
    } finally {
      setAssistantLoading(false)
    }
  }

  // Add a new task
  function addTask(e) {
    e.preventDefault()

    if (!taskInput.trim()) return

    const newTask = {
      id: Date.now(),
      title: taskInput.trim(),
      completed: false,
      priority: taskPriority,
      dueDate: taskDueDate || null
    }

    setTasks(previousTasks => [...previousTasks, newTask])

    setTaskInput('')
    setTaskDueDate('')
    setTaskPriority('Medium')
  }

  // Complete or uncomplete a task
  function toggleTask(id) {
    setTasks(previousTasks =>
      previousTasks.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  // Delete a task
  function deleteTask(id) {
    setTasks(previousTasks =>
      previousTasks.filter(task => task.id !== id)
    )
  }

  // Clear completed tasks
  function clearCompletedTasks() {
    setTasks(previousTasks =>
      previousTasks.filter(task => !task.completed)
    )
  }

  // Filter and search tasks
  const filteredTasks = tasks.filter(task => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && !task.completed) ||
      (filter === 'completed' && task.completed)

    const matchesSearch = (task.title || '')
      .toLowerCase()
      .includes(taskSearch.toLowerCase())

    return matchesFilter && matchesSearch
  })

  // Calendar calculations
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ]

  // Local date (avoids UTC date mismatch)
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>OmniSync</h2>

        <nav>
          {['Dashboard', 'My Tasks', 'Calendar', 'AI Assistant', 'Settings'].map(page => (
            <button
              key={page}
              className={activePage === page ? 'nav-active' : ''}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Dashboard */}
        {activePage === 'Dashboard' && (
          <>
            <header>
              <h1>Welcome to OmniSync 👋</h1>
              <p>Your personal AI-powered workspace</p>
            </header>

            <section className="overview">
              <h2>Your Workspace</h2>
              <p>Manage your tasks and organize your day.</p>

              <div className="cards">
                <div className="card">
                  <h3>Total Tasks</h3>
                  <p>{tasks.length}</p>
                </div>

                <div className="card">
                  <h3>Completed</h3>
                  <p>{tasks.filter(task => task.completed).length}</p>
                </div>

                <div className="card">
                  <h3>Pending</h3>
                  <p>{tasks.filter(task => !task.completed).length}</p>
                </div>
              </div>
            </section>
          </>
        )}

        {/* My Tasks */}
        {activePage === 'My Tasks' && (
          <section className="task-section">
            <h2>My Tasks</h2>

            <form onSubmit={addTask} className="task-form">
              <input
                type="text"
                placeholder="Enter a new task..."
                value={taskInput}
                onChange={e => setTaskInput(e.target.value)}
              />

              <select
                value={taskPriority}
                onChange={e => setTaskPriority(e.target.value)}
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <input
                type="date"
                value={taskDueDate}
                onChange={e => setTaskDueDate(e.target.value)}
                aria-label="Task due date"
              />

              <button type="submit">Add Task</button>
            </form>

            {/* Task Filters */}
            <div className="task-filters">
              <button
                type="button"
                className={filter === 'all' ? 'active' : ''}
                onClick={() => setFilter('all')}
              >
                All
              </button>

              <button
                type="button"
                className={filter === 'pending' ? 'active' : ''}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>

              <button
                type="button"
                className={filter === 'completed' ? 'active' : ''}
                onClick={() => setFilter('completed')}
              >
                Completed
              </button>
            </div>

            {/* Search Tasks */}
            <input
              type="text"
              placeholder="🔍 Search your tasks..."
              value={taskSearch}
              onChange={e => setTaskSearch(e.target.value)}
              className="task-search"
            />

            {/* Task List */}
            <div className="task-list">
              {filteredTasks.length === 0 ? (
                <p className="empty-message">
                  No matching tasks found.
                </p>
              ) : (
                filteredTasks.map(task => (
                  <div className="task-item" key={task.id}>
                    <div className="task-details">
                      <span
                        className={task.completed ? 'completed' : ''}
                        onClick={() => toggleTask(task.id)}
                      >
                        {task.title}
                      </span>

                      <small className={`priority-${(task.priority || 'Medium').toLowerCase()}`}>
                        Priority: {task.priority || 'Medium'}
                      </small>

                      {task.dueDate && (
                        <small>
                          Due: {task.dueDate}{' '}
                          {task.dueDate < today
                            ? '🔴 Overdue'
                            : task.dueDate === today
                              ? '🟡 Due today'
                              : '🟢 Upcoming'}
                        </small>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Calendar */}
        {activePage === 'Calendar' && (
          <section className="calendar-section">
            <h2>My Calendar 📅</h2>

            <div className="calendar-header">
              <button
                onClick={() => setCurrentMonth(
                  new Date(year, month - 1, 1)
                )}
              >
                Previous
              </button>

              <h3>
                {currentMonth.toLocaleString('default', {
                  month: 'long',
                  year: 'numeric'
                })}
              </h3>

              <button
                onClick={() => setCurrentMonth(
                  new Date(year, month + 1, 1)
                )}
              >
                Next
              </button>
            </div>

            <div className="calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div className="calendar-day-name" key={day}>
                  {day}
                </div>
              ))}

              {calendarDays.map((day, index) => {
                const dateString = day
                  ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  : ''

                const dayTasks = tasks.filter(
                  task => task.dueDate === dateString
                )

                return (
                  <div
                    className={`calendar-day ${dateString === today ? 'today' : ''}`}
                    key={index}
                  >
                    {day && (
                      <>
                        <strong>{day}</strong>

                        {dayTasks.map(task => (
                          <div className="calendar-task" key={task.id}>
                            {task.title}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* AI Assistant */}
        {activePage === 'AI Assistant' && (
          <section className="ai-section">
            <h2>AI Assistant ✨</h2>
            <p>Your intelligent workspace assistant</p>

            <div className="ai-chat-box">
              <div className="ai-welcome">
                <h3>Hi! I'm your OmniSync Assistant.</h3>
                <p>
                  I'm here to help you organise your work
                  and manage your productivity.
                </p>
              </div>

              {/* Task Statistics */}
              <div className="ai-stats">
                <div className="card">
                  <h3>Total Tasks</h3>
                  <p>{tasks.length}</p>
                </div>

                <div className="card">
                  <h3>Pending</h3>
                  <p>{tasks.filter(task => !task.completed).length}</p>
                </div>

                <div className="card">
                  <h3>Completed</h3>
                  <p>{tasks.filter(task => task.completed).length}</p>
                </div>
              </div>

              {/* Quick Suggestions */}
              <div className="ai-suggestions">
                <p>Try these commands:</p>

                <button
                  type="button"
                  onClick={() => setAssistantInput('Add a task to study DSA tomorrow')}
                >
                  📚 Add a DSA task
                </button>

                <button
                  type="button"
                  onClick={() => setAssistantInput('Create a task to revise DBMS today')}
                >
                  📝 Revise DBMS today
                </button>

                <button
                  type="button"
                  onClick={() => setAssistantInput('Add a task to complete my assignment tomorrow')}
                >
                  📅 Complete assignment
                </button>
              </div>

              {assistantMessage && (
                <div className="ai-response">
                  <strong>OmniSync:</strong>
                  <p>{assistantMessage}</p>
                </div>
              )}

              <form
                className="ai-input-area"
                onSubmit={sendMessage}
              >
                <input
                  type="text"
                  placeholder="Ask me anything..."
                  value={assistantInput}
                  onChange={e => setAssistantInput(e.target.value)}
                  disabled={assistantLoading}
                />

                <button
                  type="submit"
                  disabled={assistantLoading}
                >
                  {assistantLoading ? 'Sending...' : 'Send'}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* Settings */}
        {activePage === 'Settings' && (
          <section className="settings-section">
            <h2>Settings ⚙️</h2>
            <p>Manage your OmniSync workspace.</p>

            <div className="cards">
              <div className="card">
                <h3>Total Tasks</h3>
                <p>{tasks.length}</p>
              </div>

              <div className="card">
                <h3>Completed Tasks</h3>
                <p>{tasks.filter(task => task.completed).length}</p>
              </div>
            </div>

            <div className="card">
              <h3>Task Management</h3>
              <p>Remove all completed tasks from your workspace.</p>

              <button
                type="button"
                onClick={clearCompletedTasks}
              >
                Clear Completed Tasks
              </button>
            </div>

            <div className="card">
              <h3>About OmniSync</h3>
              <p>
                AI-Powered Personal Workspace & Task Automation Agent
              </p>
              <p>Version 1.0</p>
            </div>
          </section>
        )}

      </main>
    </div>
  )
}

export default App