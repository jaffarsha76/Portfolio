# Jaffar Sadiq — Portfolio

A responsive portfolio website with a Java 21 / Spring Boot REST API. The contact form stores submissions in MySQL; the frontend is served by Spring Boot from the same origin.

## Requirements

- Java 21+
- Maven 3.9+
- Docker Desktop (or a local MySQL 8 instance)

## Run locally with Docker MySQL

1. Start the database:

   ```powershell
   docker compose up -d mysql
   ```

2. Start the application from the project folder:

   ```powershell
   mvn spring-boot:run
   ```

3. Open [http://localhost:8080](http://localhost:8080). The API health check is at [http://localhost:8080/api/health](http://localhost:8080/api/health).

Contact submissions are stored in the `contact_messages` table in the `jaffar_portfolio` database. The API accepts `POST /api/contact` with JSON fields `name`, `email`, `subject`, and `message`. It returns `201 Created` after saving, and `400 Bad Request` with field errors for invalid input. No public endpoint exposes submitted contact details.

## Connect with MySQL Workbench

Start the MySQL service using the steps above, then create a Workbench connection with:

- Hostname: `127.0.0.1`
- Port: `3306`
- Username: `portfolio`
- Password: `localportfolio` (the local Docker Compose default)
- Default schema: `jaffar_portfolio`

After the application starts, refresh the schema list in Workbench to see the `contact_messages` table. To use a local MySQL server instead, create the `jaffar_portfolio` database and a user with matching credentials, or set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`.

For an existing local MySQL Server, connect in Workbench with an administrator account and run this once if the app database/user do not exist yet:

```sql
CREATE DATABASE IF NOT EXISTS jaffar_portfolio;
CREATE USER IF NOT EXISTS 'portfolio'@'localhost' IDENTIFIED BY 'localportfolio';
GRANT ALL PRIVILEGES ON jaffar_portfolio.* TO 'portfolio'@'localhost';
```

The application creates the `contact_messages` table on startup. These credentials are for local development only; use your own credentials via environment variables outside local development.

## Configure credentials

The compose defaults are for local development only. Before sharing or deploying, set `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD` in your environment to strong values. Spring Boot reads `SPRING_DATASOURCE_PASSWORD`; configure it to match the MySQL application user's password in production.

## Deploy

Build the executable JAR with `mvn clean package`, then run `java -jar target/jaffar-portfolio-1.0.0.jar`. Configure a managed MySQL instance and set the `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` environment variables. The service listens on `PORT` (default `8080`).
