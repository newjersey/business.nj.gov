FROM node:26-bookworm AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME/bin:$PATH"
COPY package.json /tmp/pnpm-package.json
RUN curl -fsSL https://get.pnpm.io/install.sh -o /tmp/install-pnpm.sh \
  && PNPM_VERSION="$(node -p 'require("/tmp/pnpm-package.json").packageManager.split("@")[1].split("+")[0]')" \
    PNPM_NO_MODIFY_PATH=1 SHELL=/bin/sh sh /tmp/install-pnpm.sh \
  && rm /tmp/install-pnpm.sh /tmp/pnpm-package.json

RUN  apt-get update && \
            apt-get install -y default-jre

WORKDIR /workspace


COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

COPY packages/navigator-backend/package.json ./packages/navigator-backend/
COPY packages/infrastructure/package.json ./packages/infrastructure/
COPY packages/email-templates/package.json ./packages/email-templates/
COPY packages/content/package.json ./packages/content/
COPY packages/content-types/package.json ./packages/content-types/
COPY packages/static-site/package.json ./packages/static-site/
COPY packages/shared/package.json ./packages/shared/
COPY packages/navigator-frontend/package.json ./packages/navigator-frontend/

RUN pnpm --filter @businessnjgov/navigator-backend... install --frozen-lockfile --network-concurrency=4 --child-concurrency=2

CMD ["pnpm", "run", "start:wiremock"]
