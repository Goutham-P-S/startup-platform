FROM node:20-alpine

WORKDIR /app

COPY package.json tsconfig.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

# Generate Prisma Client
RUN npx prisma generate

RUN npm run build

EXPOSE 4000

CMD ["npm", "start"]
