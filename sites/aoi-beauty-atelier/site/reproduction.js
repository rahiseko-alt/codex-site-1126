(() => {
  const get = window.fetch.bind(window);
  window.fetch = (resource, options) => {
    const method = (options?.method || (resource instanceof Request && resource.method) || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') return Promise.resolve(new Response(null,{status:405}));
    return get(resource,options);
  };
})();
