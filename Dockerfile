# Use official Node.js image

# Stage 1: Build frontend
FROM node:22.21.1-slim AS frontend-build
WORKDIR /app
RUN corepack enable && yarn set version 4.12.0
COPY package.json yarn.lock .yarnrc.yml .yarn/ ./
RUN mkdir -p .yarn/releases
COPY .yarn/releases/yarn-4.12.0.cjs ./.yarn/releases/yarn-4.12.0.cjs
RUN yarn install --immutable --production=false
COPY frontend ./frontend
RUN cd frontend && yarn build

# Stage 2: Build backend and serve frontend
FROM node:22.21.1-slim
WORKDIR /app
RUN corepack enable && yarn set version 4.12.0
COPY package.json yarn.lock .yarnrc.yml .yarn/ ./
RUN mkdir -p .yarn/releases
COPY .yarn/releases/yarn-4.12.0.cjs ./.yarn/releases/yarn-4.12.0.cjs
RUN yarn install --immutable --production=false
COPY backend ./backend
COPY --from=frontend-build /app/frontend/build ./backend/public

# Environment variables (example, override at runtime or in platform settings)
ENV NODE_ENV=production
# Add more ENV lines as needed, e.g.:
# ENV DB_URL=your_db_url
# ENV JWT_SECRET=your_secret

EXPOSE 5000
CMD ["yarn", "workspace", "backend", "start"]
