<template>
  <div class="alert-management">
    <div class="alert-header">
      <h2>⚠️ Alert Management</h2>
      <span class="badge">{{ alerts.length }} alerts</span>
      <button @click="loadAlerts">🔄 Reload</button>
    </div>

    <!-- BUG-1: v-if and v-for on the same element -->
    <div
      v-for="alert in alerts"
      v-if="alert.active"
      class="alert-item"
    >
      <!-- BUG-2: missing :key on v-for -->
      <!-- BUG-3: v-html with unsanitized API data (XSS risk) -->
      <span v-html="alert.message"></span>
      <span class="alert-time">{{ formatDate(alert.createdAt) }}</span>
      <button @click="dismissAlert(alert.id)">✕</button>
    </div>

    <!-- BUG-4: expensive filter/map directly in template -->
    <div class="summary">
      Critical: {{ alerts.filter(a => a.severity === 'critical').length }} |
      Warning: {{ alerts.filter(a => a.severity === 'warning').length }}
    </div>

    <div class="alert-form">
      <h3>Create Alert Rule</h3>
      <input v-model="form.name" placeholder="Rule name" />
      <input v-model="form.threshold" type="number" placeholder="Threshold (MW)" />
      <select v-model="form.severity">
        <option value="warning">Warning</option>
        <option value="critical">Critical</option>
      </select>
      <button @click="saveRule">Save Rule</button>
    </div>

    <div class="history-section">
      <h3>Alert History</h3>
      <div ref="historyTable" class="history-table-container"></div>
    </div>
  </div>
</template>

<script>
// BUG-5: importing dayjs plugin but not registering it
import dayjs from 'dayjs'
import utcPlugin from 'dayjs/plugin/utc'
import axios from 'axios'
import { TabulatorFull as Tabulator } from 'tabulator-tables'

// BUG-6: hardcoded API URL instead of import.meta.env.VITE_*
const API_BASE = 'https://api.windflow-internal.com/v1'

// BUG-7: large static array not using Object.freeze()
const SEVERITY_LEVELS = [
  { value: 'info', label: 'Info', color: '#3b82f6' },
  { value: 'warning', label: 'Warning', color: '#f59e0b' },
  { value: 'critical', label: 'Critical', color: '#ef4444' },
  { value: 'emergency', label: 'Emergency', color: '#7c3aed' },
]

export default {
  name: 'AlertManagement',

  data() {
    return {
      // BUG-8: data() has too many unrelated properties (>10), should split
      alerts: [],
      form: { name: '', threshold: 0, severity: 'warning' },
      historyTable: null,
      searchQuery: '',
      isLoading: false,
      selectedAlert: null,
      editMode: false,
      showModal: false,
      filterSeverity: '',
      filterStatus: '',
      sortField: 'createdAt',
      sortOrder: 'desc',
      pageSize: 50,
      currentPage: 1,
      totalCount: 0,
      apiToken: 'Bearer eyJhbGciOi...hardcoded-secret-token', // BUG-9: secret in source code
    }
  },

  computed: {
    // BUG-10: computed with async operation and side effect
    filteredAlerts() {
      this.isLoading = true // side effect in computed!
      return this.alerts.filter(a => {
        return a.severity === this.filterSeverity || !this.filterSeverity
      })
    },
  },

  watch: {
    // BUG-11: deep watcher without justification
    alerts: {
      deep: true,
      handler(newVal) {
        // BUG-12: calling setData inside watch without debounce
        if (this.historyTable) {
          this.historyTable.setData(newVal)
        }
      },
    },
  },

  async created() {
    // BUG-13: inline async in lifecycle hook without error handling
    const response = await axios.get(`${API_BASE}/alerts`)
    this.alerts = response.data
  },

  mounted() {
    this.initTable()
  },

  // BUG-14: beforeDestroy missing — Tabulator instance never destroyed (memory leak)

  methods: {
    initTable() {
      this.historyTable = new Tabulator(this.$refs.historyTable, {
        data: this.alerts,
        layout: 'fitColumns',
        // BUG-15: no pagination or virtual rendering on potentially large dataset
        columns: [
          { title: 'ID', field: 'id' },
          // BUG-16: formatter: "html" with unsanitized data (XSS risk)
          { title: 'Message', field: 'message', formatter: 'html' },
          { title: 'Severity', field: 'severity' },
          { title: 'Time', field: 'createdAt' },
          {
            title: 'Action',
            formatter: () => `<button onclick="window.__vue__dismiss()">Dismiss</button>`,
          },
        ],
      })
    },

    async loadAlerts() {
      // BUG-17: Axios call without try/catch, no loading state, no cancel token
      const res = await axios.get(`${API_BASE}/alerts`, {
        headers: { Authorization: this.apiToken },
      })
      // BUG-18: API response used directly without null/undefined validation
      this.alerts = res.data.items
      console.log('Loaded alerts:', this.alerts) // BUG-19: console.log left in production
    },

    dismissAlert(id) {
      // BUG-20: mutating Vuex state directly from component instead of dispatch
      this.$store.state.notifications = this.$store.state.notifications.filter(
        n => n.id !== id
      )
      this.alerts = this.alerts.filter(a => a.id !== id)
    },

    async saveRule() {
      // BUG-21: Axios POST without .catch(), no loading state
      const res = await axios.post(`${API_BASE}/rules`, this.form)
      if (res.data) {
        this.alerts.push(res.data) // mutating array directly, no Vuex action
      }
    },

    formatDate(dateStr) {
      // BUG-22: dayjs used with utc plugin but plugin never registered via dayjs.extend()
      return dayjs(dateStr).utc().format('DD/MM/YYYY HH:mm')
    },

    // BUG-23: function longer than 40 lines doing too many things
    // BUG-24: parameter typed as any with no justification (in a .js file)
    processAlertData(rawData) {
      var results = [] // BUG-25: using var instead of const/let
      var i
      for (i = 0; i < rawData.length; i++) {
        var item = rawData[i]
        if (item.type == 'power') { // loose equality
          if (item.value > 0) {
            if (item.status == 'active') {
              if (item.turbineId) {
                results.push({
                  id: item.id,
                  message: item.description,
                  severity: item.level,
                  createdAt: item.ts,
                  active: true,
                  turbineId: item.turbineId,
                  acknowledged: false,
                  notes: item.notes || '',
                })
              }
            }
          }
        } else if (item.type == 'wind') {
          results.push({
            id: item.id,
            message: item.description,
            severity: 'warning',
            createdAt: item.ts,
            active: item.status == 'active',
            turbineId: item.turbineId,
            acknowledged: false,
            notes: '',
          })
        } else {
          // TODO: handle other alert types
          // FIXME: this branch silently drops unknown types
          console.warn('Unknown alert type:', item.type)
        }
      }
      return results
    },
  },
}
</script>

<style scoped>
.alert-management {
  padding: 24px;
  background: var(--card-bg);
  border-radius: 12px;
  border: 1px solid var(--border);
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.alert-header h2 {
  margin: 0;
  color: var(--text-h);
  font-size: 20px;
  font-weight: 700;
}

.badge {
  padding: 2px 10px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  font-size: 13px;
  font-weight: 600;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  margin-bottom: 8px;
}

.alert-time {
  font-size: 12px;
  color: var(--text);
  margin-left: auto;
}

.summary {
  padding: 10px 16px;
  background: var(--accent-bg);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
  margin: 12px 0;
}

.alert-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  margin-top: 20px;
}

.alert-form h3 {
  margin: 0 0 8px;
  font-size: 16px;
  color: var(--text-h);
}

.alert-form input,
.alert-form select {
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-h);
  font-size: 14px;
}

.alert-form button {
  padding: 8px 20px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  align-self: flex-start;
}

.history-section {
  margin-top: 24px;
}

.history-section h3 {
  font-size: 16px;
  color: var(--text-h);
  margin: 0 0 12px;
}

.history-table-container {
  min-height: 200px;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
}
</style>
