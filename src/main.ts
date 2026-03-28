import Vue from 'vue'
import './style.css'
import App from './App.vue'
import { mockPlugin } from './plugins/mockPlugins'

Vue.use(mockPlugin)

new Vue({
  render: h => h(App)
}).$mount('#app')
