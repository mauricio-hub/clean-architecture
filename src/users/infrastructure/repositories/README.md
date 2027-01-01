# User repositories

Both adapters implement UserRepository. By default, createApplication opens
data/users.sqlite in the working directory and returns the Express app and a
close function. The server calls close on shutdown or startup failure.
Startup creates the data directory if missing. Git ignores the entire directory.

createSqliteApp accepts a caller-owned connection and injects SqliteUserRepository
into createApp. The adapter creates the users table if missing.

Calling createApp() without arguments uses a fresh InMemoryUserRepository.
SQLite tests use isolated databases and never open the server database.
