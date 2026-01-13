#!/bin/bash
set -e

WILDFLY_HOME=${WILDFLY_HOME:-/opt/jboss/wildfly}

# Start WildFly in background to allow CLI configuration
${WILDFLY_HOME}/bin/standalone.sh -b 0.0.0.0 &

# Wait until the server is running
until ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command=':read-attribute(name=server-state)' | grep -q running; do
	echo "Waiting for WildFly to start..."
	sleep 2
done

# Configure JDBC driver and datasource (only if they don't exist)
# Check if MySQL driver exists
if ! ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command="/subsystem=datasources/jdbc-driver=mysql:read-resource" &>/dev/null; then
  echo "Adding MySQL JDBC driver..."
  ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command="/subsystem=datasources/jdbc-driver=mysql:add(driver-name=mysql,driver-module-name=com.mysql,driver-class-name=com.mysql.cj.jdbc.Driver)"
else
  echo "MySQL JDBC driver already exists, skipping..."
fi

# Check if MySqlDS datasource exists
if ! ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command="/subsystem=datasources/data-source=MySqlDS:read-resource" &>/dev/null; then
  echo "Adding MySqlDS datasource..."
  ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command="data-source add --name=MySqlDS --jndi-name=java:/jboss/datasources/MySqlDS --driver-name=mysql --connection-url=jdbc:mysql://${DB_HOST}:${DB_PORT}/${DB_NAME} --user-name=${DB_USER} --password=${DB_PASSWORD} --use-java-context=true --enabled=true"
  
  # Reload to apply changes
  ${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command=':reload'
else
  echo "MySqlDS datasource already exists, skipping..."
fi

# Stop the background server
${WILDFLY_HOME}/bin/jboss-cli.sh --connect --command='shutdown'

# Start WildFly in foreground, bound to all interfaces
exec ${WILDFLY_HOME}/bin/standalone.sh -b 0.0.0.0
