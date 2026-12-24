# AAROVYA integrated Java backend

This Java 21 Spring Boot project combines the three backend modules. The main class is `com.aarovya.AarovyaApplication`. PostgreSQL stores the application data, and Flyway applies the bundled database migrations on startup.

## Run in Eclipse

1. Extract this ZIP. In Eclipse, use **File → Import → Maven → Existing Maven Projects**, then select the extracted directory containing `pom.xml`.
2. Select Java 21 for the project and its launch configuration.
3. In **Run → Run Configurations**, select or create a Java application launch for `com.aarovya.AarovyaApplication`. In **Environment**, configure the variables below, or reuse the values from your working AAROVYA launch.
4. Run the application. Look for `Started AarovyaApplication` in the Eclipse console. With the default port, open `http://localhost:8080/api/v1/doctors` for a public smoke check.

| Variable | Value |
|---|---|
| `AAROVYA_DB_URL` | Your PostgreSQL JDBC URL, such as `jdbc:postgresql://localhost:5432/aarovya_integrated` |
| `AAROVYA_DB_USERNAME` | Your PostgreSQL application login |
| `AAROVYA_DB_PASSWORD` | That login's password |
| `AAROVYA_JWT_SECRET` | A Base64-encoded random signing key of at least 32 bytes. Reuse the configured key when preserving active sessions. |
| `SERVER_PORT` | Optional. Defaults to `8080`. Use your working port if it differs. |
| `AAROVYA_STORAGE_ROOT` | Private storage location. Preserve the configured directory when using a database with existing files. |

Keep your existing SMTP variables for verification and MFA, scanner settings for file uploads, and payment settings for payment tests. For a fresh database, give the Java login migration privileges. The SQL export in `database/` is a reference. The bundled Flyway migrations set up a fresh database automatically.

## Run the packaged build

Set the same environment variables in the shell, then run:

```powershell
java -jar aarovya-backend.jar
```

From the directory containing `pom.xml`, use `.\mvnw.cmd test` to run regressions and `.\mvnw.cmd package` to rebuild.

The `docs/API-coverage.md` report records the verification scope. The Java AI gateway is part of the backend. Its chatbot-dependent workflows need the separate Python service and the remaining integration adapters.

For a database with the chatbot schema installed, set `AAROVYA_AI_POSTGRES_READS_ENABLED=true` in the Java launch configuration to enable artifact and history reads. Give the existing Java database login `SELECT` on `public."aiArtifacts"`, `public."aiMessages"`, and `public."knowledgeSources"`. Use the chatbot login for Python.
