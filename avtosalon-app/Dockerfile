FROM node:22-alpine

WORKDIR /avtosalon-app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

CMD ["npm", "start"]
