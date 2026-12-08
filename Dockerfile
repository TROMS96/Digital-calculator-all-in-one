
# Stage 1: Build the actual Lex & Yacc calculator
FROM debian:bookworm-slim AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libc6-dev flex bison make \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /build

COPY Makefile ./
COPY src ./src

RUN make calculator

RUN install -D -m 755 calculator /out/calculator

# Stage 2: Run the API
FROM node:22-bookworm-slim

WORKDIR /app

COPY --from=builder /out/calculator /app/calculator
COPY backend/server.js /app/server.js

ENV NODE_ENV=production

EXPOSE 10000

CMD ["node", "server.js"]
