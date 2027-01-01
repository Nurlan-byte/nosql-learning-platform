// Question: How does an instructor move a deadline and correct the title of an assignment?
// Workload operation 10: Instructor adds an assignment or moves a deadline.
// The title is copied into submissions, so a second update keeps the copies the same.

const course = db.courses.findOne(
  { code: "DBN2217", "term.year": 2026, "term.trimester": 2, section: 1 },
  { assignments: 1 }
);
const assignment = course.assignments[2]; // Validation rules for a clinic
const title = "Validation rules for a hospital";

// Step 1. The original in the course
const original = db.courses.updateOne(
  { _id: course._id, "assignments.assignmentId": assignment.assignmentId },
  {
    $set: {
      "assignments.$.title": title,
      "assignments.$.dueAt": new Date(assignment.dueAt.getTime() + 2 * 24 * 3600 * 1000),
      updatedAt: new Date()
    }
  }
);

// Step 2. The copies in the submissions. It is safe to run this step again
const copies = db.submissions.updateMany(
  { courseId: course._id, "assignment.assignmentId": assignment.assignmentId, "assignment.title": { $ne: title } },
  { $set: { "assignment.title": title } }
);

print("Changed courses: " + original.modifiedCount + ", changed submissions: " + copies.modifiedCount);
print("Old titles left: " + db.submissions.countDocuments({
  "assignment.assignmentId": assignment.assignmentId, "assignment.title": { $ne: title }
}));
