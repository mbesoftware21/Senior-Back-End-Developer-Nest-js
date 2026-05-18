FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build orders

EXPOSE 3000
CMD ["npm", "run", "start:prod:orders"]
