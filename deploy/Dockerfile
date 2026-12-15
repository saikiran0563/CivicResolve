FROM node:22-alpine AS build
WORKDIR /build
COPY citizen-portal/package.json citizen/package.json
COPY citizen-portal/ citizen/
RUN cd citizen && npm install && VITE_API_URL=/api npm run build -- --base=/citizen/
COPY admin-portal/package.json admin/package.json
COPY admin-portal/ admin/
RUN cd admin && npm install && npm run build -- --base-href /admin/
COPY mobile-app/package.json worker/package.json
COPY mobile-app/ worker/
RUN cd worker && npm install && VITE_API_URL=/api npm run build -- --base=/worker/

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY deploy/index.html /srv/index.html
COPY --from=build /build/citizen/dist/ /srv/citizen/
COPY --from=build /build/admin/dist/admin/browser/ /srv/admin/
COPY --from=build /build/worker/dist/ /srv/worker/
