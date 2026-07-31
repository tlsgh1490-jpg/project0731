/**
 * Static Legacy Keeper site entry for the hosting runtime.
 * The ASSETS binding serves the validated HTML, CSS, JavaScript, and data files.
 */
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
