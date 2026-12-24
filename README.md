# WanderLust 🏡

WanderLust is a full-stack web application inspired by Airbnb. The idea behind the project is simple: make it easy for people to discover places to stay, explore listing details, and share their own properties with others.

While building WanderLust, I worked on the main parts of a typical full-stack application: user authentication, listing management, reviews, image uploads, location-based maps, and search. The project uses Node.js and Express on the backend, MongoDB for storing data, and EJS to render the pages.

This README walks through the project, explains how its main parts fit together, and shows how to run it locally.

---

## Contents

- [What can you do with WanderLust?](#what-can-you-do-with-wanderlust)
- [Technologies used](#technologies-used)
- [How the application is organized](#how-the-application-is-organized)
- [Project structure](#project-structure)
- [Main application routes](#main-application-routes)
- [Database models](#database-models)
- [A closer look at search](#a-closer-look-at-search)
- [Authentication and permissions](#authentication-and-permissions)
- [Image uploads and maps](#image-uploads-and-maps)
- [Validation and error handling](#validation-and-error-handling)
- [Run the project on your computer](#run-the-project-on-your-computer)
- [Environment variables](#environment-variables)
- [Sample database data](#sample-database-data)
- [Deployment](#deployment)
- [Ideas for future improvements](#ideas-for-future-improvements)

---

## What can you do with WanderLust?

Here are the main things the application currently supports.

### Browse and search listings

The `/listings` page displays the available properties. You can open a listing to see more information, including its description, price, location, country, reviews, and map.

There is also a search bar in the navigation bar. It can find listings by title, location, or country. The search is case-insensitive and supports partial matches, so you don't need to enter the complete title or location.

### Create an account and log in

Visitors can create an account with a username, email address, and password. Once logged in, they can use features that require an account, such as creating a listing or writing a review.

Passport and `passport-local-mongoose` handle the local username-and-password authentication.

### Add and manage properties

A logged-in user can create a listing with details such as its title, description, price, location, country, and image. A listing owner can also edit or delete their own listing.

### Leave reviews

Logged-in users can leave a rating and comment on a listing. Reviews show the author's username, and the application checks that only the review's author can delete it.

When a listing is deleted, a Mongoose middleware hook also removes its associated reviews.

### View a listing on a map

The application uses Mapbox to turn a listing's location into geographic coordinates. Those coordinates are saved with the listing and used to display a map, marker, and popup on the listing details page.

### Get feedback and validation

Flash messages let users know when an action succeeds or fails. Joi validates listing and review data on the server, while Bootstrap validation styles and a small client-side script help with form feedback in the browser.

---

## Technologies used

| Technology | How it is used |
|---|---|
| Node.js | Runs the server-side JavaScript |
| Express 5 | Handles the server, routes, and middleware |
| MongoDB | Stores application data |
| Mongoose | Defines the data models and works with MongoDB |
| EJS | Renders pages on the server |
| EJS-Mate | Provides reusable EJS layouts |
| Bootstrap 5 | Helps build the page layout and style forms |
| Passport | Handles user authentication |
| passport-local | Provides username-and-password authentication |
| passport-local-mongoose | Adds user registration and password helpers to the User model |
| express-session | Maintains user sessions |
| connect-mongo | Stores sessions in MongoDB |
| connect-flash | Displays one-time success and error messages |
| Joi | Validates listing and review data |
| Multer | Handles image uploads from forms |
| Cloudinary | Stores uploaded listing images |
| Mapbox SDK | Converts location text into geographic coordinates |
| Mapbox GL JS | Displays the map in the browser |
| method-override | Allows forms to send PUT and DELETE requests |

You can find the dependency versions and ranges in `package.json`.

---

## How the application is organized

WanderLust follows an MVC-style structure. In practical terms, the code is split into a few responsibilities:

- **Routes** decide which part of the application should handle a URL.
- **Middleware** runs checks before the main route handler, such as checking whether a user is logged in.
- **Controllers** contain the main logic for handling a request.
- **Models** describe the data stored in MongoDB.
- **Views** are the EJS templates sent back to the browser.

For example, when someone opens `/listings`, the request reaches the listing router. The router calls the listing controller, the controller gets the listing data through the Mongoose model, and then the EJS view uses that data to render the page.

```text
Browser
  |
  | GET /listings
  v
routes/listing.js
  |
  v
controllers/listing.js -> index()
  |
  v
models/listing.js -> Listing.find(...)
  |
  v
MongoDB
  |
  v
views/listings/index.ejs
  |
  v
HTML response to the browser
```

Creating a listing involves a few more steps because the image needs to be uploaded and the location needs to be geocoded:

```text
New Listing form
  |
  | POST /listings
  v
Authentication check
  |
  v
Multer + Cloudinary image upload
  |
  v
Joi validation
  |
  v
controllers/listing.js -> createListing()
  |
  +--> Mapbox geocoding
  |
  +--> Listing model -> MongoDB
  |
  v
Flash message and redirect
```

---

## Project structure

The main folders and files are organized like this:

```text
airbnb/
├── app.js
├── package.json
├── package-lock.json
├── schema.js
├── middleware.js
├── cloudConfig.js
│
├── controllers/
│   ├── listing.js
│   ├── review.js
│   └── users.js
│
├── models/
│   ├── listing.js
│   ├── review.js
│   └── user.js
│
├── routes/
│   ├── listing.js
│   ├── review.js
│   └── user.js
│
├── views/
│   ├── layouts/
│   │   └── boilerplate.ejs
│   ├── includes/
│   │   ├── navbar.ejs
│   │   ├── footer.ejs
│   │   └── flash.ejs
│   ├── listings/
│   │   ├── index.ejs
│   │   ├── show.ejs
│   │   ├── new.ejs
│   │   ├── edit.ejs
│   │   └── error.ejs
│   └── users/
│       ├── login.ejs
│       └── signup.ejs
│
├── public/
│   ├── css/
│   │   ├── style.css
│   │   └── rating.css
│   └── js/
│       ├── script.js
│       └── map.js
│
├── utils/
│   ├── expressError.js
│   └── wrapAsync.js
│
└── init/
    ├── index.js
    └── data.js
```

### Files worth knowing

| File or folder | What you'll find there |
|---|---|
| `app.js` | The main application setup: database connection, Express configuration, middleware, Passport, routers, and error handling |
| `cloudConfig.js` | Cloudinary setup and the Multer storage configuration |
| `schema.js` | Joi schemas used to validate listing and review data |
| `middleware.js` | Checks for login status, listing ownership, review authorship, and saved redirect URLs |
| `routes/` | The URLs supported by the application and the middleware used for each route |
| `controllers/` | The main logic for listings, reviews, and user actions |
| `models/` | Mongoose schemas for listings, reviews, and users |
| `views/` | EJS pages, shared layouts, and reusable page sections |
| `public/` | CSS and browser-side JavaScript |
| `utils/wrapAsync.js` | A helper that forwards errors from asynchronous route handlers to Express |
| `utils/expressError.js` | The custom error class used by the application |
| `init/` | Sample listing data and the script used to load it into a local database |

---

## Main application routes

These are the main routes defined in the project. The review routes are mounted under `/listings/:id/reviews`, so they receive the listing ID as part of the URL.

### Listings

| Method | Path | What it does | Who can use it |
|---|---|---|---|
| GET | `/listings` | Shows all listings or search results | Anyone |
| GET | `/listings/new` | Opens the form for a new listing | Logged-in users |
| POST | `/listings` | Creates a listing | Logged-in users |
| GET | `/listings/:id` | Shows one listing and its reviews | Anyone |
| GET | `/listings/:id/edit` | Opens the edit form | Listing owner |
| PUT | `/listings/:id` | Updates a listing | Listing owner |
| DELETE | `/listings/:id` | Deletes a listing | Listing owner |

### Reviews

| Method | Path | What it does | Who can use it |
|---|---|---|---|
| POST | `/listings/:id/reviews` | Adds a review to a listing | Logged-in users |
| DELETE | `/listings/:id/reviews/:reviewId` | Deletes a review | Review author |

### User accounts

| Method | Path | What it does | Who can use it |
|---|---|---|---|
| GET | `/signup` | Shows the signup page | Anyone |
| POST | `/signup` | Registers a new user | Anyone |
| GET | `/login` | Shows the login page | Anyone |
| POST | `/login` | Logs a user in | Anyone |
| GET | `/logout` | Logs the current user out | Logged-in session |

---

## Database models

MongoDB stores the application's data, and Mongoose defines how that data is structured. The model files are inside `models/`.

### Listing

A listing represents a property that someone has added to the application.

| Field | Description |
|---|---|
| `title` | Required listing title |
| `description` | Description of the property |
| `image.url` | URL of the uploaded image |
| `image.filename` | Cloudinary filename or public identifier |
| `price` | Listing price |
| `location` | Property location |
| `country` | Country where the property is located |
| `reviews` | References to the listing's Review documents |
| `owner` | Reference to the User who owns the listing |
| `geometry` | GeoJSON Point containing `[longitude, latitude]` |

### User

The User model stores account information. The email address is required, while `passport-local-mongoose` adds the username and password-related authentication fields and methods.

The application uses the authentication plugin to handle passwords; it does not store users' passwords as plain text.

### Review

A review belongs to a listing and was written by a user.

| Field | Description |
|---|---|
| `comment` | The review text |
| `rating` | Rating from 1 to 5 |
| `createdAt` | Date the review was created, with a default value |
| `author` | Reference to the User who wrote the review |

### How the models are connected

```text
User
  |
  | A user can own multiple listings
  v
Listing
  |
  | A listing can have multiple reviews
  v
Review
  |
  | Each review points back to its author
  v
User
```

A listing keeps references to its owner and reviews. Each review also stores a reference to the user who wrote it.

---

## A closer look at search

The search feature uses the listings page that was already part of the application. It does not need a separate search route.

The search form lives in `views/includes/navbar.ejs`. When a user submits a search, the form sends a GET request to `/listings` and includes the search text in a query parameter called `search`.

The `index` controller in `controllers/listing.js` reads that value and checks three fields: `title`, `location`, and `country`.

The query uses MongoDB's `$or` operator, so a listing appears if **any one** of those fields matches. `$regex` allows partial matches, and `$options: "i"` makes the search case-insensitive.

For example:

```text
/listings?search=goa
```

That request can return listings with `goa` in their title, location, or country. If the search box is empty, the controller retrieves all listings instead.

---

## Authentication and permissions

WanderLust uses Passport for authentication and Express middleware to protect actions that should only be available to certain users.

The authentication setup in `app.js` uses:

- `express-session` to keep track of a user's session.
- `connect-mongo` to store sessions in MongoDB.
- `passport` to initialize authentication and manage login sessions.
- `passport-local` for username-and-password login.
- `passport-local-mongoose` for user registration and password verification.
- `connect-flash` for temporary messages shown after an action.

### What happens when someone signs up or logs in?

1. A new user submits the signup form.
2. The signup route registers the user through `User.register()`.
3. Passport logs the newly registered user in.
4. When an existing user logs in, Passport checks the submitted credentials using the local strategy.
5. When the user logs out, Passport ends the login session.

### How protected actions work

The middleware in `middleware.js` checks whether a user is allowed to perform an action:

- `isLoggedIn` sends visitors who are not logged in to the login page.
- `isOwner` checks whether the logged-in user owns the listing being edited or deleted.
- `isReviewAuthor` checks whether the logged-in user wrote the review they are trying to delete.
- `saveRedirectUrl` preserves the page a visitor originally wanted to open, so the application can redirect them there after login.

In short, authentication checks **who is signed in**, while authorization checks **what that person is allowed to do**.

---

## Image uploads and maps

### Uploading listing images

Listing images are handled with Multer and Cloudinary. The listing form sends the image as multipart form data. Multer processes the upload, and the Cloudinary storage engine configured in `cloudConfig.js` sends the image to Cloudinary.

The controller then saves the image URL and filename in the listing document. The configured Cloudinary folder is `wanderlust_DEV`.

### Finding and displaying a listing's location

When a listing is created, the application sends its location text to Mapbox's geocoding service from `controllers/listing.js`. Mapbox returns geographic information, and the resulting GeoJSON geometry is saved with the listing.

On the listing details page:

1. `views/listings/show.ejs` makes the listing information and Mapbox token available to the page.
2. `public/js/map.js` creates the map.
3. The saved coordinates are used to position the map.
4. A marker and popup show the listing's location.

Mapbox GL JS is loaded through the shared EJS layout.

---

## Validation and error handling

The application checks incoming data before saving it and has a shared way to handle errors.

### Joi validation

The validation schemas are defined in `schema.js`:

- `listingSchema` checks listing information such as title, description, location, country, price, and image.
- `reviewSchema` checks the review comment and makes sure the rating is between 1 and 5.

The listing and review routers run the relevant validation middleware before calling the controller actions that create or update data.

### Handling asynchronous errors

`utils/wrapAsync.js` is a small helper for asynchronous route handlers. If a handler's promise is rejected, the helper passes the error to Express's error-handling middleware.

### Application errors

`utils/expressError.js` defines a custom error class that carries an HTTP status code and a message. The final error-handling middleware in `app.js` renders `views/listings/error.ejs`.

---

## Run the project on your computer

Want to try WanderLust locally? Follow these steps.

### What you'll need

Before starting, make sure you have:

- Node.js `22.23.5`, as specified in the project's `package.json`, or a compatible Node.js 22 release.
- npm.
- A MongoDB database and its connection string.
- A Cloudinary account for listing image uploads.
- A Mapbox access token for geocoding and maps.

### 1. Clone the repository

```bash
git clone https://github.com/sujal450/airbnb.git
cd airbnb
```

### 2. Install the dependencies

```bash
npm install
```

### 3. Create your `.env` file

In the project root, create a file named `.env`:

```bash
touch .env
```

Add your own configuration values. The next section shows the variable names the application expects.

### 4. Start the server

```bash
node app.js
```

Once the MongoDB connection succeeds, the Express server starts on port `8080`.

Open this address in your browser:

```text
http://localhost:8080/listings
```

If you have Nodemon installed, you can use it during development so the server restarts when files change:

```bash
npx nodemon app.js
```

---

## Environment variables

The application uses environment variables for its database connection and external services.

| Variable | What it is for |
|---|---|
| `ATLASDB_URL` | MongoDB connection string used by Mongoose and the session store |
| `SECRET` | Secret used for session-related security |
| `CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUD_API_KEY` | Your Cloudinary API key |
| `CLOUD_API_SECRET` | Your Cloudinary API secret |
| `MAP_TOKEN` | Mapbox access token used for geocoding and displaying maps |

Create a `.env` file with this structure:

```env
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_long_random_session_secret

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

MAP_TOKEN=your_mapbox_access_token
```

Replace the example values with your own credentials. Keep this file private.

**A quick security reminder:**

- Do not commit `.env` to GitHub.
- Do not share API keys or secrets in screenshots, public issues, or documentation.
- The project's `.gitignore` excludes `.env` and `node_modules/`.
- If you ever publish a secret by mistake, rotate it through the relevant service.

---

## Sample database data

The `init/` folder contains sample listing data and a script for adding it to a local MongoDB database:

- `init/data.js` contains the sample listings.
- `init/index.js` connects to a local database named `wanderlust` and inserts the sample data.

**Please check the script before running it.** It calls `Listing.deleteMany({})`, which deletes the existing listing documents in the database it connects to. It currently uses:

```text
mongodb://127.0.0.1:27017/wanderlust
```

It does not use the `ATLASDB_URL` environment variable.

If you want to load the sample data:

1. Open `init/index.js` and check the database URI.
2. Make sure it points to the local database you intend to use.
3. Remember that the script deletes existing listing documents in that database before inserting the sample data.
4. Check that the hard-coded owner ID belongs to a user in that database if you need the sample listings to have a valid owner.

Only run the script if you are happy for it to replace the listings in that local database:

```bash
node init/index.js
```

---

## Deployment

The project has been hosted with Render, with the source code maintained in GitHub.

To deploy your own copy using Render:

1. Push the project to a GitHub repository.
2. Create a Render Web Service and connect it to that repository.
3. Set the build command to `npm install`.
4. Set the start command to `node app.js` (or `npm start` if you add a start script).
5. Add the required environment variables in the Render dashboard.
6. Deploy the latest commit and check the deployment logs.
7. Open the service URL and test the main features.

Make sure your MongoDB configuration allows the deployed application to connect. You will also need working Cloudinary and Mapbox credentials in the Render environment.

One deployment detail to be aware of: the current `app.js` listens on port `8080` directly. Some hosting platforms provide the port through `process.env.PORT`. If your deployment environment requires that, update the server to use the provided port.

---

## Ideas for future improvements

There is always room to build on a project. Some features and improvements that could be added to WanderLust later include:

- Pagination so the listings page stays manageable as more properties are added.
- Filters and sorting, such as price range or property category.
- More search options and improved handling of search input.
- A booking or reservation flow.
- User profile and account-management pages.
- Automated tests for routes, controllers, and middleware.
- `start` and `dev` scripts in `package.json`.
- Better production configuration, including using `process.env.PORT`.
- Rate limiting and additional security settings.
- Further accessibility and responsive-design improvements.

These are suggestions for future work, not features that are currently implemented.

---

## About

**WanderLust** is a project built by **Sujal** while learning and working with full-stack web development.

- GitHub: [sujal450](https://github.com/sujal450)
- Repository: [WanderLust / Airbnb](https://github.com/sujal450/airbnb)

## License

The project's `package.json` specifies the **ISC License**.
