## Build and run Angular SSR app

# 1) Build stage
FROM node:20-slim AS build
WORKDIR /app

# Install dependencies first (better caching)
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund --legacy-peer-deps

# Copy source and build
COPY . .
RUN npm run build

# 2) Runtime stage
FROM node:20-slim AS runtime
ENV NODE_ENV=production \
    PORT=4000 \
    API_URL=http://backend:8080
WORKDIR /app

# Only copy built artifacts and needed files
COPY --from=build /app/dist ./dist
COPY package.json ./package.json

# Install only production dependencies for runtime
RUN npm install --omit=dev --no-audit --no-fund --legacy-peer-deps

EXPOSE 4000
CMD ["node", "dist/biblioApp/server/server.mjs"]
