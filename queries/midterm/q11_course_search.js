// Question: Which courses of the next trimester can a student choose?
// Workload operation 11: Student looks for courses by term, department and title.
// $in, $gt, $nor and $not in one filter.

const found = db.courses.find(
  {
    "term.year": 2026,
    "term.trimester": 3,
    department: { $in: ["Computer Engineering", "Cybersecurity", "Mathematics"] },
    credits: { $gt: 3 },
    title: { $not: /^Introduction/ },
    $nor: [{ status: "draft" }, { language: "ru" }]
  },
  { _id: 0, code: 1, title: 1, credits: 1 }
).sort({ department: 1, title: 1 }).limit(10).toArray();

console.table(found);
