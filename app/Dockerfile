FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Lint and test inside the build, then drop devDependencies before copying.
RUN npm run lint && npm test && npm prune --omit=dev

# "nonroot" runs as UID 65532, which the Kubernetes manifest requires
# (runAsNonRoot: true). The default distroless tag runs as root.
FROM gcr.io/distroless/nodejs24-debian12:nonroot
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/src ./src
ENV NODE_ENV=production \
    PORT=3000
EXPOSE 3000
CMD ["src/index.js"]
