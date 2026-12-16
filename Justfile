# hermes-subscriptions — contributor tasks

setup:
    python -m pip install -e ".[dev]"
    npm ci

build:
    npm run build

build-check:
    npm run build:check

test-py:
    python -m pytest -q

test-js:
    npm test

test-js-coverage:
    npm run test:coverage

test: test-py test-js

lint:
    ruff check .
    npm run lint

fmt:
    ruff format .
    npm run format

i18n:
    npm run i18n:check

preview:
    npm run preview

ci: build-check lint i18n test
