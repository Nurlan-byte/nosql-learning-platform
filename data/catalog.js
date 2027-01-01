// Names and titles used by generate.js. All people are invented:
// first and last names are combined at random.

const firstNames = [
  "Aigerim", "Alikhan", "Alina", "Amina", "Anuar", "Arman", "Aruzhan", "Asel", "Askar", "Ayan",
  "Bekzat", "Botagoz", "Daniyar", "Dias", "Dinara", "Eldar", "Elena", "Farida", "Gulnaz", "Ilyas",
  "Inkar", "Kamila", "Karina", "Madi", "Madina", "Maksim", "Mariya", "Miras", "Nazerke", "Olzhas",
  "Polina", "Rustem", "Sabina", "Sanzhar", "Saule", "Temirlan", "Timur", "Togzhan", "Yerkebulan", "Zhanel"
];

// Last names that do not change with gender
const lastNames = [
  "Abay", "Akhmet", "Alim", "Amanzhol", "Aset", "Baizhan", "Beket", "Daulet", "Duisen", "Erkin",
  "Iskak", "Kairat", "Karim", "Kenes", "Kim", "Li", "Marat", "Mukan", "Nurlybek", "Omar",
  "Ospan", "Pak", "Rakhim", "Sagyn", "Samat", "Serik", "Sultan", "Tulegen", "Tsoi", "Zhumabek"
];

const programmes = [
  { code: "SE", name: "Software Engineering", weight: 5 },
  { code: "CS", name: "Computer Science", weight: 3 },
  { code: "BDA", name: "Big Data Analysis", weight: 2 },
  { code: "CYB", name: "Cybersecurity", weight: 1 }
];

// weight: how popular the course is. Below 2 is a rare elective.
const courses = [
  { code: "DBN2217", title: "Advanced Databases (NoSQL)", department: "Computer Engineering", credits: 5, weight: 10,
    topics: ["Introduction to NoSQL", "JSON and BSON", "Data modeling", "Schema validation", "Aggregation pipeline",
      "Indexes", "Transactions", "Replication", "Sharding", "Project work"],
    assignments: ["CRUD on a restaurant data set", "Data model of a small shop", "Validation rules for a clinic",
      "Sales report with aggregation", "Index tuning", "Final database project"] },
  { code: "WEB2210", title: "Back End Development", department: "Computer Engineering", credits: 5, weight: 9,
    topics: ["HTTP basics", "Routing", "Controllers", "Working with a database", "Authentication", "Testing", "Deployment"],
    assignments: ["Notes API", "Login with sessions", "Shop API", "Tests for the shop API", "Final service"] },
  { code: "ALG2101", title: "Design and Analysis of Algorithms", department: "Computer Engineering", credits: 5, weight: 8,
    topics: ["Complexity", "Divide and conquer", "Heaps", "Hash tables", "Dynamic programming", "Greedy algorithms",
      "Graphs", "Shortest paths"],
    assignments: ["Sorting benchmark", "Heap implementation", "Knapsack variants", "City road network"] },
  { code: "OPS2205", title: "Operating Systems", department: "Computer Engineering", credits: 5, weight: 6,
    topics: ["Processes", "Threads", "Scheduling", "Memory", "File systems", "Shell scripting"],
    assignments: ["Process monitor", "Scheduler simulation", "Small shell", "File copy tool"] },
  { code: "SDP2216", title: "Software Design Patterns", department: "Computer Engineering", credits: 5, weight: 5,
    topics: ["SOLID principles", "Creational patterns", "Structural patterns", "Behavioral patterns", "Refactoring", "MVC"],
    assignments: ["Factory for a game", "Decorator for a cafe", "Observer for weather data", "Refactoring of old code"] },
  { code: "MAT1103", title: "Discrete Mathematics", department: "Mathematics", credits: 5, weight: 5,
    topics: ["Sets and logic", "Proofs", "Combinatorics", "Recurrences", "Graph theory", "Trees", "Boolean algebra"],
    assignments: ["Logic problems", "Counting problems", "Recurrence problems", "Graph problems"] },
  { code: "STA2104", title: "Probability and Statistics", department: "Mathematics", credits: 5, weight: 4,
    topics: ["Random events", "Distributions", "Sampling", "Confidence intervals", "Hypothesis tests", "Regression"],
    assignments: ["Coin and dice problems", "Survey analysis", "A/B test report", "Regression on house prices"] },
  { code: "ENG1102", title: "Academic English", department: "Languages", credits: 3, weight: 4,
    topics: ["Academic vocabulary", "Reading strategies", "Essay structure", "Presentations", "Citing sources"],
    assignments: ["Article summary", "Opinion essay", "Recorded presentation"] },
  { code: "NET2206", title: "Computer Networks", department: "Cybersecurity", credits: 4, weight: 3,
    topics: ["Network layers", "Ethernet", "IP addressing", "Routing protocols", "Transport layer", "DNS and HTTP"],
    assignments: ["Subnet plan", "Packet capture", "Router setup", "Chat over sockets"] },
  { code: "SEC2301", title: "Introduction to Cryptography", department: "Cybersecurity", credits: 4, weight: 2,
    topics: ["Classical ciphers", "Block ciphers", "Hash functions", "Public keys", "Signatures"],
    assignments: ["Breaking a Caesar cipher", "Password storage", "Signed messages"] },
  { code: "MLN2302", title: "Introduction to Machine Learning", department: "Mathematics", credits: 5, weight: 3,
    topics: ["Data preparation", "Linear models", "Decision trees", "Clustering", "Model evaluation", "Neural networks"],
    assignments: ["Cleaning a data set", "House price model", "Customer groups", "Digit recognition"] },
  { code: "HIS1101", title: "History of Kazakhstan", department: "Social Sciences", credits: 5, weight: 1.5,
    topics: ["Early states", "Kazakh Khanate", "The nineteenth century", "The twentieth century", "Independence"],
    assignments: ["Timeline of the Khanate", "Essay on a historical person", "Museum report"] }
];

const lessonTypes = [
  { value: "video", weight: 5, prefix: "Lecture", minutes: [20, 50] },
  { value: "reading", weight: 3, prefix: "Reading", minutes: [10, 30] },
  { value: "practice", weight: 3, prefix: "Practice", minutes: [40, 90] },
  { value: "quiz", weight: 1, prefix: "Quiz", minutes: [10, 20] }
];

const feedback = {
  high: ["Good work.", "Clear and complete.", "Well done, the explanation is easy to follow."],
  middle: ["Correct, but the explanation is short.", "One part is missing.", "Works, check the edge cases."],
  low: ["Most of the tasks are not finished.", "The result does not match the task, see the comments in the file."]
};

module.exports = { firstNames, lastNames, programmes, courses, lessonTypes, feedback };
