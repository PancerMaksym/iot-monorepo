FROM node:20-alpine

WORKDIR /db

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build db-service
CMD ["node", "dist/apps/db-service/main.js"]