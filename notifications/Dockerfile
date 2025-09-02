FROM node:current-alpine3.17

WORKDIR /app

COPY . /app

RUN npm i
RUN npm install typescript -g
RUN npm run build

CMD ["npm", "run", "start:prod"]

EXPOSE 3000