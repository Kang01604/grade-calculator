# Runtime image for the CI artifact.
# The CD job extracts react-app-<N>.tar.gz (this Dockerfile + the dist/ folder)
# and runs docker build in that folder, so the React source is never rebuilt in CD.
FROM nginx:stable-alpine

# dist/ is the production build made by `npm run build` in the CI Build stage
COPY dist/ /usr/share/nginx/html/

# Docker marks the container "healthy" once nginx serves the page,
# and "unhealthy" after 3 failed checks in a row
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

EXPOSE 80
