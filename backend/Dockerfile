# ─── Стадия 1: зависимости и тесты ───────────────────────────────────────────
FROM node:20-alpine AS test

WORKDIR /app

# Устанавливаем все зависимости (включая devDependencies)
COPY package.json .
RUN npm install

COPY src ./src

# Запускаем тесты — сборка упадёт, если тесты не пройдут
RUN npm test

# ─── Стадия 2: продакшн-образ (без временных файлов и devDependencies) ───────
FROM node:20-alpine AS production

WORKDIR /app

COPY package.json .
RUN npm install --omit=dev

# Копируем только исходники (без node_modules от test-стадии)
COPY src ./src

EXPOSE 5000

CMD ["node", "src/index.js"]
