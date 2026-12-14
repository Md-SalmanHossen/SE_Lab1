# Dockerfile — FixPulse BD backend
# Two stages: "build" compiles TypeScript, "runtime" runs the compiled JavaScript.

# ---------- Stage 1: build ----------
FROM node:26-slim AS build
WORKDIR /app

# prisma.config.ts reads DATABASE_URL. `prisma generate` does not connect to the database,
# but the variable must exist, so we give a harmless placeholder for the build only.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"

# Copy only dependency files first → Docker caches this layer until they change.
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci                     # also runs "postinstall": prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build              # tsc → dist/

# ---------- Stage 2: runtime ----------
FROM node:26-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# We keep the full node_modules because the Prisma CLI (a dev dependency)
# is needed to run "prisma migrate deploy" when the container starts.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/src/generated ./src/generated
COPY package.json prisma.config.ts ./
COPY prisma ./prisma

# Run as the non-root "node" user that the official image provides.
USER node
EXPOSE 5000

# Apply pending migrations, then start the API.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
