# Public deployment image: serve the built app, not Vite's development server.
# Provider API middleware is installed by Vite's preview server; development
# middleware, source transforms and HMR are not exposed to public visitors.
FROM node:24.22.2-slim

WORKDIR /app

ENV PUPPETEER_SKIP_DOWNLOAD=1
ENV HOST=0.0.0.0
ENV PORT=10000
ENV GEV_PUBLIC_DEPLOYMENT=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build once during image creation. Runtime serves only dist/ plus the
# explicitly registered provider API middleware.
RUN npm run build

EXPOSE 10000
CMD ["node", "scripts/render-start.mjs"]
