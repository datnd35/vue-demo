<template>
  <transition name="slide-up">
    <div v-if="turbine" class="detail-panel">
      <div class="panel-header">
        <div class="panel-title-row">
          <span class="status-badge" :class="turbine.status">{{ turbine.status }}</span>
          <h3>{{ turbine.label }}</h3>
          <button class="close-btn" @click="$emit('close')" title="Close">✕</button>
        </div>
        <p class="panel-subtitle">{{ turbine.park }} · {{ turbine.model }}</p>
      </div>

      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-icon">⚡</span>
          <div>
            <div class="detail-value">{{ turbine.power }} MW</div>
            <div class="detail-label">Current Power</div>
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-icon">💨</span>
          <div>
            <div class="detail-value">{{ turbine.windSpeed }} m/s</div>
            <div class="detail-label">Wind Speed</div>
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📏</span>
          <div>
            <div class="detail-value">{{ turbine.hubHeight }} m</div>
            <div class="detail-label">Hub Height</div>
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔄</span>
          <div>
            <div class="detail-value">{{ turbine.rotorDiameter }} m</div>
            <div class="detail-label">Rotor Diameter</div>
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📍</span>
          <div>
            <div class="detail-value">{{ turbine.lat }}°N</div>
            <div class="detail-label">Latitude</div>
          </div>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📍</span>
          <div>
            <div class="detail-value">{{ turbine.lng }}°E</div>
            <div class="detail-label">Longitude</div>
          </div>
        </div>
      </div>

      <div class="availability-section">
        <div class="avail-header">
          <span>Availability</span>
          <span class="avail-value">{{ turbine.availability }}%</span>
        </div>
        <div class="avail-bar-bg">
          <div
            class="avail-bar"
            :style="{ width: turbine.availability + '%' }"
            :class="availClass"
          ></div>
        </div>
      </div>

      <div class="energy-section">
        <span class="energy-icon">🔋</span>
        <div>
          <div class="energy-value">{{ turbine.energyToday }} MWh</div>
          <div class="energy-label">Energy generated today</div>
        </div>
      </div>

      <div class="maintenance-section">
        <span class="maint-icon">🔧</span>
        <span>Last maintenance: <strong>{{ turbine.lastMaintenance }}</strong></span>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'TurbineDetail',
  props: {
    turbine: { type: Object, default: null },
  },
  computed: {
    availClass() {
      if (!this.turbine) return ''
      const a = this.turbine.availability
      if (a >= 95) return 'excellent'
      if (a >= 90) return 'good'
      if (a >= 85) return 'fair'
      return 'poor'
    },
  },
}
</script>

<style scoped>
.detail-panel {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.panel-header {
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}
.panel-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.panel-title-row h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-h);
  flex: 1;
}
.close-btn {
  background: none;
  border: 1px solid var(--border);
  border-radius: 8px;
  width: 32px;
  height: 32px;
  cursor: pointer;
  color: var(--text);
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.close-btn:hover {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
}
.panel-subtitle {
  font-size: 14px;
  color: var(--text);
  margin-top: 6px;
}
.status-badge {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 4px 10px;
  border-radius: 20px;
  color: #fff;
}
.status-badge.running { background: #10b981; }
.status-badge.maintenance { background: #f59e0b; }
.status-badge.idle { background: #6366f1; }
.status-badge.warning { background: #f97316; }
.status-badge.offline { background: #ef4444; }

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.detail-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  background: var(--accent-bg);
  border-radius: 12px;
  transition: transform 0.2s;
}
.detail-item:hover {
  transform: scale(1.02);
}
.detail-icon {
  font-size: 24px;
}
.detail-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-h);
}
.detail-label {
  font-size: 12px;
  color: var(--text);
}

.availability-section {
  padding: 16px;
  background: var(--accent-bg);
  border-radius: 12px;
}
.avail-header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text);
  margin-bottom: 8px;
}
.avail-value {
  font-weight: 700;
  color: var(--text-h);
}
.avail-bar-bg {
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}
.avail-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.8s ease;
}
.avail-bar.excellent { background: #10b981; }
.avail-bar.good { background: #3b82f6; }
.avail-bar.fair { background: #f59e0b; }
.avail-bar.poor { background: #ef4444; }

.energy-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.1));
  border-radius: 12px;
}
.energy-icon { font-size: 28px; }
.energy-value { font-size: 20px; font-weight: 700; color: var(--text-h); }
.energy-label { font-size: 12px; color: var(--text); }

.maintenance-section {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text);
  padding: 10px 14px;
  background: var(--accent-bg);
  border-radius: 10px;
}
.maint-icon { font-size: 18px; }

/* Transition */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-up-enter, .slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
