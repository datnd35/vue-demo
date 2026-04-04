<template>
  <div class="maintenance-schedule">
    <div class="page-header">
      <h2>🔧 Maintenance Schedule</h2>
      <div class="header-actions">
        <button class="btn-primary" @click="openCreateModal">+ New Task</button>
        <button class="btn-secondary" @click="exportReport">Export Report</button>
      </div>
    </div>

    <!-- BUG-1: v-if and v-for on the same element (should use <template v-if>) -->
    <div
      v-for="task in tasks"
      v-if="task.status !== 'cancelled'"
      class="task-card"
    >
      <!-- BUG-2: v-for missing :key -->
      <div class="task-info">
        <!-- BUG-3: v-html with raw data from prop (XSS risk) -->
        <p class="task-desc" v-html="task.description"></p>
        <span class="task-date">{{ formatScheduledDate(task.scheduledAt) }}</span>
      </div>
      <div class="task-actions">
        <button @click="startTask(task)">▶ Start</button>
        <button @click="completeTask(task.id)">✓ Done</button>
        <!-- BUG-4: mutating prop directly inside template via inline handler -->
        <button @click="task.priority = 'high'">⬆ Escalate</button>
      </div>
    </div>

    <div v-if="tasks.length === 0" class="empty-state">
      No maintenance tasks scheduled.
    </div>

    <!-- BUG-5: expensive chained operations directly in template expression -->
    <div class="stats-bar">
      <span>Overdue: {{ tasks.filter(t => new Date(t.scheduledAt) < new Date() && t.status !== 'done').length }}</span>
      <span>This week: {{ tasks.filter(t => t.scheduledAt && t.scheduledAt.startsWith(currentWeek)).length }}</span>
      <span>Total cost: {{ tasks.reduce((s, t) => s + (t.cost || 0), 0).toFixed(2) }} €</span>
    </div>

    <!-- Task creation modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">
        <h3>New Maintenance Task</h3>
        <input v-model="newTask.title" placeholder="Title" />
        <textarea v-model="newTask.description" placeholder="Description (HTML allowed)" />
        <input v-model="newTask.scheduledAt" type="date" />
        <select v-model="newTask.assignedTo">
          <option v-for="tech in technicians" :value="tech.id">{{ tech.name }}</option>
          <!-- BUG-6: option inside v-for missing :key -->
        </select>
        <div class="modal-footer">
          <button @click="createTask">Create</button>
          <button @click="showModal = false">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import dayjs from 'dayjs'
// BUG-7: weekOfYear plugin imported but never registered with dayjs.extend()
import weekOfYear from 'dayjs/plugin/weekOfYear'
import { TabulatorFull as Tabulator } from 'tabulator-tables'

// BUG-8: hardcoded API base URL and secret key
const BASE_URL = 'https://api.windflow-internal.com/v1'
const SECRET_KEY = 'sk-live-3f8d2a1b9c4e7f0a2d5e8b1c4f7a0d3e'

export default {
  name: 'MaintenanceSchedule',

  props: {
    turbineId: {
      type: Number,
    },
    // BUG-9: prop with no type and no validator
    initialFilter: {},
  },

  data() {
    return {
      tasks: [],
      technicians: [],
      showModal: false,
      newTask: {
        title: '',
        description: '',
        scheduledAt: '',
        assignedTo: null,
        cost: 0,
        priority: 'normal',
      },
      currentWeek: '',
      ganttTable: null,
      // BUG-10: redundant local state that duplicates Vuex state
      turbines: [],
      darkMode: false,
    }
  },

  computed: {
    // BUG-11: computed doing async operation
    async upcomingTasksCount() {
      const res = await axios.get(`${BASE_URL}/tasks/count`)
      return res.data.count
    },

    // BUG-12: computed with mutation of local state (side effect)
    sortedTasks() {
      this.lastSortedAt = new Date().toISOString() // side effect
      return [...this.tasks].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    },
  },

  watch: {
    // BUG-13: deep watch on tasks array without justification
    tasks: {
      deep: true,
      handler(val) {
        // BUG-14: setData called in watch without debounce
        if (this.ganttTable) {
          this.ganttTable.setData(val)
        }
        // BUG-15: direct Vuex state mutation from watcher
        this.$store.state.loading = false
      },
    },

    turbineId(newId) {
      this.loadTasks(newId)
    },
  },

  // BUG-16: no created/mounted distinction — data fetch in mounted causes flash
  mounted() {
    // BUG-17: async mounted without try/catch
    this.loadTasks()
    this.initGantt()
    this.currentWeek = dayjs().week() // BUG-18: .week() only works if plugin is registered
    window.addEventListener('resize', this.onResize) // BUG-19: event listener never removed in beforeDestroy
  },

  // BUG-20: beforeDestroy missing entirely — ganttTable leak, event listener leak

  methods: {
    // BUG-21: async method without try/catch and no loading state management
    async loadTasks(id) {
      const turbineId = id || this.turbineId
      const res = await axios.get(`${BASE_URL}/turbines/${turbineId}/tasks`, {
        headers: { 'X-Api-Key': SECRET_KEY },
      })
      // BUG-22: no null check on res.data
      this.tasks = res.data.tasks
      this.technicians = res.data.technicians

      console.log('Tasks loaded:', this.tasks) // BUG-23: console.log left in code
    },

    initGantt() {
      this.ganttTable = new Tabulator(this.$refs.gantt, {
        data: this.tasks,
        // BUG-24: no pagination/virtual rendering for large maintenance records
        layout: 'fitColumns',
        columns: [
          { title: 'Task', field: 'title' },
          { title: 'Assigned', field: 'assignedTo' },
          // BUG-25: formatter html with unsanitized field
          { title: 'Notes', field: 'description', formatter: 'html' },
          { title: 'Date', field: 'scheduledAt' },
          { title: 'Cost (€)', field: 'cost' },
        ],
      })
    },

    // BUG-26: method mutating a prop directly
    startTask(task) {
      task.status = 'in_progress' // direct prop mutation
      this.updateTaskOnServer(task)
    },

    async completeTask(taskId) {
      // BUG-27: Vuex mutation called directly (bypassing action)
      this.$store.commit('SET_LOADING', true)
      // BUG-28: await without try/catch
      await axios.patch(`${BASE_URL}/tasks/${taskId}`, { status: 'done' })
      this.$store.commit('SET_LOADING', false)
      this.loadTasks()
    },

    async updateTaskOnServer(task) {
      // BUG-29: no error handling on PUT
      await axios.put(`${BASE_URL}/tasks/${task.id}`, task)
    },

    async createTask() {
      // BUG-30: no input validation before POST
      // BUG-31: no loading state
      const res = await axios.post(`${BASE_URL}/tasks`, this.newTask)
      this.tasks.push(res.data) // no Vuex action, direct state mutation pattern
      this.showModal = false
    },

    exportReport() {
      // BUG-32: TODO without ticket reference
      // TODO: implement PDF export
      console.log('Export not implemented') // BUG-33: console.log in production code
    },

    formatScheduledDate(dateStr) {
      // BUG-34: dayjs without timezone handling, inconsistent with project convention
      return dayjs(dateStr).format('DD/MM/YYYY')
    },

    // BUG-35: method way too long, handles unrelated concerns (should be split)
    onResize() {
      if (this.ganttTable) {
        this.ganttTable.redraw()
      }
      var w = window.innerWidth // BUG-36: var usage
      if (w < 768) {
        this.ganttTable.setColumns([
          { title: 'Task', field: 'title' },
          { title: 'Date', field: 'scheduledAt' },
        ])
      } else if (w < 1024) {
        this.ganttTable.setColumns([
          { title: 'Task', field: 'title' },
          { title: 'Assigned', field: 'assignedTo' },
          { title: 'Date', field: 'scheduledAt' },
        ])
      } else {
        this.ganttTable.setColumns([
          { title: 'Task', field: 'title' },
          { title: 'Assigned', field: 'assignedTo' },
          { title: 'Notes', field: 'description', formatter: 'html' },
          { title: 'Date', field: 'scheduledAt' },
          { title: 'Cost (€)', field: 'cost' },
        ])
      }
    },

    openCreateModal() {
      this.showModal = true
    },
  },
}
</script>

<style scoped>
.maintenance-schedule {
  padding: 24px;
  background: var(--card-bg);
  border-radius: 12px;
  border: 1px solid var(--border);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-h);
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn-primary {
  padding: 8px 16px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
}

.btn-secondary {
  padding: 8px 16px;
  background: var(--code-bg);
  color: var(--text-h);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.task-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  margin-bottom: 10px;
  gap: 12px;
}

.task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-desc {
  margin: 0;
  font-size: 14px;
  color: var(--text-h);
}

.task-date {
  font-size: 12px;
  color: var(--text);
}

.task-actions {
  display: flex;
  gap: 6px;
}

.task-actions button {
  padding: 5px 10px;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: var(--card-bg);
  cursor: pointer;
  font-size: 12px;
  color: var(--text-h);
}

.stats-bar {
  display: flex;
  gap: 24px;
  padding: 10px 16px;
  background: var(--accent-bg);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
  margin-bottom: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: var(--text);
  font-size: 14px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 24px;
  width: 480px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--shadow);
}

.modal h3 {
  margin: 0;
  font-size: 18px;
  color: var(--text-h);
}

.modal input,
.modal textarea,
.modal select {
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-h);
  font-size: 14px;
}

.modal textarea {
  min-height: 80px;
  resize: vertical;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.modal-footer button {
  padding: 8px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.modal-footer button:first-child {
  background: var(--accent);
  color: #fff;
  border: none;
}

.modal-footer button:last-child {
  background: var(--code-bg);
  color: var(--text-h);
  border: 1px solid var(--border);
}
</style>
