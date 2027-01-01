const { MongoClient } = require("mongodb");

// Opens a connection, gives the database to "work" and always closes it
async function withDatabase(work) {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set, copy .env.example to .env");

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    return await work(client.db());
  } finally {
    await client.close();
  }
}

module.exports = { withDatabase };
