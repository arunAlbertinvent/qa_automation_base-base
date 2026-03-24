export const getCommonHeaders = (jwt) => ({
  accept: 'application/json',
  'content-type': 'application/json',
  authorization: `Bearer ${jwt}`,
  origin: 'https://staging.albertinventdev.com',
  referer: 'https://staging.albertinventdev.com/mfe/wcalbert/project-management-wc/index.html',
  'x-alb-language': 'en',
  'x-app-version': '""'
});
