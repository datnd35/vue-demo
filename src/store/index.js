import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

const generateTurbines = (count = 20) => {
  const models = ['V150-4.5', 'V136-4.2', 'V162-6.0', 'SG 14-222', 'N163-6.X']
  const parks = ['Alpha Wind Farm', 'Beta Wind Park', 'Gamma Offshore', 'Delta Onshore', 'Epsilon Coastal']
  const statuses = ['running', 'maintenance', 'idle', 'warning', 'offline']

  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    label: `WTG-${String(i + 1).padStart(3, '0')}`,
    park: parks[Math.floor(Math.random() * parks.length)],
    model: models[Math.floor(Math.random() * models.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    power: +(Math.random() * 6).toFixed(2),
    windSpeed: +(3 + Math.random() * 22).toFixed(1),
    hubHeight: [80, 90, 105, 119, 135][Math.floor(Math.random() * 5)],
    rotorDiameter: [126, 136, 150, 162, 222][Math.floor(Math.random() * 5)],
    lat: +(54 + Math.random() * 2).toFixed(6),
    lng: +(8 + Math.random() * 3).toFixed(6),
    availability: +(85 + Math.random() * 15).toFixed(1),
    energyToday: +(Math.random() * 120).toFixed(1),
    lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  }))
}

export default new Vuex.Store({
  state: {
    turbines: generateTurbines(25),
    selectedTurbine: null,
    loading: false,
    darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
    stats: {
      totalPower: 0,
      avgWindSpeed: 0,
      activeCount: 0,
      totalEnergy: 0,
    },
    notifications: [],
  },

  getters: {
    turbineList: (state) => state.turbines,
    selectedTurbine: (state) => state.selectedTurbine,
    isLoading: (state) => state.loading,
    isDarkMode: (state) => state.darkMode,
    dashboardStats: (state) => state.stats,
    notifications: (state) => state.notifications,
    turbinesByStatus: (state) => {
      const grouped = {}
      state.turbines.forEach((t) => {
        if (!grouped[t.status]) grouped[t.status] = []
        grouped[t.status].push(t)
      })
      return grouped
    },
    turbinesByPark: (state) => {
      const grouped = {}
      state.turbines.forEach((t) => {
        if (!grouped[t.park]) grouped[t.park] = []
        grouped[t.park].push(t)
      })
      return grouped
    },
  },

  mutations: {
    SET_TURBINES(state, turbines) {
      state.turbines = turbines
    },
    SET_SELECTED(state, turbine) {
      state.selectedTurbine = turbine
    },
    SET_LOADING(state, val) {
      state.loading = val
    },
    TOGGLE_DARK_MODE(state) {
      state.darkMode = !state.darkMode
    },
    UPDATE_STATS(state) {
      const t = state.turbines
      state.stats.totalPower = +t.reduce((s, x) => s + x.power, 0).toFixed(1)
      state.stats.avgWindSpeed = +(t.reduce((s, x) => s + x.windSpeed, 0) / t.length).toFixed(1)
      state.stats.activeCount = t.filter((x) => x.status === 'running').length
      state.stats.totalEnergy = +t.reduce((s, x) => s + x.energyToday, 0).toFixed(0)
    },
    ADD_NOTIFICATION(state, notification) {
      state.notifications.unshift({
        id: Date.now(),
        ...notification,
        timestamp: new Date().toLocaleTimeString(),
      })
      if (state.notifications.length > 10) state.notifications.pop()
    },
    REMOVE_NOTIFICATION(state, id) {
      state.notifications = state.notifications.filter((n) => n.id !== id)
    },
    UPDATE_TURBINE_DATA(state) {
      state.turbines = state.turbines.map((t) => ({
        ...t,
        power: +(Math.max(0, t.power + (Math.random() - 0.5) * 0.8)).toFixed(2),
        windSpeed: +(Math.max(3, t.windSpeed + (Math.random() - 0.5) * 2)).toFixed(1),
        energyToday: +(t.energyToday + Math.random() * 2).toFixed(1),
        availability: +(Math.min(100, Math.max(80, t.availability + (Math.random() - 0.5) * 1))).toFixed(1),
      }))
    },
  },

  actions: {
    async fetchTurbines({ commit }) {
      commit('SET_LOADING', true)
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800))
      commit('SET_TURBINES', generateTurbines(25))
      commit('UPDATE_STATS')
      commit('SET_LOADING', false)
      commit('ADD_NOTIFICATION', { type: 'success', message: 'Turbine data loaded successfully' })
    },
    selectTurbine({ commit }, turbine) {
      commit('SET_SELECTED', turbine)
    },
    toggleDarkMode({ commit }) {
      commit('TOGGLE_DARK_MODE')
    },
    updateStats({ commit }) {
      commit('UPDATE_STATS')
    },
    simulateLiveData({ commit }) {
      commit('UPDATE_TURBINE_DATA')
      commit('UPDATE_STATS')
    },
    addNotification({ commit }, notification) {
      commit('ADD_NOTIFICATION', notification)
    },
    removeNotification({ commit }, id) {
      commit('REMOVE_NOTIFICATION', id)
    },
  },
})
