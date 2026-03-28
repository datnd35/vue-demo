import RestInterface from '@interfaces/restInterface';

import Helpers from '@/plugins/helpers';



const apiCall = ({ url, verb, params = {}, config = {} }) =>

  new Promise(async (res, rej) => {

    try {

      const result = await RestInterface[verb](url, params, config);

      res(result);

    } catch (err) {

      rej(err);

    }

  });



const configParams = {

  getDataFromURL: (taskId, params = {}) => ({

    url: `/maxspire/tasks/${taskId}/download_results`,

    verb: 'post',

    params

  }),

  getBlob: (taskId, params = {}) => ({

    url: `/maxspire/tasks/${taskId}/download_results`,

    verb: 'post',

    params: { ...params },

    config: { responseType: 'blob' }

  }),

  getProjects: () => ({

    url: '/projects',

    verb: 'get'

  }),

  getLastAccessedProjects: () => ({

    url: '/projects/last_accessed_projects',

    verb: 'get'

  }),

  getProjectById: projectId => ({

    url: `/projects/${projectId}`,

    verb: 'get'

  }),

  launchedTask: (params, config) => ({

    url: '/maxspire/tasks/launch',

    verb: 'post',

    params,

    config

  })

};



const getProjects = () =>

  new Promise(async (res, rej) => {

    try {

      const result = await apiCall(configParams.getProjects());

      res(result);

    } catch (err) {

      rej(err);

    }

  });



const getLastProjects = () =>

  new Promise(async (res, rej) => {

    try {

      const result = await apiCall(configParams.getLastAccessedProjects());

      res(result);

    } catch (err) {

      rej(err);

    }

  });



const UNNAMED = 'Unnamed';



const SUCCESS = 0;

// ----------------------------------------------------------------



export const getDataFromURL = (taskId, params = {}) =>

  new Promise(async (res, rej) => {

    try {

      const result = await apiCall(configParams.getDataFromURL(taskId, params));

      res(result);

    } catch (err) {

      rej(err);

    }

  });



export const getBlob = (taskId, params = {}) =>

  new Promise(async (res, rej) => {

    try {

      const result = await apiCall(configParams.getBlob(taskId, params));

      res(result);

    } catch (err) {

      rej(err);

    }

  });



export const getProjectById = projectId =>

  new Promise(async (res, rej) => {

    try {

      const result = await apiCall(configParams.getProjectById(projectId));

      res(result);

    } catch (err) {

      rej(err);

    }

  });



export const launchedTask = ({ lat, lon, x, y, num_sectors, projectId, type = 'prod', startDate, endDate }) =>

  new Promise(async (res, rej) => {

    try {

      const params = {

        params: {

          c: {

            lat,

            lon

          },

          grid_size: {

            x,

            y

          }

        },

        projectId,

        num_sectors,

        type

      };

      const config = {

        params: {

          start_date: startDate,

          end_date: endDate

        }

      };

      const result = await apiCall(configParams.launchedTask(params, config));

      res(result);

    } catch (err) {

      rej(err);

    }

  });



export const getFile = ({ response = {}, name, height, type = 'wrg' }) => {

  try {

    let blob;

    const fileName = `${name}.${type}`;

    const fileType = type === 'zip' ? 'application/zip' : response?.type ?? '';

    if (type !== 'zip') blob = new Blob([response ?? ''], { type: fileType });

    const link = document.createElement('a');

    link.href = window.URL.createObjectURL(type !== 'zip' ? blob : response);

    link.download = fileName;

    link.click();

    window.URL.revokeObjectURL(link.href);

    link.remove();

  } catch (err) {

    throw err;

  }

};



export const configErrorsInNotify = payload => {

  let config = null;

  let error = payload?.error;

  let message = [];

  if (payload?.user_message) {

    if (typeof payload.user_message === 'string') {

      error = payload?.user_message || payload?.user_message?.error || '';

      config = {

        message: error?.toUpperCase?.() || '',

        type: 'error'

      };

    } else {

      error = payload?.error || payload?.user_message?.error || payload?.user_message?.message || 'An error occurred';

      if (typeof payload.user_message.message === 'string') {

        config = {

          message: error?.toUpperCase?.() || '',

          type: 'error'

        };

      } else {

        message = [...(payload?.user_message?.message || [])];

        if (message.length) {

          config = message.map(item => ({

            message: `${error?.toUpperCase?.() || ''}: ${item?.msg || ''}`,

            type: 'error'

          }));

        } else {

          config = {

            message: error?.toUpperCase?.() || '',

            type: 'error'

          };

        }

      }

    }

  } else {

    throw payload;

  }

  return { config, error };

};



export const getAllProjects = async () => {

  const projects = await getProjects();

  for (let [index] of projects.entries()) {

    const name = projects[index].name ?? UNNAMED;

    Object.assign(projects[index], {

      name,

      lat: projects[index].lat,

      lng: projects[index].lng

    });

  }

  return [...projects];

};



export const getLastAccessedProjects = async () => {

  const projects = await getLastProjects();

  for (let [index] of projects.entries()) {

    const name = projects[index].name ?? UNNAMED;

    Object.assign(projects[index], {

      name,

      lat: projects[index].lat,

      lng: projects[index].lng

    });

  }

  return [...projects];

};



export const isSuccess = status => status === SUCCESS;



export const infoWithUnits = (info, unit) => {

  const number = isNaN(info) ? info : info.toFixed(3);

  return !Boolean(unit) || unit === '-' ? number : `${number} ${unit}`;

};



export const formatUTMCoords = (coord, epsgCode) => {

  if (epsgCode == 4326) {

    return parseFloat(coord);

  }

  return Math.round(coord * 10) / 10;

};



export const EMPTY_LAYOUTS_DATA = number =>

  new Array(number).fill(0).map(() => ({ label: '', original_x: 0, original_y: 0, lat: '', lng: '', hub_height: 0, neighboring: 0 }));



export const getTableData = item =>

  Array(item.main_stats)

    .concat(item.turbulence_stats)

    .concat(item.additional_stats)

    .reduce((acc, current) => {

      const exists = acc.find(payload => payload.channel === current.channel);

      const elementToPush = acc.length === 0 || !exists;

      elementToPush && acc.push(current);

      return acc;

    }, []);



export const getColor = number => Helpers.ts.getColorCrossAvail(number);



export const routerGoToPage = ({ router, name = '', params = null, event = null }) => {

  const isNewTabAction = event?.ctrlKey || event?.button === 1;

  if (isNewTabAction) {

    const newTab = router.resolve(Object.assign({ name }, Boolean(params) && { params }));

    window.open(newTab.href);

  } else {

    router.securePush(Object.assign({ name }, Boolean(params) && { params }));

  }

};

