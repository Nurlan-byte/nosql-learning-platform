# University learning platform

Semester project for Advanced Databases (NoSQL), topic 3.
Team: Yussupov Nurlan, Amangeldi Assylzhan (SE-2526).

Students take courses, read lessons and send assignments. Instructors publish content and grade the work. The data is stored in MongoDB.

## Collections

| Collection | What is inside | Documents |
| --- | --- | --- |
| `students` | student profiles | 150 |
| `instructors` | instructor profiles | 16 |
| `courses` | one section of a course in one trimester, with modules, lessons and assignments | 42 |
| `enrollments` | a student in a course, with progress and points | 795 |
| `submissions` | work of a student for one assignment, up to 3 attempts, with the grade | 1967 |

## What you need

| Tool | Version |
| --- | --- |
| MongoDB Community Server or Atlas M0 | 8.0 or newer |
| mongosh | 2.3 or newer |
| MongoDB Database Tools (`mongoimport`) | 100.10 or newer |
| Node.js | 20.19 or newer |

## Rebuild the database

Run the commands from the project folder. They are the same in cmd, PowerShell and bash. For Atlas, replace the connection string in every command.

1. Delete the old database, if there is one:

```
mongosh "mongodb://localhost:27017/learning_platform" --eval "db.dropDatabase()"
```

2. Create the collections with validators and unique indexes:

```
mongosh "mongodb://localhost:27017/learning_platform" --file schema/create_collections.js
```

3. Generate the data. The seed is fixed, so the files are always the same:

```
node data/generate.js
```

4. Load students and instructors with `insertMany`:

```
mongosh "mongodb://localhost:27017/learning_platform" --file data/load_people.js
```

5. Load the other collections with `mongoimport`:

```
mongoimport --uri "mongodb://localhost:27017/learning_platform" --collection courses --file data/generated/courses.json
mongoimport --uri "mongodb://localhost:27017/learning_platform" --collection enrollments --file data/generated/enrollments.json
mongoimport --uri "mongodb://localhost:27017/learning_platform" --collection submissions --file data/generated/submissions.json
```

6. Check the number of documents, the references and the computed fields. All checks must show 0:

```
mongosh "mongodb://localhost:27017/learning_platform" --file data/check_data.js
```

## Run the queries

The number of a file is the number of the operation in the workload of Assignment 3.

```
mongosh "mongodb://localhost:27017/learning_platform" --file queries/midterm/q01_dashboard.js
```

| File | Operation | Main commands |
| --- | --- | --- |
| `q01_dashboard.js` | Student opens the dashboard | `find`, projection, `sort`, `limit` |
| `q02_course_page.js` | Student opens a course page | `findOne` and a second query by reference |
| `q03_submit_first_attempt.js` | Student sends an attempt | `insertOne` |
| `q04_grading_queue.js` | Instructor opens the queue of ungraded work | `$lte`, `sort`, `limit` |
| `q05_grade_submission.js` | Instructor grades a submission | `$set`, `$inc` |
| `q06_complete_lesson.js` | Student completes a lesson | `$push`, `$inc`, `$set`, `$ne` |
| `q07_own_grades.js` | Student reads own grades | `$and`, `$gt` |
| `q08_register_for_courses.js` | Student enrolls in courses | `insertMany`, `$in` |
| `q09_gradebook_attention.js` | Instructor opens the gradebook | `$or`, `$ne`, `$lte`, `$lt` |
| `q10_move_deadline.js` | Instructor moves a deadline | `updateOne`, `updateMany` for the copies |
| `q11_course_search.js` | Student looks for courses | `$in`, `$gt`, `$nor`, `$not` |
| `q12_drop_course.js` | Student drops a course | `deleteOne`, `deleteMany` |

Run them in this order. `q03` and `q08` add new documents, so a second run stops with an error about a duplicate. Every run of `q10` moves the deadline by two more days. Rebuild the database to start again.

To see how a validator rejects a wrong document:

```
mongosh "mongodb://localhost:27017/learning_platform" --file schema/rejected_insert.js
```

## Start the application

The script shows the dashboard of a student, completes one lesson and shows the dashboard again. It reads the connection string from `.env`.

```
cp .env.example .env
cd app
npm install
npm start
```

In cmd use `copy .env.example .env` instead of `cp`.

## Folders

- `docs/a3/`: ERD and CRD of Assignment 3. The `.drawio` files open in draw.io.
- `docs/midterm/`: report, slides, final CRD and UML diagrams.
- `data/`: generator, generated files, import and check scripts. `samples/` has one document per collection.
- `schema/`: collections with validators.
- `queries/midterm/`: queries.
- `app/`: Node.js script.

![Final CRD](docs/midterm/crd_final.png)
