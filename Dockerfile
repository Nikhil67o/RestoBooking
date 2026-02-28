FROM node:18
WORKDIR /usr/src/app

# Dependencies copy aur install karein
COPY package*.json ./
RUN npm install

# Baaki code copy karein
COPY . .

EXPOSE 3000
# Hum 'wait-for-it' script ya simple start command use karenge
CMD ["node", "app.js"]