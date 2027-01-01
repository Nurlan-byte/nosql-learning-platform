// Question: How does a student register for two courses of the next trimester?
// Workload operation 8: Student enrolls in a course.
// A seat is taken first, then all enrollments are added with insertMany.

const student = db.students.findOne({ studentNumber: "250417" });
const wanted = db.courses.find({
  code: { $in: ["NET2206", "SEC2301"] }, "term.year": 2026, "term.trimester": 3, status: "open"
}).toArray();
const now = new Date();

const registered = db.enrollments.countDocuments({
  "student.studentId": student._id, "course.courseId": { $in: wanted.map((course) => course._id) }
});
if (registered > 0) throw new Error("The student is already registered");

// The seat is taken only if the course still has free places
const taken = wanted.filter((course) => db.courses.updateOne(
  { _id: course._id, status: "open", $expr: { $lt: ["$enrolledCount", "$capacity"] } },
  { $inc: { enrolledCount: 1 } }
).modifiedCount === 1);
if (taken.length === 0) throw new Error("No free places in these courses");

const result = db.enrollments.insertMany(taken.map((course) => ({
  student: { studentId: student._id, fullName: student.fullName, group: student.group },
  course: {
    courseId: course._id,
    code: course.code,
    title: course.title,
    term: course.term,
    instructorName: course.instructor.fullName,
    lessonCount: course.lessonCount
  },
  status: "active",
  enrolledAt: now,
  progress: { completedLessonIds: [], completedCount: 0, lastActivityAt: now },
  grades: { gradedCount: 0, pointsEarned: 0, pointsPossible: 0 }
})));

print(result);
print(db.courses.find(
  { _id: { $in: taken.map((course) => course._id) } },
  { _id: 0, title: 1, enrolledCount: 1, capacity: 1 }
).toArray());
