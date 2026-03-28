<template>
  <div class="notification-area">
    <transition-group name="notif" tag="div">
      <div
        v-for="n in notifications"
        :key="n.id"
        class="notification"
        :class="n.type"
      >
        <span class="notif-icon">{{ iconMap[n.type] || 'ℹ️' }}</span>
        <div class="notif-content">
          <span class="notif-message">{{ n.message }}</span>
          <span class="notif-time">{{ n.timestamp }}</span>
        </div>
        <button class="notif-close" @click="$emit('dismiss', n.id)">✕</button>
      </div>
    </transition-group>
  </div>
</template>

<script>
export default {
  name: 'NotificationToast',
  props: {
    notifications: { type: Array, default: () => [] },
  },
  data() {
    return {
      iconMap: {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
      },
    }
  },
}
</script>

<style scoped>
.notification-area {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 380px;
}
.notification {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 12px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(12px);
}
.notification.success { border-left: 4px solid #10b981; }
.notification.error { border-left: 4px solid #ef4444; }
.notification.warning { border-left: 4px solid #f59e0b; }
.notification.info { border-left: 4px solid #3b82f6; }

.notif-icon { font-size: 20px; }
.notif-content { flex: 1; }
.notif-message { font-size: 14px; color: var(--text-h); display: block; }
.notif-time { font-size: 11px; color: var(--text); }
.notif-close {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text);
  font-size: 12px;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}
.notif-close:hover { background: var(--accent-bg); }

.notif-enter-active { animation: slideIn 0.35s ease-out; }
.notif-leave-active { animation: slideOut 0.25s ease-in forwards; }

@keyframes slideIn {
  from { opacity: 0; transform: translateX(100px) scale(0.9); }
  to { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes slideOut {
  to { opacity: 0; transform: translateX(100px) scale(0.9); }
}
</style>
