# Image the Jenkins pipeline runs the E2E tests in (see Jenkinsfile).
# The tag must match @playwright/test in e2e-playwright/package-lock.json, so the browsers match.
FROM mcr.microsoft.com/playwright:v1.64.0-noble

# Java: Allure needs it to build the report (global-teardown.ts)
# Python: serves the React production build on CI (playwright.config.ts)
RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jre-headless python3 \
    && rm -rf /var/lib/apt/lists/*
