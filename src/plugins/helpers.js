// Helpers plugin
const Helpers = {
  ts: {
    getColorCrossAvail(number) {
      // Color mapping for availability cross
      const colors = {
        0: '#ff0000', // red
        1: '#ffff00', // yellow
        2: '#00ff00'  // green
      };
      return colors[number] || '#999999';
    }
  },
  errors: {
    configInNotify(err) {
      // Error configuration for notifications
      return {
        config: {
          type: 'error',
          message: err?.message || 'An error occurred',
          duration: 5000
        }
      };
    }
  }
};

export default Helpers;
