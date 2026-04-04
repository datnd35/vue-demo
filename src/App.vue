<template>
  <div class="dashboard" :class="{ dark: darkMode }">
    <!-- Notification Toast -->
    <NotificationToast
      :notifications="notifications"
      @dismiss="dismissNotification"
    />

    <!-- Header -->
    <header class="app-header">
      <div class="header-left">
        <div class="logo-wrapper">
          <span class="logo-icon">🌬️</span>
          <div>
            <h1 class="app-title">WindFlow</h1>
            <p class="app-subtitle">Turbine Management Dashboard</p>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="live-indicator" :class="{ active: liveMode }">
          <span class="live-dot"></span>
          <span>{{ liveMode ? 'LIVE' : 'PAUSED' }}</span>
        </div>
        <button class="icon-btn" @click="toggleLive" :title="liveMode ? 'Pause live data' : 'Resume live data'">
          {{ liveMode ? '⏸️' : '▶️' }}
        </button>
        <button class="icon-btn" @click="toggleDarkMode" title="Toggle dark mode">
          {{ darkMode ? '☀️' : '🌙' }}
        </button>
      </div>
    </header>

    <!-- Loading overlay -->
    <transition name="fade">
      <div v-if="loading" class="loading-overlay">
        <div class="spinner"></div>
        <p>Loading turbine data...</p>
      </div>
    </transition>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Stats Row -->
      <section class="stats-grid">
        <StatCard
          :value="stats.totalPower"
          label="Total Power"
          icon="⚡"
          unit="MW"
          color="blue"
          :trend="3.2"
        />
        <StatCard
          :value="stats.avgWindSpeed"
          label="Avg Wind Speed"
          icon="💨"
          unit="m/s"
          color="green"
          :trend="-1.5"
        />
        <StatCard
          :value="stats.activeCount"
          label="Active Turbines"
          icon="🔄"
          color="purple"
          :trend="0"
        />
        <StatCard
          :value="stats.totalEnergy"
          label="Energy Today"
          icon="🔋"
          unit="MWh"
          color="orange"
          :trend="5.8"
        />
      </section>

      <!-- Charts & Detail Row -->
      <section class="mid-row">
        <StatusChart :turbines-by-status="turbinesByStatus" />
        <TurbineDetail
          :turbine="selectedTurbine"
          @close="clearSelection"
        />
      </section>

      <!-- Table -->
      <section class="table-section">
        <TabulatorTable
          :turbines="turbines"
          @row-click="selectTurbine"
          @refresh="refreshData"
        />
      </section>

      <!-- Alert Management (new screen for Copilot review demo) -->
      <section class="alert-section">
        <AlertManagement />
      </section>

      <!-- Maintenance Schedule (new screen for Copilot review demo) -->
      <section class="alert-section">
        <MaintenanceSchedule :turbine-id="selectedTurbine && selectedTurbine.id" />
      </section>

      <!-- Performance Report (new screen for Copilot review demo) -->
      <section class="alert-section">
        <PerformanceReport :parks="[]" />
      </section>
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <p>
        Built with
        <span class="footer-tech">Vue 2</span> ·
        <span class="footer-tech">Vuex</span> ·
        <span class="footer-tech">Tabulator</span> ·
        <span class="footer-tech">Vite</span>
      </p>
      <p class="footer-note">Demo project — data is simulated</p>
    </footer>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import StatCard from './components/StatCard.vue'
import StatusChart from './components/StatusChart.vue'
import TabulatorTable from './components/TabulatorTable.vue'
import TurbineDetail from './components/TurbineDetail.vue'
import NotificationToast from './components/NotificationToast.vue'
import AlertManagement from './components/AlertManagement.vue'
import MaintenanceSchedule from './components/MaintenanceSchedule.vue'
import PerformanceReport from './components/PerformanceReport.vue'

export default {
  name: 'App',
  components: {
    StatCard,
    StatusChart,
    TabulatorTable,
    TurbineDetail,
    NotificationToast,
    AlertManagement,
    MaintenanceSchedule,
    PerformanceReport,
  },
  data() {
    return {
      liveMode: true,
      liveInterval: null,
    }
  },
  computed: {
    ...mapGetters([
      'turbineList',
      'selectedTurbine',
      'isLoading',
      'isDarkMode',
      'dashboardStats',
      'notifications',
      'turbinesByStatus',
    ]),
    turbines() {
      return this.turbineList
    },
    loading() {
      return this.isLoading
    },
    darkMode() {
      return this.isDarkMode
    },
    stats() {
      return this.dashboardStats
    },
  },
  watch: {
    darkMode(val) {
      document.documentElement.classList.toggle('dark-mode', val)
    },
  },
  created() {
    this.fetchTurbines()
  },
  mounted() {
    this.startLiveUpdates()
    if (this.darkMode) {
      document.documentElement.classList.add('dark-mode')
    }
  },
  beforeDestroy() {
    this.stopLiveUpdates()
  },
  methods: {
    ...mapActions([
      'fetchTurbines',
      'selectTurbine',
      'toggleDarkMode',
      'simulateLiveData',
      'removeNotification',
    ]),
    refreshData() {
      this.fetchTurbines()
    },
    clearSelection() {
      this.$store.dispatch('selectTurbine', null)
    },
    toggleLive() {
      this.liveMode = !this.liveMode
      if (this.liveMode) {
        this.startLiveUpdates()
        this.$store.dispatch('addNotification', { type: 'info', message: 'Live data resumed' })
      } else {
        this.stopLiveUpdates()
        this.$store.dispatch('addNotification', { type: 'warning', message: 'Live data paused' })
      }
    },
    startLiveUpdates() {
      this.stopLiveUpdates()
      this.liveInterval = setInterval(() => {
        this.simulateLiveData()
      }, 3000)
    },
    stopLiveUpdates() {
      if (this.liveInterval) {
        clearInterval(this.liveInterval)
        this.liveInterval = null
      }
    },
    dismissNotification(id) {
      this.removeNotification(id)
    },
  },
}
</script>

<style>
:root {
  --text: #64748b;
  --text-h: #0f172a;
  --bg: #f8fafc;
  --card-bg: #ffffff;
  --border: #e2e8f0;
  --code-bg: #f1f5f9;
  --accent: #7c3aed;
  --accent-bg: rgba(124, 58, 237, 0.06);
  --accent-border: rgba(124, 58, 237, 0.3);
  --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  --sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --heading: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --mono: ui-monospace, Consolas, monospace;
}

.dark-mode {
  --text: #94a3b8;
  --text-h: #f1f5f9;
  --bg: #0f172a;
  --card-bg: #1e293b;
  --border: #334155;
  --code-bg: #1e293b;
  --accent: #a78bfa;
  --accent-bg: rgba(167, 139, 250, 0.1);
  --accent-border: rgba(167, 139, 250, 0.3);
  --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -2px rgba(0, 0, 0, 0.3);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--sans);
  background: var(--bg);
  color: var(--text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  transition: background 0.3s, color 0.3s;
}

#app {
  min-height: 100vh;
}
</style>

<style scoped>
.dashboard {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ── Header ────────────────────────────────────────── */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(12px);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo-icon {
  font-size: 36px;
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
.app-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-h);
  margin: 0;
  line-height: 1.1;
  background: linear-gradient(135deg, var(--accent), #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.app-subtitle {
  font-size: 12px;
  color: var(--text);
  margin: 2px 0 0;
  letter-spacing: 0.3px;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.live-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  background: var(--border);
  color: var(--text);
  transition: all 0.3s;
}
.live-indicator.active {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}
.live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--text);
  transition: background 0.3s;
}
.live-indicator.active .live-dot {
  background: #ef4444;
  animation: pulse-dot 1.5s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  50% { opacity: 0.7; box-shadow: 0 0 0 6px rgba(239, 68, 68, 0); }
}
.icon-btn {
  width: 40px;
  height: 40px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--card-bg);
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.icon-btn:hover {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  transform: scale(1.05);
}

/* ── Loading ───────────────────────────────────────── */
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  backdrop-filter: blur(4px);
}
.loading-overlay p {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
}
.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(255, 255, 255, 0.2);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

/* ── Main Content ──────────────────────────────────── */
.main-content {
  flex: 1;
  padding: 24px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.mid-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.table-section {
  width: 100%;
}

.alert-section {
  width: 100%;
  margin-top: 8px;
}

/* ── Footer ────────────────────────────────────────── */
.app-footer {
  text-align: center;
  padding: 24px 32px;
  border-top: 1px solid var(--border);
  background: var(--card-bg);
  font-size: 14px;
  color: var(--text);
}
.app-footer p {
  margin: 4px 0;
}
.footer-tech {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--accent-bg);
  color: var(--accent);
  font-weight: 600;
  font-size: 13px;
}
.footer-note {
  font-size: 12px;
  opacity: 0.7;
}

/* ── Responsive ────────────────────────────────────── */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .mid-row {
    grid-template-columns: 1fr;
  }
  .main-content {
    padding: 16px;
  }
  .app-header {
    padding: 12px 16px;
  }
}
@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .app-title {
    font-size: 20px;
  }
}
</style>