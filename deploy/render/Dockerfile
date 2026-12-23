# ACMS on Render (docs/deployment.md, section 11): the web app and the API in ONE container, because Render's free
# plan gives one small server with one public port. Build from the project root:
#   docker build -f deploy/render/Dockerfile -t acms-render .
# Nothing secret is copied into the image; the settings arrive when the container starts.

# ---------- 1. The web app ----------
FROM node:24-slim AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---------- 2. The API ----------
FROM eclipse-temurin:25-jdk AS api
WORKDIR /build
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -B -q package -DskipTests \
 && java -Djarmode=tools -jar target/*.jar extract --destination target/extracted \
 && mv target/extracted/*.jar target/extracted/app.jar

# ---------- 3. Run both ----------
FROM eclipse-temurin:25-jre
RUN groupadd --system acms && useradd --system --gid acms --no-create-home acms
COPY --from=caddy:2-alpine /usr/bin/caddy /usr/bin/caddy
COPY --from=web /web/dist /srv
WORKDIR /app
COPY --from=api /build/target/extracted/ ./
COPY deploy/render/Caddyfile deploy/render/java.options deploy/render/start.sh ./
# Git on Windows may have given the script Windows line endings; Linux needs its own.
RUN sed -i 's/\r$//' start.sh java.options

# Less work at start: the API documentation is not reachable online anyway (Caddy forwards only /api), and each
# repository is prepared when it is first used.
ENV SPRINGDOC_APIDOCS_ENABLED=false SPRINGDOC_SWAGGERUI_ENABLED=false SPRING_DATA_JPA_REPOSITORIES_BOOTSTRAPMODE=lazy

# A Java start-up cache. The API is started once here, without a database, and Java writes down which classes it
# loaded. On the live site it reads that file and is ready much sooner, which matters because the free server sleeps. The values below exist only during this step.
RUN DB_HOST=none DB_PORT=5432 DB_NAME=none DB_USERNAME=none DB_PASSWORD=none \
    ACMS_JWT_SECRET=used-only-while-the-image-is-built-0000 \
    java @java.options -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh \
      -Dspring.flyway.enabled=false -Dspring.jpa.hibernate.ddl-auto=none \
      -Dspring.datasource.hikari.initialization-fail-timeout=-1 \
      -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
      -Dspring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
      -jar app.jar \
 && test -s app.aot

USER acms
CMD ["bash", "start.sh"]
