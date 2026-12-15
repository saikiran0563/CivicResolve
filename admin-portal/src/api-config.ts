// Dev server and packaged cloud frontend use different API origins.
export const API = window.location.pathname.startsWith('/admin/') ? '/api' : 'http://localhost:3000/api';
