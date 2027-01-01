// Tries to insert a course that breaks the validator and prints the error.
//   mongosh "mongodb://localhost:27017/learning_platform" --file schema/rejected_insert.js

const course = db.courses.findOne({ code: "DBN2217", "term.trimester": 2, section: 1 });
delete course._id;
course.section = 9; // another section, so the unique index is not broken
course.assignments[0].maxAttempts = 5; // the limit is 3

try {
  db.courses.insertOne(course);
  print("The document was inserted, the validator does not work");
} catch (error) {
  print(error.message);
  print(EJSON.stringify(error.errInfo.details));
}
