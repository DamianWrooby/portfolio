# Node 24 LTS: firebase 13 requires >=24.12 (Gatsby 5 needs >=18,
# @testing-library/jest-dom 8 needs >=22). Kept in step with .nvmrc and
# package.json engines.
FROM node:24-alpine AS builder

WORKDIR /app

# Copy into the workdir, not into /. The previous `COPY package*.json /.`
# left /app without a manifest, so the install below silently did nothing.
COPY package.json package-lock.json ./
# npm ci installs exactly the lockfile, and fails loudly if the two disagree.
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
EXPOSE 80
COPY --from=builder /app/public /usr/share/nginx/html
