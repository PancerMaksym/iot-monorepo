FROM node:20-alpine

WORKDIR /auth

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN yarn build auth-service
CMD ["node", "dist/apps/auth-service/main.js"]
