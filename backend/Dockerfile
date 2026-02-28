FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev && npm install tsx

COPY . .

EXPOSE 3000

CMD ["npx", "tsx", "./src/index.ts"]
