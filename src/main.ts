import Vue from 'vue'
import App from './App.vue'
import store from './store'
import { mockPlugin } from './plugins/mockPlugins'

Vue.use(mockPlugin)

new Vue({
    store,
    render: h => h(App)
} as any).$mount('#app')
