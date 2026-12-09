FROM node:26-alpine

RUN apk add --no-cache bash git libc6-compat libstdc++ python3 py3-pip \
    && npm install --global pnpm@12

USER node
