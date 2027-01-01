// Loads students and instructors with insertMany.
// Run from the project folder:
//   mongosh "mongodb://localhost:27017/learning_platform" --file data/load_people.js

const fs = require("fs");

for (const name of ["students", "instructors"]) {
  const lines = fs.readFileSync(`data/generated/${name}.json`, "utf8").trim().split("\n");
  const documents = lines.map((line) => EJSON.parse(line));
  const result = db[name].insertMany(documents);
  print(name + ": " + Object.keys(result.insertedIds).length + " inserted");
}
