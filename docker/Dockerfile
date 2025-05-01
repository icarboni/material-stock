FROM node:23.10-alpine

# Create app dir
WORKDIR /app

# Copy required files
COPY ../package.json ./
COPY ../package-lock.json ./
COPY docker/entrypoint.sh ./
COPY ../tsconfig.json ./
COPY ../vite.config.ts ./
COPY ../react-router.config.ts ./
COPY ../.env .env

# Copy src files
COPY ../app app/

# Install app dependencies
RUN npm install --include=dev

# Build app
RUN node --run build

# Start app
EXPOSE 3000
ENTRYPOINT [ "/app/entrypoint.sh" ]