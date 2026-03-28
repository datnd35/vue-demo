<template>
  <div class="status-chart" :class="{ 'animate-in': visible }">
    <h3 class="chart-title">Turbine Status Overview</h3>
    <div class="chart-body">
      <div class="donut-container">
        <svg viewBox="0 0 200 200" class="donut">
          <circle
            v-for="(seg, i) in segments"
            :key="i"
            cx="100"
            cy="100"
            r="80"
            fill="none"
            :stroke="seg.color"
            stroke-width="24"
            :stroke-dasharray="seg.dashArray"
            :stroke-dashoffset="seg.offset"
            :style="{ transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)', transitionDelay: i * 0.1 + 's' }"
            stroke-linecap="round"
          />
        </svg>
        <div class="donut-center">
          <span class="donut-total">{{ total }}</span>
          <span class="donut-label">Total</span>
        </div>
      </div>
      <div class="legend">
        <div
          v-for="item in legendItems"
          :key="item.status"
          class="legend-item"
          :class="{ active: hoveredStatus === item.status }"
          @mouseenter="hoveredStatus = item.status"
          @mouseleave="hoveredStatus = null"
        >
          <span class="legend-dot" :style="{ background: item.color }"></span>
          <span class="legend-label">{{ item.label }}</span>
          <span class="legend-count">{{ item.count }}</span>
          <div class="legend-bar-bg">
            <div
              class="legend-bar"
              :style="{ width: item.percent + '%', background: item.color }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const STATUS_CONFIG = {
  running: { color: '#10b981', label: 'Running' },
  maintenance: { color: '#f59e0b', label: 'Maintenance' },
  idle: { color: '#6366f1', label: 'Idle' },
  warning: { color: '#f97316', label: 'Warning' },
  offline: { color: '#ef4444', label: 'Offline' },
}

export default {
  name: 'StatusChart',
  props: {
    turbinesByStatus: { type: Object, required: true },
  },
  data() {
    return {
      visible: false,
      hoveredStatus: null,
    }
  },
  computed: {
    total() {
      return Object.values(this.turbinesByStatus).reduce((s, arr) => s + arr.length, 0)
    },
    legendItems() {
      return Object.entries(STATUS_CONFIG).map(([status, config]) => {
        const count = (this.turbinesByStatus[status] || []).length
        return {
          status,
          ...config,
          count,
          percent: this.total ? ((count / this.total) * 100).toFixed(0) : 0,
        }
      })
    },
    segments() {
      const circumference = 2 * Math.PI * 80
      const gap = 4
      let currentOffset = 0
      return this.legendItems
        .filter((item) => item.count > 0)
        .map((item) => {
          const percent = item.count / this.total
          const length = percent * circumference - gap
          const seg = {
            color: item.color,
            dashArray: `${Math.max(0, length)} ${circumference}`,
            offset: -currentOffset,
          }
          currentOffset += percent * circumference
          return seg
        })
    },
  },
  mounted() {
    setTimeout(() => { this.visible = true }, 200)
  },
}
</script>

<style scoped>
.status-chart {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 24px;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.status-chart.animate-in {
  opacity: 1;
  transform: translateY(0);
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-h);
  margin: 0 0 20px;
}
.chart-body {
  display: flex;
  align-items: center;
  gap: 32px;
}
.donut-container {
  position: relative;
  width: 160px;
  height: 160px;
  flex-shrink: 0;
}
.donut {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}
.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.donut-total {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-h);
  line-height: 1;
}
.donut-label {
  font-size: 12px;
  color: var(--text);
  text-transform: uppercase;
  letter-spacing: 1px;
}
.legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.legend-item {
  display: grid;
  grid-template-columns: 10px 1fr auto 80px;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: 8px;
  transition: background 0.2s;
  cursor: default;
}
.legend-item:hover, .legend-item.active {
  background: var(--accent-bg);
}
.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.legend-label {
  font-size: 14px;
  color: var(--text-h);
}
.legend-count {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-h);
  text-align: right;
}
.legend-bar-bg {
  height: 6px;
  background: var(--border);
  border-radius: 3px;
  overflow: hidden;
}
.legend-bar {
  height: 100%;
  border-radius: 3px;
  transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

@media (max-width: 600px) {
  .chart-body {
    flex-direction: column;
  }
}
</style>
