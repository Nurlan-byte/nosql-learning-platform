// Queries to students, courses and enrollments

async function findStudent(db, studentNumber) {
  const student = await db.collection("students").findOne({ studentNumber });
  if (!student) throw new Error("No student with number " + studentNumber);
  return student;
}

// Operation 1, the same query as in queries/midterm/q01_dashboard.js
function getDashboard(db, studentId) {
  return db.collection("enrollments")
    .find({ "student.studentId": studentId, status: "active" })
    .project({ course: 1, "progress.completedCount": 1, grades: 1 })
    .sort({ "progress.lastActivityAt": -1 })
    .limit(10)
    .toArray();
}

// The first lesson of the course that the student has not completed, or undefined
async function findNextLesson(db, studentId, courseId) {
  const enrollment = await db.collection("enrollments").findOne(
    { "student.studentId": studentId, "course.courseId": courseId },
    { projection: { "progress.completedLessonIds": 1 } }
  );
  const course = await db.collection("courses").findOne(
    { _id: courseId },
    { projection: { modules: 1 } }
  );
  const completed = enrollment.progress.completedLessonIds.map(String);
  return course.modules
    .flatMap((module) => module.lessons)
    .find((lesson) => !completed.includes(String(lesson.lessonId)));
}

// Operation 6, the same query as in queries/midterm/q06_complete_lesson.js
// Returns false if the lesson was already completed
async function completeLesson(db, studentId, courseId, lessonId) {
  const result = await db.collection("enrollments").updateOne(
    {
      "student.studentId": studentId,
      "course.courseId": courseId,
      "progress.completedLessonIds": { $ne: lessonId }
    },
    {
      $push: { "progress.completedLessonIds": lessonId },
      $inc: { "progress.completedCount": 1 },
      $set: { "progress.lastActivityAt": new Date() }
    }
  );
  return result.modifiedCount === 1;
}

module.exports = { findStudent, getDashboard, findNextLesson, completeLesson };
