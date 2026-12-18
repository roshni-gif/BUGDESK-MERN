# Interview practice for Nepal Can Code

## Your 30-second explanation (after running and understanding the app)

"BugDesk is a basic bug tracking learning project using the MERN stack. It lets a developer or tester report issues, set their priority, update their status and delete them. React handles the interface, Express and Node.js provide REST APIs, and Mongoose connects the API to MongoDB. I practiced CRUD, validation and API testing using the project. I worked with an AI-assisted starter and reviewed the code to understand how the components communicate."

Only mention MongoDB or Postman work as something you personally practiced after doing it.

## Likely questions

1. What is MERN? MongoDB is a NoSQL document database, Express is a Node.js web framework, React builds the UI, and Node.js executes JavaScript on the server.
2. Why use React? It organizes the interface into reusable components and updates the UI when state changes.
3. What is CRUD? Create, Read, Update and Delete, represented here by POST, GET, PUT and DELETE.
4. What is a REST API? An HTTP interface for accessing resources. React sends requests and Express returns responses with status codes and JSON.
5. What is MongoDB? A database that stores records in document-like collections rather than SQL tables.
6. What is Mongoose? An ODM library for defining schemas and working with documents in MongoDB.
7. What is useState? A React hook that stores component state and triggers re-rendering when it changes.
8. What is useEffect? A React hook for side effects, such as fetching the initial bug list.
9. How do you validate data? The frontend checks required fields and lengths, while the server independently rejects invalid input and unsupported values.
10. What is the difference between priority and severity? Severity describes the impact of a defect; priority describes how urgently it should be fixed. BugDesk tracks priority only.
11. What is manual testing? Running scenarios by hand, comparing actual and expected outcomes.
12. What is regression testing? Re-running existing tests after changes to check earlier behavior still works.
13. Why are status codes useful? They indicate outcomes: 200 success, 201 created, 204 deleted without a response body, 400 invalid input, 404 missing resource.
14. What challenges did you face? Describe a real issue you encounter, how you debug it, and how you verify the fix.
15. What would you improve? Authentication, user roles, assignment, separate severity, comments, pagination and proper MongoDB integration tests.

## Today's plan

- 30 minutes: install dependencies and use the demo.
- 60 minutes: set up MongoDB and verify persistence.
- 45 minutes: read the model, API routes and request/response flow.
- 45 minutes: learn React state, forms and fetch by changing a small feature.
- 45 minutes: run API tests, import Postman, and record manual test outcomes.
- 30 minutes: make a GitHub README and practice the explanation above.

## A truthful CV entry to use after you complete the project

BugDesk | MERN Stack Learning Project
- Built and studied a bug tracking system supporting CRUD operations, priority and status filtering.
- Connected React to an Express REST API and MongoDB through Mongoose (include only after verifying MongoDB).
- Practiced input validation and API testing (include only after running the tests).
