/**
 * Mock plugins to replace Vuetify, Vuex, Vue Router, i18n, apiService, EventBus, helpers
 */

/* ── i18n ─────────────────────────────────────────────────── */
const translations = {
  'generic.accept': 'Accept',
  'generic.addRows': ({ number }) => `Add ${number} rows`,
  'generic.areYouSureYouWantToDeleteThisLayout': 'Are you sure you want to delete this layout?',
  'generic.cancel': 'Cancel',
  'generic.comments': 'Comment',
  'generic.confirmAction': 'Confirm action',
  'generic.createClone': 'Clone',
  'generic.createdAt': 'Created at',
  'generic.createdBy': 'Created by',
  'generic.cloningLayout': 'Cloning layout…',
  'generic.deleteLayout': 'Delete layout',
  'generic.edit': 'Edit',
  'generic.entireLayout': 'Entire layout',
  'generic.epsg': 'EPSG',
  'generic.fieldIsRequired': 'Field is required',
  'generic.layoutDetails': 'Layout details',
  'generic.layoutClonatedSuccessfully': 'Layout cloned successfully',
  'generic.layoutDeletedSuccessfully': 'Layout deleted successfully',
  'generic.layoutVersionDeletedSuccessfully': 'Layout version deleted successfully',
  'generic.layoutUpdatedSuccessfully': 'Layout updated successfully',
  'generic.location': 'Location',
  'generic.name': 'Name',
  'generic.noChangesDetected': 'No changes detected',
  'generic.onlyThisRevision': 'Only this revision',
  'generic.originalEpsg': 'Original EPSG',
  'generic.revision': 'Revision',
  'generic.save': 'Save',
  'generic.someEastingNorthingOrHubHeightFieldsFormatAreNotValid':
    'Some easting/northing/hub-height values are not valid',
  'generic.someRowsAreDuplicated': 'Some rows are duplicated',
  'generic.turbineDataRequiredInAllRows': 'Turbine data required in all rows',
  'generic.wantToLeaveLayoutPage': 'Do you want to leave the layout page without saving?',
  'generic.someLabelsNotValid': ({ max }) => `Some labels are not valid (max ${max} chars)`,
};

function t(key, params) {
  const val = translations[key];
  if (typeof val === 'function') return val(params || {});
  return val ?? key;
}

function tc(key) { return t(key); }

/* ── Mock API service ─────────────────────────────────────── */
const mockTurbines = Array.from({ length: 5 }, (_, i) => ({
  label: `T-${String(i + 1).padStart(2, '0')}`,
  park: 'Demo Park',
  original_x: 500000 + i * 1000,
  original_y: 6000000 + i * 500,
  lng: (8.5 + i * 0.01).toFixed(6),
  lat: (54.0 + i * 0.01).toFixed(6),
  model: 'V150-4.5',
  hub_height: 105,
  rotor_diameter: 150,
  neighboring: 0
}));

const mockVersions = [
  {
    id: 'v1',
    urn: 'layout:demo:v1',
    name: 'Demo Layout',
    comment: 'Initial version',
    sso: 'demo.user@example.com',
    createdAt: '2025-01-15T10:00:00Z',
    original_epsg: '32632',
    tags: { tags: [] },
    layout_turbines: mockTurbines
  },
  {
    id: 'v2',
    urn: 'layout:demo:v2',
    name: 'Demo Layout',
    comment: 'Second revision',
    sso: 'demo.user@example.com',
    createdAt: '2025-03-20T14:30:00Z',
    original_epsg: '32632',
    tags: { tags: [] },
    layout_turbines: [...mockTurbines]
  }
];

const apiService = {
  async getLayoutById() { return mockVersions; },
  async editLayout() { return {}; },
  async editLayoutTurbines() { return {}; },
  async deleteLayoutVersion() { return {}; },
  async deleteEntireLayout() { return {}; },
  async cloneLayoutByVersionId() { return { layout_group: 'demo-clone-id' }; },
  async getTagsByType() { return []; },
  async updateTagsLayout() { return {}; }
};

/* ── Mock EventBus ────────────────────────────────────────── */
const eventBus = {
  _listeners: {},
  emit(event, payload) {
    (this._listeners[event] || []).forEach(cb => cb(payload));
  },
  on(event, cb) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(cb);
  }
};

/* ── Mock router ──────────────────────────────────────────── */
const router = {
  push(to) { console.log('[router] push', to); },
  securePush(to) { console.log('[router] securePush', to); },
  go() { console.log('[router] go'); }
};

/* ── Mock route ───────────────────────────────────────────── */
const route = {
  params: { projectIdx: 'demo-project-id', layoutId: 'demo-layout-id' }
};

/* ── Mock helpers ─────────────────────────────────────────── */
const helpers = {
  errors: {
    configInNotify(err) {
      return { config: { message: err?.user_message || err?.message || String(err), type: 'error', timeout: 4000 } };
    }
  }
};

/* ── notify mixin ─────────────────────────────────────────── */
export const notifyMixin = {
  methods: {
    notify({ message, type = 'info', timeout = 3000, arr }) {
      const entry = { message: Array.isArray(message) ? message.join(' | ') : String(message), type, id: Date.now() };
      if (Array.isArray(arr)) arr.push(entry);
      setTimeout(() => {
        if (Array.isArray(arr)) {
          const idx = arr.indexOf(entry);
          if (idx !== -1) arr.splice(idx, 1);
        }
      }, timeout);
    }
  }
};

/* ── Vuex-like mapActions stub ────────────────────────────── */
export function mapActions(actions) {
  const result = {};
  actions.forEach(name => {
    result[name] = function (...args) {
      console.log(`[store] action called: ${name}`, ...args);
      return Promise.resolve();
    };
  });
  return result;
}

/* ── Vue plugin ──────────────────────────────────────────── */
export const mockPlugin = {
  install(Vue) {
    Vue.prototype.$t = t;
    Vue.prototype.$tc = tc;
    Vue.prototype.$apiService = apiService;
    Vue.prototype.$router = router;
    Vue.prototype.$route = route;
    Vue.prototype.$EventBus = eventBus;
    Vue.prototype.$helpers = helpers;
  }
};
