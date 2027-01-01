// Checks the data after the import. Every number except the counts must be 0.
//   mongosh "mongodb://localhost:27017/learning_platform" --file data/check_data.js

// Documents of "from" whose reference finds nothing in "to"
function orphans(from, field, to) {
  return db[from].aggregate([
    { $match: { [field]: { $exists: true } } },
    { $lookup: { from: to, localField: field, foreignField: "_id", as: "found" } },
    { $match: { found: { $size: 0 } } }
  ]).toArray().length;
}

print("Documents");
for (const name of ["students", "instructors", "courses", "enrollments", "submissions"]) {
  print("  " + name + ": " + db[name].countDocuments());
}

print("Orphaned references");
print("  courses -> instructors: " + orphans("courses", "instructor.instructorId", "instructors"));
print("  enrollments -> students: " + orphans("enrollments", "student.studentId", "students"));
print("  enrollments -> courses: " + orphans("enrollments", "course.courseId", "courses"));
print("  submissions -> students: " + orphans("submissions", "student.studentId", "students"));
print("  submissions -> courses: " + orphans("submissions", "courseId", "courses"));
print("  submissions -> instructors: " + orphans("submissions", "grade.gradedBy", "instructors"));

// An assignment is embedded, so it is searched inside the courses
print("  submissions -> assignments: " + db.submissions.aggregate([
  { $lookup: {
    from: "courses", localField: "assignment.assignmentId",
    foreignField: "assignments.assignmentId", as: "found" } },
  { $match: { $expr: { $not: { $in: ["$courseId", "$found._id"] } } } }
]).toArray().length);

// A lesson in the progress must belong to the same course
print("  completed lessons -> lessons: " + db.enrollments.aggregate([
  { $lookup: { from: "courses", localField: "course.courseId", foreignField: "_id", as: "found" } },
  { $unwind: "$found" },
  { $set: { lessonIds: { $reduce: {
    input: "$found.modules.lessons.lessonId", initialValue: [],
    in: { $concatArrays: ["$$value", "$$this"] } } } } },
  { $match: { $expr: { $not: { $setIsSubset: ["$progress.completedLessonIds", "$lessonIds"] } } } }
]).toArray().length);

print("Wrong computed values");
print("  courses.enrolledCount: " + db.courses.aggregate([
  { $lookup: { from: "enrollments", localField: "_id", foreignField: "course.courseId", as: "list" } },
  { $match: { $expr: { $ne: ["$enrolledCount", { $size: "$list" }] } } }
]).toArray().length);

print("  enrollments.grades: " + db.enrollments.aggregate([
  { $lookup: {
    from: "submissions",
    let: { studentId: "$student.studentId", courseId: "$course.courseId" },
    pipeline: [
      { $match: { status: "graded", $expr: { $and: [
        { $eq: ["$student.studentId", "$$studentId"] }, { $eq: ["$courseId", "$$courseId"] }] } } }
    ],
    as: "graded" } },
  { $match: { $expr: { $or: [
    { $ne: ["$grades.gradedCount", { $size: "$graded" }] },
    { $ne: ["$grades.pointsEarned", { $sum: "$graded.grade.points" }] },
    { $ne: ["$grades.pointsPossible", { $sum: "$graded.assignment.maxPoints" }] }
  ] } } }
]).toArray().length);
