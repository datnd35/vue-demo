<template>
  <div class="stat-card" :class="[color, { 'animate-in': visible }]">
    <div class="stat-icon">
      <span v-html="icon"></span>
    </div>
    <div class="stat-content">
      <div class="stat-value">
        <span class="number">{{ animatedValue }}</span>
        <span v-if="unit" class="unit">{{ unit }}</span>
      </div>
      <div class="stat-label">{{ label }}</div>
    </div>
    <div class="stat-trend" :class="trendClass">
      <span class="trend-arrow">{{ trendArrow }}</span>
      <span class="trend-value">{{ trend }}%</span>
    </div>
    <div class="sparkline">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none">
        <path :d="sparklinePath" fill="none" stroke="currentColor" stroke-width="2" />
        <path :d="sparklineArea" fill="currentColor" opacity="0.1" />
      </svg>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatCard',
  props: {
    value: { type: Number, required: true },
    label: { type: String, required: true },
    icon: { type: String, default: '📊' },
    unit: { type: String, default: '' },
    color: { type: String, default: 'blue' },
    trend: { type: Number, default: 0 },
  },
  data() {
    return {
      animatedValue: 0,
      visible: false,
      sparklineData: [],
    }
  },
  computed: {
    trendClass() {
      if (this.trend > 0) return 'up'
      if (this.trend < 0) return 'down'
      return 'neutral'
    },
    trendArrow() {
      if (this.trend > 0) return '↑'
      if (this.trend < 0) return '↓'
      return '→'
    },
    sparklinePath() {
      if (this.sparklineData.length < 2) return ''
      const max = Math.max(...this.sparklineData)
      const min = Math.min(...this.sparklineData)
      const range = max - min || 1
      return this.sparklineData
        .map((v, i) => {
          const x = (i / (this.sparklineData.length - 1)) * 100
          const y = 28 - ((v - min) / range) * 26
          return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
        })
        .join(' ')
    },
    sparklineArea() {
      if (this.sparklineData.length < 2) return ''
      return this.sparklinePath + ` L 100 30 L 0 30 Z`
    },
  },
  watch: {
    value(newVal) {
      this.animateValue(newVal)
      this.sparklineData.push(newVal)
      if (this.sparklineData.length > 20) this.sparklineData.shift()
    },
  },
  mounted() {
    setTimeout(() => { this.visible = true }, 100)
    this.sparklineData = Array.from({ length: 15 }, () =>
      this.value * (0.85 + Math.random() * 0.3)
    )
    this.animateValue(this.value)
  },
  methods: {
    animateValue(target) {
      const start = this.animatedValue
      const diff = target - start
      const duration = 600
      const startTime = performance.now()
      const step = (currentTime) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        this.animatedValue = Number.isInteger(target)
          ? Math.round(start + diff * eased)
          : +(start + diff * eased).toFixed(1)
        if (progress < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    },
  },
}
</script>

<style scoped>
.stat-card {
  position: relative;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  transform: translateY(20px);
}
.stat-card.animate-in {
  opacity: 1;
  transform: translateY(0);
}
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow);
}
.stat-card.blue { --card-accent: #3b82f6; }
.stat-card.green { --card-accent: #10b981; }
.stat-card.purple { --card-accent: #8b5cf6; }
.stat-card.orange { --card-accent: #f59e0b; }
.stat-card.red { --card-accent: #ef4444; }

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--card-accent) 15%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.stat-content {
  flex: 1;
}
.stat-value {
  display: flex;
  align-items: baseline;
  gap: 4px;
}
.number {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-h);
  line-height: 1.1;
  letter-spacing: -1px;
}
.unit {
  font-size: 14px;
  color: var(--text);
  font-weight: 500;
}
.stat-label {
  font-size: 13px;
  color: var(--text);
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 4px 8px;
  border-radius: 20px;
}
.stat-trend.up { color: #10b981; background: rgba(16, 185, 129, 0.1); }
.stat-trend.down { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
.stat-trend.neutral { color: var(--text); background: var(--accent-bg); }

.sparkline {
  height: 30px;
  color: var(--card-accent);
  opacity: 0.8;
}
.sparkline svg {
  width: 100%;
  height: 100%;
}
</style>
