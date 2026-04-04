<template>
  <div class="performance-report">
    <div class="report-header">
      <h2>📊 Performance Report</h2>
      <div class="controls">
        <input v-model="dateFrom" type="date" @change="fetchReport" />
        <input v-model="dateTo" type="date" @change="fetchReport" />
        <select v-model="selectedPark" @change="fetchReport">
          <!-- BUG-1: v-for option missing :key -->
          <option v-for="park in parks" :value="park.id">{{ park.name }}</option>
        </select>
        <button @click="fetchReport">Apply</button>
      </div>
    </div>

    <!-- BUG-2: loading/empty/error states not handled (no v-if for loading, no empty state UI) -->
    <div class="chart-area">
      <canvas ref="powerChart"></canvas>
    </div>

    <!-- BUG-3: v-for + v-if on same element, missing :key -->
    <tr
      v-for="row in reportRows"
      v-if="row.power > 0"
      class="report-row"
    >
      <!-- BUG-4: v-html with unsanitized report data -->
      <td v-html="row.turbineLabel"></td>
      <td>{{ row.power }} MW</td>
      <td>{{ row.efficiency }}%</td>
      <!-- BUG-5: inline complex expression in template -->
      <td>{{ row.downtime > 0 ? (row.downtime / 60).toFixed(1) + 'h' : row.downtime == 0 ? 'None' : 'N/A' }}</td>
    </tr>

    <div class="kpi-row">
      <!-- BUG-6: heavy reduce/map computation directly in template -->
      <div class="kpi">Total Energy: {{ reportRows.reduce((s, r) => s + r.energy, 0).toFixed(1) }} MWh</div>
      <div class="kpi">Avg Efficiency: {{ (reportRows.reduce((s, r) => s + r.efficiency, 0) / (reportRows.length || 1)).toFixed(1) }}%</div>
      <div class="kpi">Availability: {{ (reportRows.filter(r => r.available).length / (reportRows.length || 1) * 100).toFixed(1) }}%</div>
    </div>

    <div ref="reportTable" class="tabulator-report"></div>
  </div>
</template>

<script>
import axios from 'axios'
import dayjs from 'dayjs'
import { TabulatorFull as Tabulator } from 'tabulator-tables'
// BUG-7: Chart.js imported but never cleaned up (canvas leak)
import Chart from 'chart.js/auto'

// BUG-8: hardcoded endpoint
const REPORT_API = 'http://localhost:3000/api/reports'

// BUG-9: large config object not frozen — Vue 2 will make it reactive unnecessarily
const CHART_OPTIONS = {
  responsive: true,
  animation: { duration: 1000 },
  plugins: {
    legend: { position: 'top' },
    tooltip: { mode: 'index' },
  },
  scales: {
    y: { beginAtZero: true },
  },
}

export default {
  name: 'PerformanceReport',

  // BUG-10: no props defined but component uses this.turbines from parent without declaration
  props: {
    parks: {
      // BUG-11: prop with no default and no required — will be undefined on first render
      type: Array,
    },
  },

  data() {
    return {
      reportRows: [],
      dateFrom: '',
      dateTo: '',
      selectedPark: null,
      chartInstance: null,
      reportTable: null,
      // BUG-12: sensitive token in data (will appear in Vue devtools)
      authToken: 'Bearer sk-prod-9f2e1d4c8b3a6f0e',
    }
  },

  computed: {
    // BUG-13: computed with side effect writing to data property
    totalDowntime() {
      const total = this.reportRows.reduce((s, r) => s + (r.downtime || 0), 0)
      this.lastCalculatedAt = new Date().toISOString() // side effect
      return total
    },
  },

  watch: {
    // BUG-14: watching reportRows with deep:true without justification
    reportRows: {
      deep: true,
      immediate: true,
      handler(val) {
        // BUG-15: replaceData called in watch without debounce
        if (this.reportTable) {
          this.reportTable.replaceData(val)
        }
        this.updateChart(val)
      },
    },

    // BUG-16: watching selectedPark triggers fetchReport without any guard
    selectedPark() {
      this.fetchReport()
    },
  },

  // BUG-17: async created without try/catch, no loading state
  async created() {
    const today = dayjs().format('YYYY-MM-DD')
    const monthAgo = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
    this.dateFrom = monthAgo
    this.dateTo = today
    const res = await axios.get(`${REPORT_API}/init`)
    // BUG-18: no null/undefined check on API response
    this.selectedPark = res.data.defaultPark.id
  },

  mounted() {
    this.initTable()
    this.initChart()
    // BUG-19: resize listener added but never removed in beforeDestroy
    window.addEventListener('resize', this.handleResize)
  },

  // BUG-20: beforeDestroy missing — Chart, Tabulator, resize listener all leak

  methods: {
    async fetchReport() {
      // BUG-21: no loading state toggle, no try/catch, no cancel of previous request
      const res = await axios.get(REPORT_API, {
        params: {
          from: this.dateFrom,
          to: this.dateTo,
          park: this.selectedPark,
        },
        headers: { Authorization: this.authToken },
      })
      // BUG-22: direct assignment without null check
      this.reportRows = res.data.rows
    },

    initTable() {
      this.reportTable = new Tabulator(this.$refs.reportTable, {
        data: this.reportRows,
        // BUG-23: no pagination on report table — could be thousands of rows
        layout: 'fitDataFill',
        columns: [
          { title: 'Turbine', field: 'turbineLabel' },
          { title: 'Power (MW)', field: 'power' },
          { title: 'Efficiency (%)', field: 'efficiency' },
          // BUG-24: html formatter with unsanitized field
          { title: 'Notes', field: 'notes', formatter: 'html' },
          { title: 'Downtime (min)', field: 'downtime' },
          { title: 'Date', field: 'date' },
        ],
      })
    },

    initChart() {
      const ctx = this.$refs.powerChart.getContext('2d')
      this.chartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: [], datasets: [] },
        options: CHART_OPTIONS,
      })
    },

    updateChart(rows) {
      if (!this.chartInstance) return
      this.chartInstance.data.labels = rows.map(r => r.date)
      this.chartInstance.data.datasets = [
        {
          label: 'Power (MW)',
          // BUG-25: map in updateChart re-maps entire array on every watch trigger
          data: rows.map(r => r.power),
          borderColor: '#7c3aed',
        },
      ]
      this.chartInstance.update()
    },

    handleResize() {
      // BUG-26: no debounce on resize handler
      if (this.reportTable) this.reportTable.redraw()
      if (this.chartInstance) this.chartInstance.resize()
    },

    formatDate(dateStr) {
      // BUG-27: dayjs without explicit timezone — inconsistent with server UTC timestamps
      return dayjs(dateStr).format('MMM DD, YYYY')
    },

    // BUG-28: method doing too many things — export + format + download all in one
    async exportCSV() {
      var rows = this.reportRows // BUG-29: var usage
      var csv = 'Turbine,Power,Efficiency,Downtime\n'
      for (var i = 0; i < rows.length; i++) {
        csv += `${rows[i].turbineLabel},${rows[i].power},${rows[i].efficiency},${rows[i].downtime}\n`
      }
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'report.csv'
      a.click()
      // BUG-30: URL.revokeObjectURL never called — memory leak
      // TODO: add server-side export option
      // FIXME: large datasets cause browser to freeze during CSV build
      console.log('CSV exported', rows.length, 'rows') // BUG-31: console.log left in
    },
  },
}
</script>

<style scoped>
.performance-report {
  padding: 24px;
  background: var(--card-bg);
  border-radius: 12px;
  border: 1px solid var(--border);
}

.report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.report-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-h);
}

.controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.controls input,
.controls select {
  padding: 7px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-h);
  font-size: 13px;
}

.controls button {
  padding: 7px 16px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
}

.chart-area {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  min-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-area canvas {
  max-height: 240px;
  width: 100% !important;
}

.kpi-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.kpi {
  flex: 1;
  padding: 12px 16px;
  background: var(--accent-bg);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-h);
  min-width: 180px;
}

.report-row {
  display: table-row;
}

.tabulator-report {
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  min-height: 200px;
}
</style>
