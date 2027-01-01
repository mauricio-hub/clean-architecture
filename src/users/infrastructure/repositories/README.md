# User repositories

Both adapters implement UserRepository. By default, createApplication opens
data/users.sqlite in the working directory and returns the Express app and a
close function. The server calls close on shutdown or startup failure.
Startup creates the data directory if missing. Git ignores the entire directory.

createApp(db) accepts a caller-owned connection and constructs SqliteUserRepository
alongside the payment and product repositories. The adapter creates the users
table if missing. Route tests use createApplication(':memory:') for isolation.
