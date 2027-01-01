// Creates the five collections with strict validators and unique indexes.
// Run on an empty database:
//   mongosh "mongodb://localhost:27017/learning_platform" --file schema/create_collections.js

// Short forms used in the schemas below
const id = { bsonType: "objectId" };
const date = { bsonType: "date" };
const text = { bsonType: "string", minLength: 1, maxLength: 200 };
const email = { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+$" };
const group = { bsonType: "string", pattern: "^[A-Z]{2,4}-[0-9]{4}$" };
const courseCode = { bsonType: "string", pattern: "^[A-Z]{3}[0-9]{4}$" };
const points = { bsonType: "number", minimum: 0 };

// "number" accepts int and double, multipleOf: 1 keeps only whole values
function whole(minimum, maximum) {
  return { bsonType: "number", multipleOf: 1, minimum, maximum };
}

// A document where every field is required, except the ones in "optional",
// and unknown fields are rejected
function doc(properties, optional = []) {
  return {
    bsonType: "object",
    required: Object.keys(properties).filter((name) => !optional.includes(name)),
    properties,
    additionalProperties: false
  };
}

// Length of an array for the $expr rules, -1 if the field is not an array
function sizeOf(field) {
  return { $cond: [{ $isArray: field }, { $size: field }, -1] };
}

const term = doc({ year: whole(2020, 2100), trimester: whole(1, 3) });

// Copy of the student inside enrollments and submissions
const studentCopy = doc({ studentId: id, fullName: text, group });

const students = {
  $jsonSchema: doc({
    _id: id,
    studentNumber: { bsonType: "string", pattern: "^[0-9]{6}$" },
    fullName: text,
    email,
    group,
    programme: text,
    yearOfStudy: whole(1, 3),
    status: { enum: ["active", "academic_leave", "graduated"] },
    createdAt: date
  })
};

const instructors = {
  $jsonSchema: doc({
    _id: id,
    fullName: text,
    email,
    department: text,
    position: { enum: ["lecturer", "senior_lecturer", "associate_professor", "professor"] },
    isActive: { bsonType: "bool" },
    createdAt: date
  })
};

const lesson = doc({
  lessonId: id,
  title: text,
  type: { enum: ["video", "reading", "practice", "quiz"] },
  durationMin: whole(1, 300)
});

const assignment = doc({
  assignmentId: id,
  title: text,
  description: { bsonType: "string", maxLength: 2000 },
  maxPoints: whole(1, 100),
  maxAttempts: whole(1, 3),
  dueAt: date
}, ["description"]);

const courses = {
  $jsonSchema: doc({
    _id: id,
    code: courseCode,
    section: whole(1, 30),
    title: text,
    term,
    department: text,
    credits: whole(1, 10),
    language: { enum: ["en", "kk", "ru"] },
    instructor: doc({ instructorId: id, fullName: text }),
    status: { enum: ["draft", "open", "running", "finished"] },
    capacity: whole(1, 300),
    enrolledCount: whole(0, 300),
    lessonCount: whole(0, 120),
    modules: {
      bsonType: "array",
      maxItems: 15,
      items: doc({
        moduleNo: whole(1, 15),
        title: text,
        lessons: { bsonType: "array", maxItems: 8, items: lesson }
      })
    },
    assignments: { bsonType: "array", maxItems: 20, items: assignment },
    createdAt: date,
    updatedAt: date
  }),
  $expr: { $lte: ["$enrolledCount", "$capacity"] }
};

const enrollments = {
  $jsonSchema: doc({
    _id: id,
    student: studentCopy,
    course: doc({
      courseId: id,
      code: courseCode,
      title: text,
      term,
      instructorName: text,
      lessonCount: whole(0, 120)
    }),
    status: { enum: ["active", "completed", "withdrawn"] },
    enrolledAt: date,
    progress: doc({
      completedLessonIds: { bsonType: "array", maxItems: 120, uniqueItems: true, items: id },
      completedCount: whole(0, 120),
      lastActivityAt: date
    }),
    grades: doc({ gradedCount: whole(0, 20), pointsEarned: points, pointsPossible: points })
  }),
  $expr: {
    $and: [
      { $eq: ["$progress.completedCount", sizeOf("$progress.completedLessonIds")] },
      { $lte: ["$grades.pointsEarned", "$grades.pointsPossible"] }
    ]
  }
};

const attempt = doc({
  submittedAt: date,
  isLate: { bsonType: "bool" },
  comment: { bsonType: "string", maxLength: 1000 },
  files: {
    bsonType: "array",
    minItems: 1,
    maxItems: 5,
    items: doc({ fileName: text, url: text, sizeKb: whole(1, 51200) })
  }
}, ["comment"]);

const submissions = {
  $jsonSchema: {
    ...doc({
      _id: id,
      courseId: id,
      assignment: doc({ assignmentId: id, title: text, maxPoints: whole(1, 100) }),
      student: studentCopy,
      status: { enum: ["submitted", "graded"] },
      attemptCount: whole(1, 3),
      attempts: { bsonType: "array", minItems: 1, maxItems: 3, items: attempt },
      lastSubmittedAt: date,
      grade: doc({
        points: { bsonType: "number", minimum: 0, maximum: 100 },
        feedback: { bsonType: "string", maxLength: 2000 },
        gradedBy: id,
        gradedAt: date
      }, ["feedback"])
    }, ["grade"]),
    // The grade exists only in a graded submission
    oneOf: [
      { properties: { status: { enum: ["graded"] } }, required: ["grade"] },
      { properties: { status: { enum: ["submitted"] } }, not: { required: ["grade"] } }
    ]
  },
  $expr: {
    $and: [
      { $eq: ["$attemptCount", sizeOf("$attempts")] },
      { $lte: [{ $ifNull: ["$grade.points", 0] }, "$assignment.maxPoints"] }
    ]
  }
};

const validators = { students, instructors, courses, enrollments, submissions };

for (const [name, validator] of Object.entries(validators)) {
  db.createCollection(name, {
    validator,
    validationLevel: "strict",
    validationAction: "error"
  });
}

// Unique indexes are part of the rules too: they stop duplicates
db.students.createIndex({ email: 1 }, { unique: true });
db.students.createIndex({ studentNumber: 1 }, { unique: true });
db.instructors.createIndex({ email: 1 }, { unique: true });
db.courses.createIndex(
  { code: 1, "term.year": 1, "term.trimester": 1, section: 1 }, { unique: true });
db.enrollments.createIndex(
  { "student.studentId": 1, "course.courseId": 1 }, { unique: true });
db.submissions.createIndex(
  { "student.studentId": 1, courseId: 1, "assignment.assignmentId": 1 }, { unique: true });

print("Collections: " + db.getCollectionNames().sort().join(", "));
