FROM node:20-alpine

WORKDIR /api

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build api-service
CMD ["node", "dist/apps/api-service/main.js"]
