# syntax=docker/dockerfile:1

# ==============================================================================
# Stage 1: Build the React + TypeScript + Vite SPA
# ==============================================================================
FROM node:22.16.0-alpine AS builder

WORKDIR /app

# Install dependencies cleanly using lockfile
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Copy application source
COPY . .

# Vite embeds VITE_* environment variables at build time.
# Render automatically passes environment variables matching ARG names during Docker builds.
ARG VITE_USE_MOCK_AUTH=true
ARG VITE_API_BASE_URL=http://localhost:8080/api
ENV VITE_USE_MOCK_AUTH=${VITE_USE_MOCK_AUTH}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

# Type-check and build production bundle into /app/dist
RUN npm run build

# ==============================================================================
# Stage 2: Serve static bundle via Nginx (Render Web Service compatible)
# ==============================================================================
FROM nginx:1.27-alpine AS runner

# Render injects PORT at runtime (defaulting to 10000); Nginx envsubst replaces ${PORT}
# in /etc/nginx/templates/default.conf.template -> /etc/nginx/conf.d/default.conf
ENV PORT=10000
ENV NGINX_ENVSUBST_FILTER=^PORT$

# Copy Nginx SPA template and compiled static assets
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]

