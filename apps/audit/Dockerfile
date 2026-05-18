FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build audit

EXPOSE 3001
EXPOSE 3002
CMD ["npm", "run", "start:prod:audit"]
