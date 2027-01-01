// Question: How does a student mark the next lesson as completed?
// Workload operation 6: Student marks a lesson as completed.
// One atomic update with $push, $inc and $set. $ne ignores a repeated click.

const student = db.students.findOne({ studentNumber: "250417" });
const course = db.courses.findOne(
  { code: "DBN2217", "term.year": 2026, "term.trimester": 2, section: 1 },
  { modules: 1 }
);
const key = { "student.studentId": student._id, "course.courseId": course._id };

const enrollment = db.enrollments.findOne(key, { "progress.completedLessonIds": 1 });
const completed = enrollment.progress.completedLessonIds.map(String);
const next = course.modules.flatMap((module) => module.lessons)
  .find((lesson) => !completed.includes(String(lesson.lessonId)));

function completeLesson(lessonId) {
  return db.enrollments.updateOne(
    { ...key, "progress.completedLessonIds": { $ne: lessonId } },
    {
      $push: { "progress.completedLessonIds": lessonId },
      $inc: { "progress.completedCount": 1 },
      $set: { "progress.lastActivityAt": new Date() }
    }
  ).modifiedCount;
}

print("Lesson: " + next.title);
print("First click, changed documents: " + completeLesson(next.lessonId));
print("Second click, changed documents: " + completeLesson(next.lessonId));
print(db.enrollments.findOne(key, { _id: 0, "progress.completedCount": 1 }));
