// Question: Which students in the gradebook of a course need attention?
// Workload operation 9: Instructor opens the gradebook of a course.
// $ne removes withdrawn students, $or finds few lessons or a long absence.

const course = db.courses.findOne(
  { code: "DBN2217", "term.year": 2026, "term.trimester": 2, section: 1 },
  { title: 1 }
);

const students = db.enrollments.find(
  {
    "course.courseId": course._id,
    status: { $ne: "withdrawn" },
    $or: [
      { "progress.completedCount": { $lte: 11 } },
      { "progress.lastActivityAt": { $lt: ISODate("2026-12-26T00:00:00+05:00") } }
    ]
  },
  {
    _id: 0,
    "student.fullName": 1,
    "progress.completedCount": 1,
    "progress.lastActivityAt": 1,
    "grades.pointsEarned": 1
  }
).sort({ "progress.completedCount": 1, "student.fullName": 1 }).limit(5).toArray();

print(course.title);
print(students);
