<template>
  <div class="table-wrapper" :class="{ 'animate-in': visible }">
    <div class="table-toolbar">
      <div class="toolbar-left">
        <h3 class="table-title">🏗️ Wind Turbine Fleet</h3>
        <span class="table-count">{{ turbines.length }} turbines</span>
      </div>
      <div class="toolbar-right">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search turbines..."
            class="search-input"
          />
        </div>
        <select v-model="statusFilter" class="filter-select">
          <option value="">All Status</option>
          <option value="running">Running</option>
          <option value="maintenance">Maintenance</option>
          <option value="idle">Idle</option>
          <option value="warning">Warning</option>
          <option value="offline">Offline</option>
        </select>
        <button class="btn btn-primary" @click="$emit('refresh')">
          🔄 Refresh
        </button>
      </div>
    </div>
    <div ref="table" class="tabulator-container"></div>
  </div>
</template>

<script>
import { TabulatorFull as Tabulator } from 'tabulator-tables'

export default {
  name: 'TabulatorTable',
  props: {
    turbines: { type: Array, required: true },
  },
  data() {
    return {
      tabulator: null,
      searchQuery: '',
      statusFilter: '',
      visible: false,
    }
  },
  watch: {
    turbines: {
      deep: true,
      handler(newData) {
        if (this.tabulator) {
          this.tabulator.replaceData(newData)
        }
      },
    },
    searchQuery(val) {
      this.applyFilters()
    },
    statusFilter() {
      this.applyFilters()
    },
  },
  mounted() {
    setTimeout(() => { this.visible = true }, 300)
    this.initTable()
  },
  beforeDestroy() {
    if (this.tabulator) {
      this.tabulator.destroy()
    }
  },
  methods: {
    initTable() {
      const statusFormatter = (cell) => {
        const value = cell.getValue()
        const colors = {
          running: '#10b981',
          maintenance: '#f59e0b',
          idle: '#6366f1',
          warning: '#f97316',
          offline: '#ef4444',
        }
        const color = colors[value] || '#999'
        return `<span style="
          display:inline-flex;align-items:center;gap:6px;
          padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600;
          background:${color}20;color:${color};text-transform:uppercase;
        "><span style="width:7px;height:7px;border-radius:50%;background:${color};
        ${value === 'running' ? 'animation:pulse 1.5s infinite;' : ''}
        "></span>${value}</span>`
      }

      const powerFormatter = (cell) => {
        const value = cell.getValue()
        const max = 6
        const percent = (value / max) * 100
        let color = '#10b981'
        if (percent < 30) color = '#ef4444'
        else if (percent < 60) color = '#f59e0b'
        return `<div style="display:flex;align-items:center;gap:8px;">
          <div style="flex:1;height:6px;background:var(--border);border-radius:3px;overflow:hidden;">
            <div style="width:${percent}%;height:100%;background:${color};border-radius:3px;transition:width 0.5s;"></div>
          </div>
          <span style="font-weight:600;min-width:50px;text-align:right;">${value} MW</span>
        </div>`
      }

      const availFormatter = (cell) => {
        const value = cell.getValue()
        let color = '#10b981'
        if (value < 85) color = '#ef4444'
        else if (value < 90) color = '#f59e0b'
        else if (value < 95) color = '#3b82f6'
        return `<div style="display:flex;align-items:center;gap:6px;">
          <div style="width:36px;height:36px;border-radius:50%;
            background:conic-gradient(${color} ${value * 3.6}deg, var(--border) 0deg);
            display:flex;align-items:center;justify-content:center;">
            <div style="width:26px;height:26px;border-radius:50%;background:var(--card-bg);
              display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;">
              ${value}%
            </div>
          </div>
        </div>`
      }

      this.tabulator = new Tabulator(this.$refs.table, {
        data: this.turbines,
        layout: 'fitColumns',
        responsiveLayout: 'collapse',
        height: '460px',
        placeholder: 'No turbines found',
        movableColumns: true,
        selectable: 1,
        columns: [
          {
            title: 'ID',
            field: 'id',
            width: 60,
            hozAlign: 'center',
            frozen: true,
            headerSort: true,
          },
          {
            title: 'Label',
            field: 'label',
            width: 110,
            headerSort: true,
            formatter(cell) {
              return `<strong style="color:var(--accent);">${cell.getValue()}</strong>`
            },
          },
          {
            title: 'Park',
            field: 'park',
            minWidth: 140,
            headerSort: true,
          },
          {
            title: 'Model',
            field: 'model',
            minWidth: 120,
            headerSort: true,
          },
          {
            title: 'Status',
            field: 'status',
            width: 140,
            hozAlign: 'center',
            formatter: statusFormatter,
            headerSort: true,
          },
          {
            title: 'Power Output',
            field: 'power',
            minWidth: 180,
            formatter: powerFormatter,
            headerSort: true,
            sorter: 'number',
          },
          {
            title: 'Wind',
            field: 'windSpeed',
            width: 90,
            hozAlign: 'right',
            headerSort: true,
            sorter: 'number',
            formatter(cell) {
              return `${cell.getValue()} m/s`
            },
          },
          {
            title: 'Avail.',
            field: 'availability',
            width: 80,
            hozAlign: 'center',
            formatter: availFormatter,
            headerSort: true,
            sorter: 'number',
          },
          {
            title: 'Energy Today',
            field: 'energyToday',
            width: 120,
            hozAlign: 'right',
            headerSort: true,
            sorter: 'number',
            formatter(cell) {
              return `<span style="font-weight:600;">${cell.getValue()}</span> MWh`
            },
          },
        ],
        rowClick: (_e, row) => {
          this.$emit('row-click', row.getData())
        },
        rowFormatter(row) {
          const el = row.getElement()
          el.style.transition = 'background 0.2s'
        },
      })
    },
    applyFilters() {
      if (!this.tabulator) return
      const filters = []
      if (this.searchQuery) {
        filters.push({ field: 'label', type: 'like', value: this.searchQuery })
      }
      if (this.statusFilter) {
        filters.push({ field: 'status', type: '=', value: this.statusFilter })
      }
      this.tabulator.setFilter(filters)
    },
  },
}
</script>

<style scoped>
.table-wrapper {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.table-wrapper.animate-in {
  opacity: 1;
  transform: translateY(0);
}
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px 20px;
  border-bottom: 1px solid var(--border);
}
.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.table-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-h);
}
.table-count {
  font-size: 13px;
  padding: 3px 10px;
  background: var(--accent-bg);
  color: var(--accent);
  border-radius: 20px;
  font-weight: 600;
}
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.search-box {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  transition: border-color 0.2s;
}
.search-box:focus-within {
  border-color: var(--accent);
}
.search-icon {
  font-size: 14px;
}
.search-input {
  border: none;
  background: transparent;
  outline: none;
  color: var(--text-h);
  font-size: 14px;
  width: 140px;
}
.filter-select {
  padding: 7px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text-h);
  font-size: 14px;
  outline: none;
  cursor: pointer;
}
.filter-select:focus {
  border-color: var(--accent);
}
.btn {
  padding: 7px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary {
  background: var(--accent);
  color: #fff;
}
.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(170, 59, 255, 0.3);
}

.tabulator-container {
  font-family: var(--sans);
}

/* Pulse animation for running status */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
</style>

<style>
/* Tabulator theme overrides */
.tabulator {
  background: transparent !important;
  border: none !important;
  font-family: var(--sans) !important;
  font-size: 14px !important;
}
.tabulator .tabulator-header {
  background: var(--accent-bg) !important;
  border-bottom: 2px solid var(--border) !important;
}
.tabulator .tabulator-header .tabulator-col {
  background: transparent !important;
  border-right: 1px solid var(--border) !important;
}
.tabulator .tabulator-header .tabulator-col .tabulator-col-content {
  padding: 10px 12px !important;
}
.tabulator .tabulator-header .tabulator-col .tabulator-col-title {
  color: var(--text-h) !important;
  font-weight: 600 !important;
  font-size: 13px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.4px !important;
}
.tabulator .tabulator-tableholder .tabulator-table .tabulator-row {
  border-bottom: 1px solid var(--border) !important;
  transition: background 0.15s !important;
}
.tabulator .tabulator-tableholder .tabulator-table .tabulator-row:hover {
  background: var(--accent-bg) !important;
}
.tabulator .tabulator-tableholder .tabulator-table .tabulator-row.tabulator-selected {
  background: color-mix(in srgb, var(--accent) 12%, transparent) !important;
}
.tabulator .tabulator-tableholder .tabulator-table .tabulator-row .tabulator-cell {
  padding: 10px 12px !important;
  border-right: 1px solid var(--border) !important;
  color: var(--text-h) !important;
}
.tabulator .tabulator-tableholder .tabulator-placeholder span {
  color: var(--text) !important;
}
</style>
