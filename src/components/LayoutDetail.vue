<template>

  <div class="pa-6">

    <div class="d-flex align-center">

      <div class="d-flex align-center title-header">

        <v-btn icon="mdi-arrow-left" variant="text" class="my-auto" @click="goBackAction" />

        <div class="d-flex align-center">

          <h1 v-text="i18n.layoutDetails" />

        </div>

      </div>



      <v-btn

        class="ml-8 mx-4"

        size="x-small"

        prepend-icon="mdi-content-copy"

        color="primary"

        :loading="loadingCloneButton"

        @click="cloneLayout"

      >

        <span v-text="$t('generic.createClone')" />

      </v-btn>



      <div class="d-flex align-center">

        <div class="mx-4 my-3" style="max-width: 500px; min-width: 400px;">

          <v-select

            v-model="selectedTags"

            name="tags_selector"

            label="Tags"

            :items="tagOptions"

            variant="outlined"

            item-title="text"

            item-value="value"

            density="compact"

            return-object

            hide-details

            multiple

            chips

            @update:modelValue="updateTagsOnLayout"

          >

            <template #chip="{ item }">

              <v-chip class="ma-1" :color="item.raw.color" variant="flat" label size="small">

                <p class="ma-0" v-text="item.raw.text" />

              </v-chip>

            </template>



            <template #item="{ props, item }">

              <v-list-item v-bind="props" :title="item.raw.title">

                <template #prepend="{ isSelected }">

                  <v-checkbox-btn color="primary" :model-value="isSelected" :ripple="false" />

                </template>



                <v-chip class="ml-1" :color="item.raw.color" variant="flat" label size="small">

                  <p class="ma-0" v-text="item.raw.text" />

                </v-chip>

              </v-list-item>

            </template>

          </v-select>

        </div>

      </div>

    </div>



    <div class="d-flex align-center mt-3">

      <p class="ma-0 width-px-100" v-text="i18n.revision" />

      <div class="d-flex align-center">

        <div class="width-px-250 div-truncate-text pr-2">

          <v-select

            v-model="lastVersion"

            :items="versions"

            density="compact"

            hide-details

            variant="outlined"

            item-title="urn"

            item-value="urn"

            return-object

            @update:modelValue="refreshFields"

          />

        </div>



        <v-tooltip location="right" :text="$t('generic.deleteLayout')">

          <template #activator="{ props: tooltip }">

            <v-btn

              v-bind="tooltip"

              class="mx-4"

              icon="mdi-delete"

              variant="flat"

              size="x-small"

              color="error"

              @click="showDeleteLayoutDialog"

            />

          </template>

        </v-tooltip>

      </div>

    </div>



    <v-divider class="my-3" />



    <v-form v-model="isEditLayoutFormValid">

      <div class="d-flex align-center">

        <p class="ma-0 width-px-100" v-text="i18n.name" />

        <div class="width-px-250">

          <v-text-field v-model="name" density="compact" hide-details variant="outlined" />

        </div>

      </div>



      <div class="d-flex align-center mt-3">

        <p class="ma-0 width-px-100" v-text="i18n.createdBy" />

        <div class="width-px-250">

          <v-text-field v-model="createdBy" density="compact" hide-details variant="outlined" disabled />

        </div>

      </div>



      <div class="d-flex align-center mt-3">

        <p class="ma-0 width-px-100" v-text="i18n.createdAt" />

        <div class="width-px-250">

          <v-text-field

            v-model="formattedCreatedAt"

            density="compact"

            prepend-inner-icon="mdi-calendar"

            hide-details

            variant="outlined"

            disabled

          />

        </div>

      </div>



      <div class="d-flex align-center mt-3">

        <p class="ma-0 width-px-100" v-text="i18n.comment" />

        <div class="width-px-500">

          <v-textarea v-model="comment" density="compact" hide-details variant="outlined" />

        </div>

      </div>



      <div class="my-2">

        <v-btn size="x-small" color="primary" :loading="loadingLayoutChange" :disabled="!areChangesInLayout" @click="saveChangesLayout">

          Update Layout

        </v-btn>

      </div>

    </v-form>



    <v-alert type="info" variant="tonal" class="my-2 font-size-12">

      <p><b>Label</b> must not exceed <b>32</b> characters, and should only contain letters, numbers, dashes and underscores.</p>

      <p><b>Hub height</b> must be a value between <b>40</b> and <b>200</b>, both included.</p>

      <p><b>Is neighbor</b> value must be <b>0</b> (new turbine) or <b>1</b> (neighbor).</p>

    </v-alert>



    <div class="mt-2">

      <v-btn

        size="x-small"

        color="primary"

        :loading="loadingActionButton"

        :disabled="isEditTurbinesButtonDisabled"

        @click="turbinesActionHandler"

      >

        <span v-text="turbinesActionText" />

      </v-btn>

    </div>



    <div class="d-flex align-center justify-space-between align-center mt-3">

      <div class="d-flex align-center">

        <p class="ma-0 width-px-100" v-text="i18n.epsg" />

        <div class="ma-0 width-px-320" style="z-index: 13">

          <v-autocomplete

            v-model="originalEpsg"

            variant="outlined"

            density="compact"

            hide-details

            :items="epsgCodeItems"

            :item-title="setEPSGNames"

            :item-value="setEPSGNames"

            :disabled="!isEditTurbinesEnabled"

            return-object

            @update:modelValue="reload++"

          />

        </div>

      </div>



      <v-btn :elevation="0" variant="outlined" color="primary" :disabled="!isEditTurbinesEnabled" @click="addRows">

        <div class="d-flex align-center">

          <ge-icon name="mdi-plus" />

          <p class="ma-0 ml-2 text-caption text-uppercase" v-text="i18n.addRows(100)" />

        </div>

      </v-btn>

    </div>



    <div class="mt-3">

      <ge-tabulator-table

        :key="reload"

        :headers="headers"

        :data="objects"

        nested-headers

        :columns="cellData()"

        :height="340"

        :paste-enabled="isEditTurbinesEnabled"

        @update-cell="updateCell"

        @update-data="updateData"

        @paste="onPaste"

      />

    </div>



    <ge-notify :config.sync="configNotifications" />



    <v-dialog v-model="isDeleteLayoutDialogVisible" width="500px">

      <v-card>

        <div class="text-h5 bg-primary">

          <v-card-title>

            <div class="d-flex full-width align-center justify-space-between">

              <p class="ma-0 ml-2 text-white" v-text="i18n.deleteLayout" />

              <ge-icon class="cursor-pointer" name="mdi-close" color="white" @click="closeDeleteLayoutDialog" />

            </div>

          </v-card-title>

        </div>



        <div class="pa-4">

          <p class="ma-0" v-text="i18n.areYouSureYouWantToDeleteThisLayout" />

          <v-radio-group v-model="layoutDeletionType" color="primary" class="ma-0" hide-details>

            <v-radio :label="i18n.onlyThisRevision" value="version" />

            <v-radio :label="i18n.entireLayout" value="entire" />

          </v-radio-group>



          <div class="d-flex align-center justify-end">

            <div class="mr-2">

              <v-btn size="small" color="primary" variant="outlined" @click="closeDeleteLayoutDialog">

                <span v-text="i18n.cancel" />

              </v-btn>

            </div>

            <v-btn size="small" color="primary" @click="deleteLayoutHandler">

              <span v-text="i18n.accept" />

            </v-btn>

          </div>

        </div>

      </v-card>

    </v-dialog>



    <v-dialog v-model="showModalLeavePage" width="500px">

      <v-card>

        <div class="text-h5 bg-primary">

          <v-card-title>

            <div class="d-flex full-width align-center justify-space-between">

              <p class="ma-0 ml-2 text-white" v-text="$t('generic.confirmAction')" />

              <ge-icon class="cursor-pointer" name="mdi-close" color="white" @click="showModalLeavePage = false" />

            </div>

          </v-card-title>

        </div>



        <div class="pa-4">

          <p class="ma-0" v-text="$t('generic.wantToLeaveLayoutPage')" />

          <div class="d-flex align-center justify-end">

            <div class="mr-2">

              <v-btn size="small" color="primary" variant="outlined" @click="showModalLeavePage = false">

                <span v-text="i18n.cancel" />

              </v-btn>

            </div>

            <v-btn size="small" color="primary" @click="goBackProjectPage">

              <span v-text="i18n.accept" />

            </v-btn>

          </div>

        </div>

      </v-card>

    </v-dialog>



    <v-overlay :model-value="loadingCloneButton" :z-index="203">

      <div class="apply-layout-loader">

        <ge-loader color="white" />

        <p class="pt-3" v-text="$t('generic.cloningLayout')" />

      </div>

    </v-overlay>

  </div>

</template>



<script>

import { EMPTY_LAYOUTS_DATA, formatUTMCoords } from './indexHelper';

import { EPSG_CODES } from '@constants';

import notify from '@/mixins/notify';

import dayjs from 'dayjs';

import { mapActions } from 'vuex';



export default {

  name: 'EditLayout',

  mixins: [notify],



  beforeRouteLeave(to, from, next) {

    if (this.isEditTurbinesEnabled) {

      if (!window.confirm('Leave without saving?')) {

        return;

      }

    }

    next();

  },



  data() {

    const i18n = {

      accept: this.$t('generic.accept'),

      addRows: number => this.$t('generic.addRows', { number }),

      areYouSureYouWantToDeleteThisLayout: this.$t('generic.areYouSureYouWantToDeleteThisLayout'),

      cancel: this.$t('generic.cancel'),

      comment: this.$tc('generic.comments', 1),

      createdAt: this.$t('generic.createdAt'),

      createdBy: this.$t('generic.createdBy'),

      deleteLayout: this.$t('generic.deleteLayout'),

      edit: this.$t('generic.edit'),

      entireLayout: this.$t('generic.entireLayout'),

      epsg: this.$t('generic.epsg'),

      turbineDataRequiredInAllRows: this.$t('generic.turbineDataRequiredInAllRows'),

      layoutDeletedSuccessfully: this.$t('generic.layoutDeletedSuccessfully'),

      layoutDetails: this.$t('generic.layoutDetails'),

      layoutVersionDeletedSuccessfully: this.$t('generic.layoutVersionDeletedSuccessfully'),

      layoutUpdatedSuccessfully: this.$t('generic.layoutUpdatedSuccessfully'),

      location: this.$t('generic.location'),

      name: this.$t('generic.name'),

      noChangesDetected: this.$t('generic.noChangesDetected'),

      onlyThisRevision: this.$t('generic.onlyThisRevision'),

      originalEpsg: this.$t('generic.originalEpsg'),

      revision: this.$t('generic.revision'),

      save: this.$t('generic.save'),

      someEastingNorthingOrHubHeightFieldsFormatAreNotValid: this.$t('generic.someEastingNorthingOrHubHeightFieldsFormatAreNotValid'),

      someRowsAreDuplicated: this.$t('generic.someRowsAreDuplicated')

    };



    return {

      comment: '',

      configNotifications: [],

      createdAt: null,

      createdBy: '',

      headers: [

        [

          { label: '#', row_key: 'index' },

          { label: '<b>Park</b>', row_key: 'park' },

          { label: '<b>Label</b>', row_key: 'label' },

          { label: '<b>UTM east</b>', row_key: 'original_x' },

          { label: '<b>UTM north</b>', row_key: 'original_y' },

          { label: '<b>Long (º)</b>', row_key: 'lng' },

          { label: '<b>Lat (º)</b>', row_key: 'lat' },

          { label: '<b>Model</b>', row_key: 'model' },

          { label: '<b>Hub height (m)</b>', row_key: 'hub_height' },

          { label: '<b>Rotor diameter</b>', row_key: 'rotor_diameter' },

          { label: '<b>Is neighbor?</b>', row_key: 'neighboring' }

        ]

      ],

      tagOptions: [],

      selectedTags: [],

      i18n,

      isEditTurbinesEnabled: false,

      isEditLayoutFormValid: false,

      isDeleteLayoutDialogVisible: false,

      showModalLeavePage: false,

      isValidData: true,

      isValidTurbinesData: true,

      lastVersion: null,

      layoutDeletionType: 'version',

      layoutId: null,

      layoutVersionId: null,

      loadingActionButton: false,

      loadingCloneButton: false,

      loadingLayoutChange: false,

      name: '',

      originalEpsg: {},

      epsgCodeItems: EPSG_CODES,

      objects: [],

      projectId: this.$route.params.projectIdx,

      reload: 0,

      requiredRules: [value => Boolean(value) || this.$t('generic.fieldIsRequired')],

      totalVersions: 0,

      versions: []

    };

  },

  computed: {

    isEditLayoutButtonDisabled() {

      return !this.isEditLayoutFormValid || !this.isValidData;

    },

    isEditTurbinesButtonDisabled() {

      return (this.isEditTurbinesEnabled && !this.isValidTurbinesData) || !this.originalEpsg;

    },

    areChangesInLayout() {

      const isNameChanged = (this.lastVersion?.name || '') !== this.name;

      const isCommentsChanged = (this.lastVersion?.comment || '') !== this.comment;

      return isNameChanged || isCommentsChanged;

    },

    turbinesActionText() {

      return this.isEditTurbinesEnabled ? 'save turbines' : 'edit turbines';

    },

    formattedCreatedAt() {

      if (this.createdAt) return dayjs(this.createdAt).format('YYYY-MM-DD');

      return null;

    }

  },



  watch: {

    isEditTurbinesEnabled(newValue) {

      const originalXLabel = this.originalEpsg.code == 4326 ? '<b>Long (º)</b>' : '<b>UTM east</b>';

      const originalYLabel = this.originalEpsg.code == 4326 ? '<b>Lat (º)</b>' : '<b>UTM north</b>';



      this.headers = !newValue

        ? [

            [

              { label: '#', row_key: 'index' },

              { label: '<b>Park</b>', row_key: 'park' },

              { label: '<b>Label</b>', row_key: 'label' },

              { label: '<b>UTM east</b>', row_key: this.originalEpsg.code == 4326 ? null : 'original_x' },

              { label: '<b>UTM north</b>', row_key: this.originalEpsg.code == 4326 ? null : 'original_y' },

              { label: '<b>Long (º)</b>', row_key: 'lng' },

              { label: '<b>Lat (º)</b>', row_key: 'lat' },

              { label: '<b>Model</b>', row_key: 'model' },

              { label: '<b>Hub height (m)</b>', row_key: 'hub_height' },

              { label: '<b>Rotor diameter</b>', row_key: 'rotor_diameter' },

              { label: '<b>Is neighbor?</b>', row_key: 'neighboring' }

            ]

          ]

        : [

            [

              { label: '#', row_key: 'index' },

              { label: '<b>Park</b>', row_key: 'park' },

              { label: '<b>Label</b>', row_key: 'label' },

              { label: originalXLabel, row_key: 'original_x' },

              { label: originalYLabel, row_key: 'original_y' },

              { label: '<b>Model</b>', row_key: 'model' },

              { label: '<b>Hub height (m)</b>', row_key: 'hub_height' },

              { label: '<b>Rotor diameter</b>', row_key: 'rotor_diameter' },

              { label: '<b>Is neighbor?</b>', row_key: 'neighboring' }

            ]

          ];



      this.reload++;

    },



    objects: {

      deep: true,

      handler(value) {

        if (this.isEditTurbinesEnabled) {

          this.validateObjects(value);

        }

      }

    },



    '$route.params.layoutId': {

      immediate: true,

      handler(value) {

        this.getLayoutInfo(value);

      }

    }

  },



  beforeDestroy() {

    window.removeEventListener('beforeunload', this.preventNavigation);

  },



  methods: {

    ...mapActions(['getLatestLayoutsVersionsByProjectId']),



    normalizeTextField(value) {

      if (value === undefined || value === null || value === 'null') return '';

      return String(value);

    },



    normalizeNumericField(value) {

      if (value === undefined || value === null || value === '' || value === 'null') return '';

      const parsed = parseFloat(value);

      return Number.isNaN(parsed) ? '' : parsed;

    },



    normalizeNeighboring(value) {

      if (value === undefined || value === null || value === '') return 0;

      return Number(value);

    },



    normalizeLayoutRow(turbines = {}, index = 0) {

      return {

        ...turbines,

        index: index + 1,

        lat: turbines.lat ? turbines.lat.toFixed(6) : '',

        lng: turbines.lng ? turbines.lng.toFixed(6) : '',

        park: this.normalizeTextField(turbines.park),

        model: this.normalizeTextField(turbines.model),

        rotor_diameter: this.normalizeNumericField(turbines.rotor_diameter),

        neighboring: this.normalizeNeighboring(turbines.neighboring)

      };

    },



    preventNavigation(event) {

      if (!this.isEditTurbinesEnabled) return;

      event.preventDefault();

      event.returnValue = '';

    },



    addRows() {

      this.objects = this.objects.concat(EMPTY_LAYOUTS_DATA(100)).map((layout, index) => this.normalizeLayoutRow(layout, index));

      this.reload++;

    },



    formatBoolean(value) {

      if (value === 'true' || value === true || value == 1) return 1;

      return 0;

    },



    async cloneLayout() {

      try {

        this.loadingCloneButton = true;

        const result = await this.$apiService.cloneLayoutByVersionId(this.layoutVersionId);

        this.updateLayoutsInfo();



        this.notify({

          message: this.$t('generic.layoutClonatedSuccessfully'),

          type: 'success',

          timeout: 3500,

          arr: this.configNotifications

        });



        setTimeout(() => {

          this.loadingCloneButton = false;

          this.$router.securePush({

            name: 'layout-details-max4',

            params: { layoutId: result.layout_group }

          });

          this.$EventBus.emit('reload-layouts');

        }, 2000);

      } catch (error) {

        this.notify({

          message: error?.user_message || error?.message || 'Clone layout failed',

          type: 'error',

          timeout: 3500,

          arr: this.configNotifications

        });

      }

    },



    cellData() {

      return this.headers[this.headers.length - 1].map(header => ({

        valueGetter: row => {

          const value =

            typeof row[header.row_key] === 'object' && row[header.row_key] !== null ? row[header.row_key].value : row[header.row_key];



          if (header.row_key === 'original_x' || header.row_key === 'original_y') {

            return formatUTMCoords(value, this.originalEpsg.code);

          }



          return value ?? '';

        },



        validator: value => {

          if (value === null || value === undefined) return true;

          if (header.row_key === 'label') return this.labelValidator(String(value));



          if (header.row_key === 'original_x') {

            const num = typeof value === 'string' ? parseFloat(value) : value;

            return this.longitudeValidator(num);

          }



          if (header.row_key === 'original_y') {

            const num = typeof value === 'string' ? parseFloat(value) : value;

            return this.latitudeValidator(num);

          }



          if (header.row_key === 'hub_height') {

            const num = typeof value === 'string' ? parseFloat(value) : value;

            return this.heightValidator(num);

          }



          if (header.row_key === 'neighboring') return this.booleanValidator(value);

          if (header.row_key === 'rotor_diameter') return value === '' || !isNaN(value);



          return true;

        },



        readOnly: !this.isEditTurbinesEnabled || ['index', 'lat', 'lng'].includes(header.row_key),

        type: ['original_x', 'original_y', 'hub_height'].includes(header.row_key) ? 'numeric' : null

      }));

    },



    labelValidator(value) {

      if (value.length > 32) return false;

      if (!/^[A-Za-z0-9_\- ]+$/.test(value)) return false;

      return true;

    },



    longitudeValidator(value) {

      if (!value && value != 0) return false;

      if (typeof value !== 'number') return false;



      if (this.originalEpsg?.code == 4326) {

        if (value < -180 || value > 180) return false;

      } else {

        if (value < 1000 || value > 999999) return false;

      }



      return true;

    },



    latitudeValidator(value) {

      if (!value && value != 0) return false;

      if (typeof value !== 'number') return false;



      if (this.originalEpsg?.code == 4326) {

        if (value < -90 || value > 90) return false;

      } else {

        if (value < 0 || value > 9999999) return false;

      }



      return true;

    },



    heightValidator(value) {

      if (!value && value != 0) return false;

      if (typeof value !== 'number') return false;

      if (value < 40 || value > 200) return false;

      return true;

    },



    booleanValidator(value) {

      if (value != 'true' && value != 'false' && value != 1 && value != 0) {

        return false;

      }

      return true;

    },



    closeDeleteLayoutDialog() {

      this.isDeleteLayoutDialogVisible = false;

    },



    async deleteLayoutHandler() {

      try {

        const paramToRemove = this.layoutDeletionType === 'version' ? this.lastVersion.id : this.layoutId;



        await this.$apiService[this.layoutDeletionType === 'version' ? 'deleteLayoutVersion' : 'deleteEntireLayout'](paramToRemove);



        this.notify({

          message: this.i18n[this.layoutDeletionType === 'version' ? 'layoutVersionDeletedSuccessfully' : 'layoutDeletedSuccessfully'],

          type: 'success',

          timeout: 3500,

          arr: this.configNotifications

        });



        setTimeout(() => {

          if (this.layoutDeletionType === 'version' && this.totalVersions > 1) {

            this.$router.go();

          } else {

            this.updateLayoutsInfo();

            this.$router.securePush({

              name: 'map-project-detail-max4',

              params: { projectIdx: this.projectId }

            });

            this.$EventBus.emit('reload-layouts');

          }

        }, 3500);

      } catch (err) {

        const message = err?.user_message ? Object.values(err.user_message) : err;



        this.notify({

          message,

          type: 'error',

          timeout: 3500,

          arr: this.configNotifications

        });

      } finally {

        this.isDeleteLayoutDialogVisible = false;

      }

    },



    async getLayoutInfo(id) {

      this.configNotifications = [];



      try {

        await this.fetchTagOptions();



        this.layoutId = id;

        const versions = await this.$apiService.getLayoutById(id);

        const lastVersion = versions.at(-1);



        this.versions = versions || [];

        this.lastVersion = lastVersion;



        const selectedTagValues = (lastVersion.tags?.tags || []).map(tag => tag.value || tag);

        this.selectedTags = this.tagOptions.filter(tag => selectedTagValues.includes(tag.value));



        this.refreshFields(lastVersion);

      } catch (err) {

        const message = err?.user_message ? Object.values(err.user_message) : err;



        this.notify({

          message,

          type: 'error',

          timeout: 3500,

          arr: this.configNotifications

        });

      }

    },



    async saveChangesLayout() {

      this.configNotifications = [];

      this.loadingLayoutChange = true;



      try {

        const isNameChanged = (this.lastVersion?.name || '') !== this.name;

        const isCommentsChanged = (this.lastVersion?.comment || '') !== this.comment;

        const editParams = Object.assign({}, isNameChanged && { name: this.name }, isCommentsChanged && { comment: this.comment });



        await this.$apiService.editLayout(this.layoutVersionId, editParams);

        await this.updateLayoutsInfo();



        this.notify({

          message: this.i18n.layoutUpdatedSuccessfully,

          type: 'success',

          timeout: 3500,

          arr: this.configNotifications

        });



        this.$EventBus.emit('reload-layouts');

      } catch (err) {

        const messages = err.user_message ? Object.values(err.user_message) : [err];



        messages.forEach(message =>

          this.notify({

            message,

            type: 'error',

            timeout: 3500,

            arr: this.configNotifications

          })

        );

      }



      this.loadingLayoutChange = false;

    },



    managementErrors(err) {

      const payload = this.$helpers.errors.configInNotify(err);

      payload.config.arr = this.configNotifications;



      if (typeof payload.config.message === 'string') {

        this.notify(payload.config);

      } else {

        payload.config.forEach(item => {

          this.notify({

            message: item?.message || '',

            type: 'error',

            timeout: 4000,

            arr: this.configNotifications

          });

        });

      }

    },



    refreshFields(version) {

      let turbines = version.layout_turbines;



      if (turbines.length === 0) {

        version.layout_turbines = EMPTY_LAYOUTS_DATA(20);

      }



      this.layoutVersionId = version.id;

      this.name = version?.name || '';

      this.createdAt = version?.createdAt || '';

      this.createdBy = version?.sso || '';

      this.originalEpsg = this.epsgCodeItems.find(item => item.code === Number(version?.original_epsg || '4326'));

      this.comment = version?.comment || '';



      this.objects = version.layout_turbines.map((turbine, index) => this.normalizeLayoutRow(turbine, index));



      this.isEditTurbinesEnabled = false;

      this.reload++;

    },



    setEPSGNames({ code = '', name = '' }) {

      return `${code}: ${name}`;

    },



    showDeleteLayoutDialog() {

      this.isDeleteLayoutDialogVisible = true;

    },



    async turbinesActionHandler() {

      if (this.isEditTurbinesEnabled) {

        this.loadingActionButton = true;



        try {

          const isEpsgChanged =

            this.lastVersion?.original_epsg !== null && (this.lastVersion?.original_epsg || '') !== String(this.originalEpsg.code);



          const areObjectsChanged =

            this.lastVersion.layout_turbines

              .map(item => {

                const { label, park, original_x, original_y, hub_height, model, rotor_diameter, neighboring } = item;

                return {

                  label,

                  park: this.normalizeTextField(park),

                  original_x,

                  original_y,

                  hub_height,

                  model: this.normalizeTextField(model),

                  rotor_diameter: rotor_diameter !== '' && rotor_diameter != null ? parseFloat(rotor_diameter) : null,

                  neighboring: ['1', 1, true, 'true'].includes(neighboring)

                };

              })

              .filter(item => item.label !== '' && item.original_x !== '' && item.original_y !== '' && item.hub_height !== '')

              .map(item => JSON.stringify(item))

              .join(',') !==

            this.objects

              .map(item => {

                const { label, park, original_x, original_y, hub_height, model, rotor_diameter, neighboring } = item;

                return {

                  label,

                  park: this.normalizeTextField(park),

                  original_x,

                  original_y,

                  hub_height,

                  model: this.normalizeTextField(model),

                  rotor_diameter: rotor_diameter !== '' && rotor_diameter != null ? parseFloat(rotor_diameter) : null,

                  neighboring: ['1', 1, true, 'true'].includes(neighboring)

                };

              })

              .filter(item => item.label !== '' && item.original_x !== '' && item.original_y !== '' && item.hub_height !== '')

              .map(item => JSON.stringify(item))

              .join(',');



          if (areObjectsChanged || isEpsgChanged) {

            const editParams = Object.assign(

              { original_epsg: this.originalEpsg.code },

              {

                turbines: this.objects

                  .filter(item => item.label !== '' && item.original_x !== '' && item.original_y !== '' && item.hub_height !== '')

                  .map(item => {

                    const { label, park, original_x, original_y, hub_height, model, rotor_diameter, neighboring } = item;

                    return {

                      label,

                      park: this.normalizeTextField(park),

                      original_x,

                      original_y,

                      hub_height,

                      model: this.normalizeTextField(model),

                      rotor_diameter: rotor_diameter !== '' && rotor_diameter != null ? parseFloat(rotor_diameter) : null,

                      neighboring: ['1', 1, true, 'true'].includes(neighboring)

                    };

                  })

              }

            );



            await this.$apiService.editLayoutTurbines(this.layoutVersionId, editParams);

          }



          this.notify({

            message: this.i18n[areObjectsChanged || isEpsgChanged ? 'layoutUpdatedSuccessfully' : 'noChangesDetected'],

            type: 'success',

            timeout: 3500,

            arr: this.configNotifications

          });



          if (areObjectsChanged || isEpsgChanged) {

            await this.updateLayoutsInfo();

          }

        } catch (err) {

          const messages = Array.isArray(err.user_message) ? err : [err.user_message];



          messages.forEach(message =>

            this.notify({

              message,

              type: 'error',

              timeout: 3500,

              arr: this.configNotifications

            })

          );

        } finally {

          this.loadingActionButton = false;

        }

      }



      this.isEditTurbinesEnabled = !this.isEditTurbinesEnabled;

      this.reload++;

    },



    async updateLayoutsInfo() {

      await this.getLatestLayoutsVersionsByProjectId(this.projectId);

    },



    goBackAction() {

      if (this.isEditTurbinesEnabled || this.areChangesInLayout) {

        this.showModalLeavePage = true;

      } else {

        this.goBackProjectPage();

      }

    },



    goBackProjectPage() {

      this.$router.push({

        name: 'map-project-detail-max4',

        params: { projectIdx: this.projectId }

      });

    },



    validateObjects(value) {

      this.configNotifications = this.configNotifications.filter(n => n.type !== 'warning');



      const cleanedData = value.filter(item => {

        const { label, original_x, original_y, hub_height } = item;

        return [label, original_x, original_y, hub_height].some(v => Boolean(v));

      });



      const toKey = item =>

        JSON.stringify({

          label: item.label,

          park: item.park,

          original_x: item.original_x,

          original_y: item.original_y,

          hub_height: item.hub_height,

          model: item.model,

          rotor_diameter: item.rotor_diameter,

          neighboring: item.neighboring

        }).toLowerCase();



      const noRepeatedData = cleanedData.every(

        (item, index, array) => !array.some((itemInside, innerIndex) => innerIndex !== index && toKey(itemInside) === toKey(item))

      );



      const mandatoryFieldsValid = cleanedData.every(

        row =>

          row.label !== '' &&

          row.label != null &&

          row.original_x !== '' &&

          row.original_x != null &&

          row.original_y !== '' &&

          row.original_y != null &&

          row.hub_height !== '' &&

          row.hub_height != null

      );



      const cellTypesValid = cleanedData.every(

        row =>

          !isNaN(row.original_x) &&

          this.longitudeValidator(row.original_x) &&

          !isNaN(row.original_y) && this.latitudeValidator(row.original_y) &&

          !isNaN(row.hub_height) && this.heightValidator(row.hub_height) &&

          this.booleanValidator(row.neighboring) &&

          (row.rotor_diameter === '' || !isNaN(row.rotor_diameter))

      );



      const labelsValid = cleanedData.every(row => this.labelValidator(row.label));



      const notifications = [

        !noRepeatedData && this.i18n.someRowsAreDuplicated,

        !mandatoryFieldsValid && this.i18n.turbineDataRequiredInAllRows,

        !cellTypesValid && this.i18n.someEastingNorthingOrHubHeightFieldsFormatAreNotValid,

        !labelsValid && this.$t('generic.someLabelsNotValid', { max: 32 })

      ].filter(message => message);



      notifications.forEach(message =>

        this.notify({

          message,

          type: 'warning',

          timeout: 3500,

          arr: this.configNotifications

        })

      );



      this.isValidTurbinesData = noRepeatedData && mandatoryFieldsValid && cellTypesValid;

    },



    updateCell({ row, header, newValue }) {

      const rowIndex = row - 1;

      if (rowIndex < 0 || rowIndex >= this.objects.length) return;



      const numericFields = ['original_x', 'original_y', 'hub_height', 'rotor_diameter'];

      const textFields = ['park', 'model', 'label'];



      let normalized = newValue ?? '';



      if (numericFields.includes(header)) {

        normalized = normalized !== '' && normalized !== null ? parseFloat(normalized) : '';

      } else if (header === 'neighboring') {

        normalized = typeof normalized === 'string' ? normalized.trim() : normalized;

      } else if (textFields.includes(header)) {

        normalized = this.normalizeTextField(normalized);

      }



      this.objects[rowIndex][header] = normalized;

    },



    updateData(data) {

      this.objects = data.map((row, index) => ({

        ...this.normalizeLayoutRow(row, index),

        original_x: row.original_x !== '' && row.original_x !== null ? parseFloat(row.original_x) : row.original_x,

        original_y: row.original_y !== '' && row.original_y !== null ? parseFloat(row.original_y) : row.original_y,

        hub_height: row.hub_height !== '' && row.hub_height !== null ? parseFloat(row.hub_height) : row.hub_height,

        rotor_diameter: row.rotor_diameter !== '' && row.rotor_diameter !== null ? parseFloat(row.rotor_diameter) : '',

        neighboring: typeof row.neighboring === 'string' ? row.neighboring.trim() : row.neighboring

      }));

    },



    onPaste(event) {},



    async updateTagsOnLayout() {

      try {

        this.configNotifications = [];

        const params = { tags: this.selectedTags.map(tag => tag.value) };

        await this.$apiService.updateTagsLayout(this.layoutVersionId, params);



        this.notify({

          message: 'Tags updated successfully',

          timeout: 4000,

          arr: this.configNotifications,

          type: 'success'

        });

      } catch (error) {

        this.notify({

          message: error.user_message || 'Error updating the timeseries tags',

          timeout: 4000,

          arr: this.configNotifications,

          type: 'error'

        });

      }

    },



    async fetchTagOptions() {

      try {

        const response = await this.$apiService.getTagsByType('layout');

        this.tagOptions = (response || []).map(tag => ({

          text: tag.name,

          value: tag.name,

          color: tag.color,

          id: tag.id,

          type: tag.type

        }));

      } catch (error) {

        this.notify({

          message: 'Error fetching tags',

          type: 'error',

          timeout: 3500,

          arr: this.configNotifications

        });

      }

    }

  }

};

</script>



<style>

.apply-layout-loader {

  top: 600px;

  position: fixed;

  width: 110vw;

  text-align: center;

  left: 0;

  right: 0;

  margin: 0 auto;

}

</style>

