/* ========================================
   SMART STUDENT PRODUCTIVITY PWA
   Production-Ready JavaScript
   ======================================== */

// ========================================
// STORAGE & DATA MANAGEMENT
// ========================================

/**
 * Storage class: Manages all localStorage operations with error handling
 * Provides abstraction layer for data persistence
 */
class StorageManager {
    constructor() {
        this.prefix = 'smartstudent_';
    }

    /**
     * Save data to localStorage with JSON serialization
     * @param {string} key - Storage key
     * @param {any} value - Value to store
     * @returns {boolean} Success status
     */
    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Storage error:', error);
            showToast('خطأ في حفظ البيانات', 'error');
            return false;
        }
    }

    /**
     * Retrieve data from localStorage with JSON parsing
     * @param {string} key - Storage key
     * @param {any} defaultValue - Default value if key doesn't exist
     * @returns {any} Retrieved value or default
     */
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage error:', error);
            return defaultValue;
        }
    }

    /**
     * Remove data from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} Success status
     */
    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (error) {
            console.error('Storage error:', error);
            return false;
        }
    }

    /**
     * Clear all app data from localStorage
     */
    clear() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Storage error:', error);
        }
    }
}

// ========================================
// TASK MANAGEMENT
// ========================================

/**
 * Task Manager: Handles all task operations (CRUD)
 * Manages task state, filtering, and persistence
 */
class TaskManager {
    constructor(storage) {
        this.storage = storage;
        this.tasks = this.storage.get('tasks', []);
    }

    /**
     * Add new task to the system
     * @param {string} title - Task title
     * @param {string} date - Task date (YYYY-MM-DD)
     * @returns {object} Created task object
     */
    addTask(title, date) {
        const task = {
            id: Date.now(),
            title,
            date,
            completed: false,
            createdAt: new Date().toISOString()
        };
        this.tasks.push(task);
        this.save();
        return task;
    }

    /**
     * Delete task permanently or soft-delete to trash
     * @param {number} id - Task ID
     * @param {boolean} softDelete - Whether to move to trash
     */
    deleteTask(id, softDelete = true) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return false;

        if (softDelete) {
            trash.addItem(task, 'task');
        }

        this.tasks = this.tasks.filter(t => t.id !== id);
        this.save();
        return true;
    }

    /**
     * Toggle task completion status
     * @param {number} id - Task ID
     */
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
            if (task.completed) {
                showNotification('تم إكمال المهمة', 'تم إكمال: ' + task.title);
                showToast('✅ تم إكمال المهمة بنجاح', 'success');
            }
            return true;
        }
        return false;
    }

    /**
     * Get tasks by filter criteria
     * @param {string} filter - Filter type: 'all', 'pending', 'completed'
     * @returns {array} Filtered tasks array
     */
    getFilteredTasks(filter = 'all') {
        switch (filter) {
            case 'completed':
                return this.tasks.filter(t => t.completed);
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            default:
                return this.tasks;
        }
    }

    /**
     * Get today's tasks
     * @returns {array} Tasks for today
     */
    getTodayTasks() {
        const today = new Date().toISOString().split('T')[0];
        return this.tasks.filter(t => t.date === today && !t.completed);
    }

    /**
     * Get task count
     * @returns {number} Total tasks count
     */
    getCount() {
        return this.tasks.length;
    }

    /**
     * Get completed tasks count
     * @returns {number} Completed tasks count
     */
    getCompletedCount() {
        return this.tasks.filter(t => t.completed).length;
    }

    /**
     * Save tasks to storage
     */
    save() {
        this.storage.set('tasks', this.tasks);
    }
}

// ========================================
// EVENT MANAGEMENT
// ========================================

/**
 * Event Manager: Handles academic events
 * Stores and manages events with categories
 */
class EventManager {
    constructor(storage) {
        this.storage = storage;
        this.events = this.storage.get('events', []);
    }

    /**
     * Add new event
     * @param {string} title - Event title
     * @param {string} date - Event date
     * @param {string} time - Event time
     * @param {string} category - Event category
     * @returns {object} Created event
     */
    addEvent(title, date, time, category) {
        const event = {
            id: Date.now(),
            title,
            date,
            time,
            category,
            createdAt: new Date().toISOString()
        };
        this.events.push(event);
        this.save();
        return event;
    }

    /**
     * Delete event
     * @param {number} id - Event ID
     * @param {boolean} softDelete - Whether to move to trash
     */
    deleteEvent(id, softDelete = true) {
        const event = this.events.find(e => e.id === id);
        if (!event) return false;

        if (softDelete) {
            trash.addItem(event, 'event');
        }

        this.events = this.events.filter(e => e.id !== id);
        this.save();
        return true;
    }

    /**
     * Get events by specific date
     * @param {string} date - Filter date
     * @returns {array} Events on that date
     */
    getEventsByDate(date) {
        return this.events.filter(e => e.date === date);
    }

    /**
     * Get all events
     * @returns {array} All events
     */
    getAllEvents() {
        return this.events.sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.time);
            const dateB = new Date(b.date + ' ' + b.time);
            return dateA - dateB;
        });
    }

    /**
     * Get event count
     * @returns {number} Total events count
     */
    getCount() {
        return this.events.length;
    }

    /**
     * Save events to storage
     */
    save() {
        this.storage.set('events', this.events);
    }
}

// ========================================
// SUBJECT TRACKING
// ========================================

/**
 * Subject Manager: Tracks academic subjects and progress
 * Manages lessons and completion percentage
 */
class SubjectManager {
    constructor(storage) {
        this.storage = storage;
        this.subjects = this.storage.get('subjects', []);
    }

    /**
     * Add new subject
     * @param {string} name - Subject name
     * @param {number} total - Total lessons count
     * @returns {object} Created subject
     */
    addSubject(name, total) {
        const subject = {
            id: Date.now(),
            name,
            total,
            completed: 0,
            lessons: [],
            createdAt: new Date().toISOString()
        };
        this.subjects.push(subject);
        this.save();
        return subject;
    }

    /**
     * Delete subject
     * @param {number} id - Subject ID
     * @param {boolean} softDelete - Whether to move to trash
     */
    deleteSubject(id, softDelete = true) {
        const subject = this.subjects.find(s => s.id === id);
        if (!subject) return false;

        if (softDelete) {
            trash.addItem(subject, 'subject');
        }

        this.subjects = this.subjects.filter(s => s.id !== id);
        this.save();
        return true;
    }

    /**
     * Add lesson to subject
     * @param {number} subjectId - Subject ID
     * @param {string} lessonName - Lesson name
     * @returns {boolean} Success status
     */
    addLesson(subjectId, lessonName) {
        const subject = this.subjects.find(s => s.id === subjectId);
        if (!subject) return false;

        subject.lessons.push({
            id: Date.now(),
            name: lessonName,
            completed: false
        });

        this.save();
        return true;
    }

    /**
     * Toggle lesson completion
     * @param {number} subjectId - Subject ID
     * @param {number} lessonId - Lesson ID
     */
    toggleLesson(subjectId, lessonId) {
        const subject = this.subjects.find(s => s.id === subjectId);
        if (!subject) return false;

        const lesson = subject.lessons.find(l => l.id === lessonId);
        if (!lesson) return false;

        lesson.completed = !lesson.completed;
        subject.completed = subject.lessons.filter(l => l.completed).length;
        this.save();
        return true;
    }

    /**
     * Get subject by ID
     * @param {number} id - Subject ID
     * @returns {object} Subject object
     */
    getSubject(id) {
        return this.subjects.find(s => s.id === id);
    }

    /**
     * Get all subjects
     * @returns {array} All subjects
     */
    getAllSubjects() {
        return this.subjects;
    }

    /**
     * Get completion percentage for subject
     * @param {number} id - Subject ID
     * @returns {number} Percentage (0-100)
     */
    getProgress(id) {
        const subject = this.getSubject(id);
        if (!subject || subject.total === 0) return 0;
        return Math.round((subject.completed / subject.total) * 100);
    }

    /**
     * Save subjects to storage
     */
    save() {
        this.storage.set('subjects', this.subjects);
    }
}

// ========================================
// TRASH MANAGEMENT
// ========================================

/**
 * Trash Manager: Handles soft deletes and restoration
 * Keeps track of deleted items for recovery
 */
class TrashManager {
    constructor(storage) {
        this.storage = storage;
        this.items = this.storage.get('trash', []);
    }

    /**
     * Add item to trash
     * @param {object} item - Item to trash
     * @param {string} type - Item type (task, event, subject)
     */
    addItem(item, type) {
        const trashItem = {
            id: Date.now(),
            item,
            type,
            deletedAt: new Date().toISOString()
        };
        this.items.push(trashItem);
        this.save();
    }

    /**
     * Restore item from trash
     * @param {number} id - Trash item ID
     */
    restore(id) {
        const trashItem = this.items.find(i => i.id === id);
        if (!trashItem) return false;

        const { item, type } = trashItem;

        // Restore to appropriate manager
        switch (type) {
            case 'task':
                tasks.tasks.push(item);
                tasks.save();
                break;
            case 'event':
                events.events.push(item);
                events.save();
                break;
            case 'subject':
                subjects.subjects.push(item);
                subjects.save();
                break;
        }

        // Remove from trash
        this.items = this.items.filter(i => i.id !== id);
        this.save();
        showToast('✅ تم استرجاع العنصر بنجاح', 'success');
        return true;
    }

    /**
     * Permanently delete from trash
     * @param {number} id - Trash item ID
     */
    permanentDelete(id) {
        this.items = this.items.filter(i => i.id !== id);
        this.save();
    }

    /**
     * Get all trash items
     * @returns {array} Trash items
     */
    getAll() {
        return this.items;
    }

    /**
     * Save trash to storage
     */
    save() {
        this.storage.set('trash', this.items);
    }
}

// ========================================
// TIMER/POMODORO MANAGEMENT
// ========================================

/**
 * Timer Manager: Handles Pomodoro timer functionality
 * Manages timer state, progress, and notifications
 */
class TimerManager {
    constructor() {
        this.duration = 25 * 60; // 25 minutes in seconds
        this.timeRemaining = this.duration;
        this.isRunning = false;
        this.interval = null;
    }

    /**
     * Start the timer
     * @param {function} onTick - Callback for each second
     * @param {function} onComplete - Callback when finished
     */
    start(onTick, onComplete) {
        if (this.isRunning) return;

        this.isRunning = true;
        this.interval = setInterval(() => {
            this.timeRemaining--;
            onTick(this.timeRemaining);

            if (this.timeRemaining <= 0) {
                this.stop();
                onComplete();
            }
        }, 1000);
    }

    /**
     * Pause the timer
     */
    pause() {
        this.isRunning = false;
        if (this.interval) {
            clearInterval(this.interval);
        }
    }

    /**
     * Resume the timer
     * @param {function} onTick - Callback for each second
     * @param {function} onComplete - Callback when finished
     */
    resume(onTick, onComplete) {
        this.start(onTick, onComplete);
    }

    /**
     * Reset timer to initial state
     */
    reset() {
        this.pause();
        this.timeRemaining = this.duration;
    }

    /**
     * Stop timer and cleanup
     */
    stop() {
        this.pause();
    }

    /**
     * Get formatted time string (MM:SS)
     * @returns {string} Formatted time
     */
    getFormattedTime() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    /**
     * Get progress percentage
     * @returns {number} Progress 0-100
     */
    getProgress() {
        return ((this.duration - this.timeRemaining) / this.duration) * 100;
    }

    /**
     * Check if timer is running
     * @returns {boolean} Running status
     */
    getIsRunning() {
        return this.isRunning;
    }
}

// ========================================
// UI RENDERER & DOM MANAGEMENT
// ========================================

/**
 * UI Renderer: Handles all DOM rendering and updates
 * Manages pages, lists, modals, and UI interactions
 */
class UIRenderer {
    /**
     * Render task list with current filter
     * @param {string} filter - Filter type
     */
    static renderTasks(filter = 'all') {
        const tasksList = document.getElementById('tasksList');
        const filteredTasks = tasks.getFilteredTasks(filter);

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <p class="empty-icon">📭</p>
                    <p class="empty-text">لا توجد مهام</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''} 
                       data-task-id="${task.id}" onchange="handleTaskToggle(${task.id})">
                <div class="task-content">
                    <p class="task-text">${escapeHtml(task.title)}</p>
                    <p class="task-date">${formatDate(task.date)}</p>
                </div>
                <button class="task-delete" onclick="handleTaskDelete(${task.id})" title="حذف">🗑️</button>
            </div>
        `).join('');
    }

    /**
     * Render today's tasks preview on home page
     */
    static renderTodayTasks() {
        const todayList = document.getElementById('todayTasksList');
        const todayTasks = tasks.getTodayTasks();

        if (todayTasks.length === 0) {
            todayList.innerHTML = `
                <div class="empty-state">
                    <p class="empty-icon">✨</p>
                    <p class="empty-text">لا توجد مهام لهذا اليوم</p>
                </div>
            `;
            return;
        }

        todayList.innerHTML = todayTasks.slice(0, 3).map(task => `
            <div class="task-preview-item ${task.completed ? 'completed' : ''}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       data-task-id="${task.id}" onchange="handleTaskToggle(${task.id})">
                <span class="task-preview-text">${escapeHtml(task.title)}</span>
            </div>
        `).join('');
    }

    /**
     * Render events list
     */
    static renderEvents(date = null) {
        const eventsList = document.getElementById('eventsList');
        let filteredEvents = date ? events.getEventsByDate(date) : events.getAllEvents();

        if (filteredEvents.length === 0) {
            eventsList.innerHTML = `
                <div class="empty-state">
                    <p class="empty-icon">📭</p>
                    <p class="empty-text">لا توجد أحداث</p>
                </div>
            `;
            return;
        }

        eventsList.innerHTML = filteredEvents.map(event => `
            <div class="event-item ${event.category}">
                <div class="event-header">
                    <h4 class="event-title">${escapeHtml(event.title)}</h4>
                    <span class="event-category">${getCategoryLabel(event.category)}</span>
                </div>
                <div class="event-details">
                    <span>📅 ${formatDate(event.date)}</span>
                    <span>🕐 ${event.time}</span>
                </div>
                <button class="event-delete" onclick="handleEventDelete(${event.id})" title="حذف">🗑️</button>
            </div>
        `).join('');
    }

    /**
     * Render subjects list
     */
    static renderSubjects() {
        const subjectsList = document.getElementById('subjectsList');
        const allSubjects = subjects.getAllSubjects();

        if (allSubjects.length === 0) {
            subjectsList.innerHTML = `
                <div class="empty-state">
                    <p class="empty-icon">📚</p>
                    <p class="empty-text">لا توجد مواد</p>
                </div>
            `;
            return;
        }

        subjectsList.innerHTML = allSubjects.map(subject => {
            const progress = subjects.getProgress(subject.id);
            return `
                <div class="subject-item">
                    <div class="subject-header">
                        <h4 class="subject-name">${escapeHtml(subject.name)}</h4>
                        <div class="subject-actions">
                            <button class="subject-btn" onclick="openAddLessonModal(${subject.id})" title="إضافة درس">➕</button>
                            <button class="subject-btn" onclick="handleSubjectDelete(${subject.id})" title="حذف">🗑️</button>
                        </div>
                    </div>
                    <div class="progress-container">
                        <div class="progress-label">
                            <span>التقدم</span>
                            <span>${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                    <div class="subject-lessons">
                        ${subject.lessons.map(lesson => `
                            <div class="lesson-item">
                                <input type="checkbox" class="lesson-check" ${lesson.completed ? 'checked' : ''} 
                                       onchange="handleLessonToggle(${subject.id}, ${lesson.id})">
                                <span>${escapeHtml(lesson.name)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Render trash items
     */
    static renderTrash() {
        const trashList = document.getElementById('trashList');
        const allItems = trash.getAll();

        if (allItems.length === 0) {
            trashList.innerHTML = `
                <div class="empty-state">
                    <p class="empty-icon">✨</p>
                    <p class="empty-text">السلة فارغة</p>
                </div>
            `;
            return;
        }

        trashList.innerHTML = allItems.map(trashItem => `
            <div class="trash-item">
                <div class="trash-item-header">
                    <h4 class="trash-item-title">${escapeHtml(trashItem.item.title || trashItem.item.name)}</h4>
                    <span class="trash-item-type">${getTypeLabel(trashItem.type)}</span>
                </div>
                <p class="trash-item-date">🗑️ ${formatDate(trashItem.deletedAt)}</p>
                <div class="trash-actions">
                    <button class="trash-btn trash-restore" onclick="handleRestore(${trashItem.id})">استرجاع</button>
                    <button class="trash-btn trash-delete" onclick="handlePermanentDelete(${trashItem.id})">حذف نهائي</button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Update home page statistics
     */
    static updateStats() {
        document.getElementById('tasksCount').textContent = tasks.getCount();
        document.getElementById('eventsCount').textContent = events.getCount();
        document.getElementById('completedCount').textContent = tasks.getCompletedCount();
    }

    /**
     * Update greeting and date
     */
    static updateGreeting() {
        const username = storage.get('username', 'الطالب');
        const today = new Date();
        const arabicDate = formatDateFull(today);

        document.getElementById('userNameDisplay').textContent = username;
        document.getElementById('dateDisplay').textContent = arabicDate;
    }

    /**
     * Update timer display
     */
    static updateTimer() {
        const formattedTime = timer.getFormattedTime();
        document.getElementById('timerValue').textContent = formattedTime;
        this.updateTimerProgress();
    }

    /**
     * Update timer progress circle
     */
    static updateTimerProgress() {
        const progress = timer.getProgress();
        const circumference = 565.5;
        const offset = circumference - (progress / 100) * circumference;
        const progressCircle = document.querySelector('.timer-progress');
        if (progressCircle) {
            progressCircle.style.strokeDashoffset = offset;
        }
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Show toast notification message
 * @param {string} message - Message to display
 * @param {string} type - Type: 'success', 'error', 'info'
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Request browser notification permission
 */
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

/**
 * Show system notification
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 */
function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body,
            icon: 'icons/icon-192.png',
            badge: 'icons/icon-192.png'
        });
    }
}

/**
 * Format date to Arabic format
 * @param {string} dateStr - Date string (YYYY-MM-DD)
 * @returns {string} Formatted Arabic date
 */
function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return new Intl.DateTimeFormat('ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

/**
 * Format full date with time to Arabic
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
function formatDateFull(date) {
    return new Intl.DateTimeFormat('ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(date);
}

/**
 * Escape HTML to prevent XSS attacks
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Get category label in Arabic
 * @param {string} category - Category key
 * @returns {string} Category label
 */
function getCategoryLabel(category) {
    const labels = {
        exam: 'امتحان',
        lecture: 'محاضرة',
        deadline: 'موعد نهائي'
    };
    return labels[category] || category;
}

/**
 * Get item type label in Arabic
 * @param {string} type - Type key
 * @returns {string} Type label
 */
function getTypeLabel(type) {
    const labels = {
        task: 'مهمة',
        event: 'حدث',
        subject: 'مادة'
    };
    return labels[type] || type;
}

// ========================================
// EVENT HANDLERS
// ========================================

/**
 * Handle page navigation via bottom nav
 * @param {string} pageId - Page element ID
 */
function navigateTo(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    document.getElementById(pageId).classList.add('active');

    // Update bottom nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item').classList.add('active');

    // Re-render content based on page
    if (pageId === 'tasksPage') {
        UIRenderer.renderTasks('all');
    } else if (pageId === 'eventsPage') {
        UIRenderer.renderEvents();
    } else if (pageId === 'subjectsPage') {
        UIRenderer.renderSubjects();
    } else if (pageId === 'trashPage') {
        UIRenderer.renderTrash();
    } else if (pageId === 'homePage') {
        UIRenderer.renderTodayTasks();
        UIRenderer.updateStats();
    }
}

/**
 * Handle task completion toggle
 * @param {number} taskId - Task ID
 */
function handleTaskToggle(taskId) {
    tasks.toggleTask(taskId);
    UIRenderer.renderTasks(document.querySelector('.filter-tab.active').dataset.filter);
    UIRenderer.renderTodayTasks();
    UIRenderer.updateStats();
}

/**
 * Handle task deletion
 * @param {number} taskId - Task ID
 */
function handleTaskDelete(taskId) {
    const task = tasks.tasks.find(t => t.id === taskId);
    showConfirmDialog(
        'حذف المهمة',
        `هل تريد حذف المهمة: "${task.title}"؟`,
        () => {
            tasks.deleteTask(taskId);
            UIRenderer.renderTasks(document.querySelector('.filter-tab.active').dataset.filter);
            UIRenderer.renderTodayTasks();
            UIRenderer.updateStats();
            showToast('✅ تم حذف المهمة', 'success');
        }
    );
}

/**
 * Handle event deletion
 * @param {number} eventId - Event ID
 */
function handleEventDelete(eventId) {
    const event = events.events.find(e => e.id === eventId);
    showConfirmDialog(
        'حذف الحدث',
        `هل تريد حذف الحدث: "${event.title}"؟`,
        () => {
            events.deleteEvent(eventId);
            UIRenderer.renderEvents();
            UIRenderer.updateStats();
            showToast('✅ تم حذف الحدث', 'success');
        }
    );
}

/**
 * Handle subject deletion
 * @param {number} subjectId - Subject ID
 */
function handleSubjectDelete(subjectId) {
    const subject = subjects.getSubject(subjectId);
    showConfirmDialog(
        'حذف المادة',
        `هل تريد حذف المادة: "${subject.name}"؟`,
        () => {
            subjects.deleteSubject(subjectId);
            UIRenderer.renderSubjects();
            showToast('✅ تم حذف المادة', 'success');
        }
    );
}

/**
 * Handle lesson completion toggle
 * @param {number} subjectId - Subject ID
 * @param {number} lessonId - Lesson ID
 */
function handleLessonToggle(subjectId, lessonId) {
    subjects.toggleLesson(subjectId, lessonId);
    UIRenderer.renderSubjects();
}

/**
 * Handle trash item restoration
 * @param {number} trashId - Trash item ID
 */
function handleRestore(trashId) {
    trash.restore(trashId);
    UIRenderer.renderTrash();
    UIRenderer.updateStats();
}

/**
 * Handle permanent deletion from trash
 * @param {number} trashId - Trash item ID
 */
function handlePermanentDelete(trashId) {
    showConfirmDialog(
        'حذف نهائي',
        'سيتم حذف العنصر بشكل دائم ولن يتمكن من استرجاعه',
        () => {
            trash.permanentDelete(trashId);
            UIRenderer.renderTrash();
            showToast('✅ تم الحذف النهائي', 'success');
        }
    );
}

// ========================================
// MODAL & FORM HANDLERS
// ========================================

/**
 * Show modal dialog
 * @param {string} modalId - Modal element ID
 */
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

/**
 * Hide modal dialog
 * @param {string} modalId - Modal element ID
 */
function hideModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

/**
 * Show confirmation dialog
 * @param {string} title - Dialog title
 * @param {string} message - Dialog message
 * @param {function} onConfirm - Callback on confirm
 */
function showConfirmDialog(title, message, onConfirm) {
    const dialog = document.getElementById('confirmDialog');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;

    const confirmBtn = document.getElementById('confirmOk');
    const cancelBtn = document.getElementById('confirmCancel');

    // Remove old listeners
    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

    // Add new listeners
    newConfirmBtn.addEventListener('click', () => {
        onConfirm();
        hideModal('confirmDialog');
    });

    newCancelBtn.addEventListener('click', () => {
        hideModal('confirmDialog');
    });

    showModal('confirmDialog');
}

/**
 * Handle add task form submission
 */
function handleAddTask(e) {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value.trim();
    const date = document.getElementById('taskDate').value;

    if (!title || !date) {
        showToast('الرجاء ملء جميع الحقول', 'error');
        return;
    }

    tasks.addTask(title, date);
    document.getElementById('addTaskForm').reset();
    hideModal('addTaskModal');
    showToast('✅ تم إضافة المهمة بنجاح', 'success');
    UIRenderer.renderTasks('all');
    UIRenderer.renderTodayTasks();
    UIRenderer.updateStats();
}

/**
 * Handle add event form submission
 */
function handleAddEvent(e) {
    e.preventDefault();
    const title = document.getElementById('eventTitle').value.trim();
    const date = document.getElementById('eventDate').value;
    const time = document.getElementById('eventTime').value;
    const category = document.getElementById('eventCategory').value;

    if (!title || !date || !time || !category) {
        showToast('الرجاء ملء جميع الحقول', 'error');
        return;
    }

    events.addEvent(title, date, time, category);
    document.getElementById('addEventForm').reset();
    hideModal('addEventModal');
    showToast('✅ تم إضافة الحدث بنجاح', 'success');
    UIRenderer.renderEvents();
    UIRenderer.updateStats();
}

/**
 * Handle add subject form submission
 */
function handleAddSubject(e) {
    e.preventDefault();
    const name = document.getElementById('subjectName').value.trim();
    const total = parseInt(document.getElementById('subjectTotal').value);

    if (!name || !total || total < 1) {
        showToast('الرجاء ملء جميع الحقول بشكل صحيح', 'error');
        return;
    }

    subjects.addSubject(name, total);
    document.getElementById('addSubjectForm').reset();
    hideModal('addSubjectModal');
    showToast('✅ تم إضافة المادة بنجاح', 'success');
    UIRenderer.renderSubjects();
}

/**
 * Open add lesson modal
 * @param {number} subjectId - Subject ID
 */
function openAddLessonModal(subjectId) {
    const lessonName = prompt('أدخل اسم الدرس:');
    if (lessonName && lessonName.trim()) {
        subjects.addLesson(subjectId, lessonName.trim());
        UIRenderer.renderSubjects();
        showToast('✅ تم إضافة الدرس بنجاح', 'success');
    }
}

/**
 * Handle setup form submission (first launch)
 */
function handleSetup(e) {
    e.preventDefault();
    const username = document.getElementById('setupUsername').value.trim();

    if (!username) {
        showToast('الرجاء إدخال اسمك', 'error');
        return;
    }

    storage.set('username', username);
    hideModal('setupModal');
    UIRenderer.updateGreeting();
    showToast('👋 مرحبا بك ' + username, 'success');
}

// ========================================
// TIMER HANDLERS
// ========================================

/**
 * Handle timer start
 */
function handleStartTimer() {
    const startBtn = document.getElementById('startTimer');
    const pauseBtn = document.getElementById('pauseTimer');

    startBtn.disabled = true;
    pauseBtn.disabled = false;

    timer.start(
        (remaining) => {
            UIRenderer.updateTimer();
        },
        () => {
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            showNotification('اكتمل وقت التركيز! ✅', 'لقد أكملت جلسة 25 دقيقة بنجاح');
            showToast('✅ اكتمل وقت التركيز! خذ فترة راحة', 'success');
            playTimerSound();
        }
    );
}

/**
 * Handle timer pause
 */
function handlePauseTimer() {
    const startBtn = document.getElementById('startTimer');
    const pauseBtn = document.getElementById('pauseTimer');

    timer.pause();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

/**
 * Handle timer reset
 */
function handleResetTimer() {
    const startBtn = document.getElementById('startTimer');
    const pauseBtn = document.getElementById('pauseTimer');

    timer.reset();
    UIRenderer.updateTimer();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

/**
 * Play timer completion sound
 */
function playTimerSound() {
    // Using Web Audio API for beep sound (no external files needed)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// ========================================
// FAB & NAVIGATION HANDLERS
// ========================================

/**
 * Toggle FAB menu open/close
 */
function toggleFABMenu() {
    const fabMenu = document.getElementById('fabMenu');
    fabMenu.classList.toggle('open');
    const fabMain = document.querySelector('.fab-main');
    fabMain.classList.toggle('open');
}

/**
 * Handle FAB action button clicks
 * @param {string} action - Action type
 */
function handleFABAction(action) {
    toggleFABMenu();

    switch (action) {
        case 'addTask':
            showModal('addTaskModal');
            break;
        case 'addEvent':
            showModal('addEventModal');
            break;
        case 'addSubject':
            showModal('addSubjectModal');
            break;
    }
}

// ========================================
// INITIALIZATION
// ========================================

// Global instances
const storage = new StorageManager();
const tasks = new TaskManager(storage);
const events = new EventManager(storage);
const subjects = new SubjectManager(storage);
const trash = new TrashManager(storage);
const timer = new TimerManager();

/**
 * Initialize the application
 * Called on page load
 */
function initializeApp() {
    // Check for first time user
    const isFirstTime = !storage.get('username');
    if (isFirstTime) {
        showModal('setupModal');
    }

    // Setup theme
    const savedTheme = storage.get('theme', 'dark');
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Update greeting and stats
    UIRenderer.updateGreeting();
    UIRenderer.updateStats();
    UIRenderer.renderTodayTasks();

    // Setup event listeners
    setupEventListeners();

    // Request notification permission
    requestNotificationPermission();

    console.log('✅ App initialized successfully');
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Bottom navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const pageId = item.dataset.page;
            navigateTo(pageId);
        });
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        storage.set('theme', newTheme);
        document.querySelector('.theme-icon').textContent = newTheme === 'dark' ? '🌙' : '☀️';
    });

    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            UIRenderer.renderTasks(tab.dataset.filter);
        });
    });

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            hideModal(btn.dataset.modal);
        });
    });

    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });

    // Forms
    document.getElementById('setupForm').addEventListener('submit', handleSetup);
    document.getElementById('addTaskForm').addEventListener('submit', handleAddTask);
    document.getElementById('addEventForm').addEventListener('submit', handleAddEvent);
    document.getElementById('addSubjectForm').addEventListener('submit', handleAddSubject);

    // Date filter for events
    document.getElementById('eventDateFilter').addEventListener('change', (e) => {
        UIRenderer.renderEvents(e.target.value || null);
    });

    // FAB menu
    document.getElementById('fabMain').addEventListener('click', toggleFABMenu);
    document.querySelectorAll('.fab-option').forEach(option => {
        option.addEventListener('click', (e) => {
            handleFABAction(option.dataset.action);
        });
    });

    // Timer controls
    document.getElementById('startTimer').addEventListener('click', handleStartTimer);
    document.getElementById('pauseTimer').addEventListener('click', handlePauseTimer);
    document.getElementById('resetTimer').addEventListener('click', handleResetTimer);

    // Action buttons on home page
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const action = btn.dataset.action;
            navigateTo(action + 'Page');
        });
    });

    // Close FAB when clicking outside
    document.addEventListener('click', (e) => {
        const fabMenu = document.getElementById('fabMenu');
        if (!fabMenu.contains(e.target) && fabMenu.classList.contains('open')) {
            toggleFABMenu();
        }
    });
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
