FROM node:20-bookworm

WORKDIR /ml

RUN apt-get update && apt-get install -y ffmpeg bash

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build ml-service

CMD ["node", "dist/apps/ml-service/main.js"]