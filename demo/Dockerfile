## Build the WAR and run on WildFly with MySQL datasource

# 1) Build stage
FROM maven:3.9.8-eclipse-temurin-17 AS builder
WORKDIR /project

# Copy pom and sources
COPY pom.xml ./
COPY src ./src

# Build the WAR (skip tests for speed)
RUN mvn -q -DskipTests package

# 2) Runtime stage (WildFly Jakarta EE 10, Java 17)
FROM quay.io/wildfly/wildfly:latest AS runtime
ENV WILDFLY_HOME=/opt/jboss/wildfly \
    DB_HOST=mysql \
    DB_PORT=3306 \
    DB_NAME=biblio \
    DB_USER=biblio \
    DB_PASSWORD=biblio

USER root

# Create MySQL module folder and download driver
RUN mkdir -p $WILDFLY_HOME/modules/system/layers/base/com/mysql/main && \
    curl -L -o $WILDFLY_HOME/modules/system/layers/base/com/mysql/main/mysql-connector-j.jar \
      https://repo1.maven.org/maven2/com/mysql/mysql-connector-j/8.4.0/mysql-connector-j-8.4.0.jar

# Add module.xml for MySQL driver
COPY docker/module.xml $WILDFLY_HOME/modules/system/layers/base/com/mysql/main/module.xml

# Copy built WAR into deployments folder as ROOT to deploy at '/'
COPY --from=builder /project/target/BackendLib-1.0-SNAPSHOT.war $WILDFLY_HOME/standalone/deployments/ROOT.war

# Add entrypoint script to configure datasource and start server
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Create upload directory with proper permissions for jboss user
RUN mkdir -p /app/uploads && chown -R jboss:jboss /app

USER jboss
EXPOSE 8080
ENTRYPOINT ["/entrypoint.sh"]
