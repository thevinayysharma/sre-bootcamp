# sre-bootcamp
Following course of : https://one2n.io/sre-bootcamp/sre-bootcamp-exercises/


# Student CRUD REST API (Exercise 1)

Node.js and Express REST API for managing student records backed by PostgreSQL, built for the [One2N SRE Bootcamp](https://one2n.io/sre-bootcamp).

## Prerequisites
- Node.js (v20+ recommended)
- PostgreSQL running locally (`students_db`)

## Setup
1. Install dependencies:
   ```bash
   npm ci
   ```


2. Create .env in the project root:
PORT=3000
DATABASE_URL=postgres://<user>@localhost:5432/students_db


3. Run database migrations:
make migrate


4. Run & Test
Start server: make run
Run tests: make test

5. Endpoints
```
GET /healthcheck
GET /api/v1/students
GET /api/v1/students/:id
POST /api/v1/students
PUT /api/v1/students/:id
DELETE /api/v1/students/:id
```

----
Commands

## Migrations & PostgreSQL Inspection

```
node src/db/migrate.js                                      # Run SQL migrations directly against DATABASE_URL
make migrate                                                  # Run migrations via Makefile target
psql "${DATABASE_URL:-postgres://$USER@localhost:5432/students_db}" -c "
  SELECT current_database() AS db,
         inet_server_addr()   AS host,
         inet_server_port()   AS port,
         current_user         AS user;
  SHOW data_directory;
"                                                             # Check connected DB, host/port, and Postgres data directory
psql "${DATABASE_URL:-postgres://$USER@localhost:5432/students_db}" \
  -c "\dt" \
  -c "SELECT * FROM schema_migrations ORDER BY applied_at;" \
  -c "\d students"                                            # Verify tables, applied migrations, and students schema
lsof -i :5432                                                 # Check which process is listening on Postgres port 5432
brew services start postgresql@17                             # Start local PostgreSQL service
pg_isready                                                    # Verify PostgreSQL is accepting connections
brew services stop postgresql@17                              # Stop PostgreSQL cleanly (avoids kill -9 lock issues)
brew services list                                            # Confirm PostgreSQL service state
```

## Project audit and code checks
```
find . -maxdepth 4 -not -path '*/node_modules*' -not -path '*/.git*' | sort   # Print project tree (excluding deps/.git)
cat package.json                                              # Inspect dependencies and npm scripts
for f in README.md Makefile openapi.yaml src/app.js src/db/pool.js src/db/migrate.js src/db/migrations/001_create_students.sql src/routes/student.routes.js; do
  [ -e "$f" ] && echo "OK: $f" || echo "MISSING: $f"          # Check Exercise 1 deliverables checklist
done
grep -n "export" src/app.js                                   # Check how app is exported for tests
head -n 10 tests/student.test.js                              # Inspect test imports
head -n 30 tests/student.test.js                              # Inspect top of test file
```

## Running, Testing & Smoke Checks
```
make run                                                      # Start Express API server
make test                                                     # Run test suite via Makefile
node tests/student.test.js                                    # Run test file directly to see full import/runtime errors
node --test tests/student.test.js                             # Run tests with Node's built-in test runner
node --test --test-reporter=spec tests/student.test.js        # Run tests with verbose spec output
curl -i http://localhost:3000/healthcheck                     # Smoke-test /healthcheck (app + DB SELECT 1)
curl -i http://localhost:3000/api/v1/students                 # Smoke-test student collection endpoint
```