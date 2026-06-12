FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY data ./data
COPY README.md PRD.md TESTING.md AGENTS.md ./

RUN mkdir -p /app/data/backups \
  && touch /app/data/audit.log \
  && chown -R node:node /app

USER node

CMD ["npm", "start"]
