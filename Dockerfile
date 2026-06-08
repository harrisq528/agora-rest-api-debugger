FROM node:22-bookworm-slim

WORKDIR /app
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json ./
COPY apps/portal/package.json apps/portal/package.json

RUN pnpm install --frozen-lockfile --prod=false

COPY apps ./apps

RUN pnpm build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["pnpm", "start"]
