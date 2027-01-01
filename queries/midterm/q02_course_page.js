// Question: What is inside the course, and which lessons has the student completed?
// Workload operation 2: Student opens a course page.
// Follows the reference course.courseId with a second query.

const student = db.students.findOne({ studentNumber: "250417" });

const enrollment = db.enrollments.findOne(
  {
    "student.studentId": student._id,
    "course.code": "DBN2217",
    "course.term": { year: 2026, trimester: 2 }
  },
  { "course.courseId": 1, "progress.completedLessonIds": 1 }
);

const course = db.courses.findOne(
  { _id: enrollment.course.courseId },
  { title: 1, instructor: 1, modules: 1, assignments: 1 }
);

const completed = enrollment.progress.completedLessonIds.map(String);
print(course.title + ", " + course.instructor.fullName);
for (const module of course.modules) {
  const marks = module.lessons.map((lesson) => (completed.includes(String(lesson.lessonId)) ? "[x]" : "[ ]"));
  print("  " + module.moduleNo + ". " + module.title + " " + marks.join(" "));
}
for (const assignment of course.assignments) {
  print("  " + assignment.dueAt.toISOString().slice(0, 10) + "  " + assignment.title);
}
