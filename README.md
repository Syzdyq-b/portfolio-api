# Personal Portfolio API

**Beknur Syzdyk** · SE-2509  
Web Technologies 2 (Backend) · Assignment 2 · Web Application Architecture with Express

This API manages personal profiles and their professional skills. The goal is to separate HTTP routing, validation, data storage and response handling in a Node.js application. The client receives JSON, so the project needs no frontend.

## 1. Set up the project

The initial setup used `npm init -y` and `npm install express`. Express is the only direct runtime dependency. The lockfile records the exact dependency versions.

To reproduce the project, open the folder containing `package.json` with Node.js 20 or later installed. Run these commands in order.

```sh
npm ci
npm test
npm start
```

Leave the server running while sending requests. Use `Ctrl+C` to stop it.

![Installed Node.js and Express versions after npm ci](screenshots/01-setup.png)

## 2. Start the Express server

[app.js](app.js) starts the server on port 3000. It registers `express.json()` before the router so the controllers can read JSON bodies. The test suite imports the app and listens on a temporary port.

![Express configuration and error handler](screenshots/02-server.png)

### Check the first profile

Send `GET http://localhost:3000/api/profiles/1`. A fresh server returns the sample profile for Dana Nur, including one HTML skill.

![Postman CLI shows the 200 response and JSON for profile 1](screenshots/02-profile.png)

## 3. Separate the model, controllers and JSON responses

| File | Responsibility |
|---|---|
| [profileModel.js](models/profileModel.js) | Store profiles and nested skills in a JavaScript array, assign numeric IDs and apply changes. |
| [profileController.js](controllers/profileController.js) | Call model functions, choose profile response codes and return JSON. |
| [skillController.js](controllers/skillController.js) | Manage skills for the profile selected by the URL. |
| [validate.js](middleware/validate.js) | Validate IDs and fields, find the requested resources and pass them to controllers. |

The array resets when the process restarts. The model uses counters so deleting a record cannot give two existing profiles the same ID. Updating a profile keeps its ID and its skills. Deleting a profile removes its nested skills.

![How the model stores a profile and the controller returns it](screenshots/03-model.png)

## 4. Connect the routes

[profileRoutes.js](routes/profileRoutes.js) builds an `express.Router()` mounted at `/api/profiles`. For example, `PUT /api/profiles/1` first loads profile 1, then validates the four editable fields. The controller calls the model only if both checks succeed.

![Router with profile and nested skill handlers](screenshots/04-routes.png)

## 5. Implement and test CRUD operations

Use `http://localhost:3000` as the base URL and `Content-Type: application/json` for POST and PUT. Replace `:id` and `:skillId` with the positive integer IDs returned by the API.

### 5.1 Profile endpoints

| Method | Path | Successful response |
|---|---|---|
| GET | `/api/profiles` | 200, array of profiles |
| GET | `/api/profiles/:id` | 200, a single profile |
| POST | `/api/profiles` | 201, new profile and a Location header |
| PUT | `/api/profiles/:id` | 200, updated profile |
| DELETE | `/api/profiles/:id` | 200, deletion message and ID |

Both POST and PUT require all four fields. The server assigns the ID. Use the skill routes to edit skills.

```json
{
  "name": "Aruzhan Test",
  "email": "aru@example.com",
  "title": "Student",
  "biography": "I study web development."
}
```

### 5.2 Create, list and read a profile

The collection stores the ID from POST and checks that the new profile appears in the list and can be read separately.

![Postman CLI runs POST and both GET requests](screenshots/05-create.png)

### 5.3 Update and delete a profile

The PUT request changes the title to `Backend Developer`. After deletion, reading that ID must return 404.

![Postman CLI verifies the update, deletion and 404 after deletion](screenshots/05-update.png)

### 5.4 Manage a profile’s skills

Each skill belongs to one profile. POST and PUT accept a body such as `{"name":"JavaScript"}`.

| Method | Path | Successful response |
|---|---|---|
| GET | `/api/profiles/:id/skills` | 200, list of skills |
| GET | `/api/profiles/:id/skills/:skillId` | 200, one skill |
| POST | `/api/profiles/:id/skills` | 201, new skill and a Location header |
| PUT | `/api/profiles/:id/skills/:skillId` | 200, renamed skill |
| DELETE | `/api/profiles/:id/skills/:skillId` | 200, deletion message and ID |

![Postman CLI creates a temporary owner, adds a skill and reads it](screenshots/05-add-skill.png)

### 5.5 Rename and remove a skill

After renaming the skill to Node.js, the collection deletes it, verifies the 404 response and removes the temporary owner.

![Postman CLI checks the skill update and removal](screenshots/05-edit-skill.png)

## 6. Validate input and handle errors

The validation middleware trims text and rejects empty or non-string fields. Only validated fields reach the model. A failed validation returns JSON immediately so the stored profile stays unchanged.

![Validation middleware for POST and PUT](screenshots/06-validation.png)

### 6.1 Reject invalid fields

The collection checks a missing email, an invalid email, a blank biography on update and a blank skill name. Each request must return 400 and a specific error message.

![Postman CLI tests invalid fields on profile and skill requests](screenshots/06-invalid.png)

### 6.2 Handle invalid JSON and missing resources

| Status | Example | JSON response |
|---|---|---|
| 400 | Incomplete JSON | `{"error":"Malformed JSON."}` |
| 400 | `GET /api/profiles/abc` | `{"error":"Profile ID must be a positive integer."}` |
| 404 | A deleted profile | `{"error":"Profile not found."}` |
| 404 | A missing skill | `{"error":"Skill not found."}` |
| 404 | `GET /api/unknown` | `{"error":"Route not found."}` |
| 500 | Unexpected model failure | `{"error":"Internal server error."}` |

![Malformed JSON, invalid ID and unknown route checks](screenshots/06-errors.png)

### 6.3 Inspect a JSON error response

The catch-all middleware runs after the router. The four-argument error handler in `app.js` handles parser failures and unexpected errors without sending a stack trace to clients.

![Postman CLI returns 404 and a JSON error for an unknown route](screenshots/06-unknown.png)

## 7. Reproduce the tests

### 7.1 Postman collection

1. Start a fresh server with `npm start`. The validation tests use the initial profile with ID 1.
2. Import [Portfolio.postman_collection.json](postman/Portfolio.postman_collection.json) into Postman. The collection includes the `baseUrl` variable.
3. Run **Personal Portfolio API** once in the saved order with all three folders selected. The first two folders create and remove their own test data.
4. Review the results. Each request checks the HTTP status and JSON format, then verifies the response content. The expected 400 and 404 responses count as passes.

The screenshots show a local **Postman CLI** run. With the CLI installed, the same collection can be run from a second terminal.

```sh
postman collection run postman/Portfolio.postman_collection.json --no-report-events
```

**Recorded result** — 21 requests, 42 assertions and 0 failures.

![Postman CLI collection summary](screenshots/07-postman.png)

### 7.2 Node.js integration tests

Run `npm test` to execute [seven tests](test/api.test.js). They cover the profile lifecycle, validation, skill ownership and error responses. The last test temporarily makes the model throw an exception to exercise the 500 handler. This keeps the failure simulation out of the public API.

![All seven Node.js tests pass](screenshots/07-node.png)

## Summary and reflection

The project began with a working Express server, then separated the data operations, controllers and routes. Testing a full create–update–delete cycle exposed a useful distinction between an invalid ID and a missing record. A value such as `abc` fails validation with 400, while a correctly formed ID that was just deleted returns 404. Checking both the status and response body makes that difference visible.

The main limitation is in-memory storage. For persistent profiles, the model could use a file or database while keeping the current request and response formats.
