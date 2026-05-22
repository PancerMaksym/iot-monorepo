FROM node:20-alpine

WORKDIR /tcp

RUN apk add --no-cache ffmpeg bash

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build tcp-ingest

CMD ["node", "dist/apps/tcp-ingest/main.js"]