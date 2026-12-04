# Wanderlust

Wanderlust is a travel-listing web application built with Node.js, Express, MongoDB/Mongoose and EJS. It includes user registration and login with Passport, listing management, image uploads, and reviews.

## Technology

- Node.js and Express
- MongoDB and Mongoose
- EJS, HTML, CSS, JavaScript and Bootstrap
- Passport authentication
- Multer for image uploads
- Cloudinary image storage (optional)

## Requirements

- Node.js 24 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Open the project folder in your terminal.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Set `ATLASDB_URL` to your MongoDB connection string and set `SECRET` to a long random value.
5. Start the application:

   ```powershell
   npm start
   ```

6. Open [http://localhost:8080](http://localhost:8080).

The application waits until MongoDB connects before opening the web server.

## Image uploads

Image uploads work in either of two modes:

- **Local mode:** When Cloudinary credentials are not configured, uploaded JPEG and PNG images are saved under `public/uploads`.
- **Cloudinary mode:** When all three Cloudinary environment variables are configured, images are uploaded to Cloudinary.

The local uploads directory is generated automatically and is excluded from Git. The application limits uploads to 5 MB and accepts JPEG and PNG files.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `ATLASDB_URL` | Yes | MongoDB connection string |
| `SECRET` | Yes | Express session and session-store encryption secret |
| `PORT` | No | HTTP port; defaults to 8080 |
| `NODE_ENV` | No | Runtime environment |
| `SEED_OWNER_ID` | No | Optional ObjectId of a registered user for sample listings. By default, the first registered user is selected. |
| `CLOUD_NAME` | Optional | Cloudinary cloud name |
| `CLOUD_API_KEY` | Optional | Cloudinary API key |
| `CLOUD_API_SECRET` | Optional | Cloudinary API secret |

Never commit `.env`, production secrets, database credentials, or Cloudinary credentials.

## Sample data

1. Start the application with `npm start`.
2. Register an account at [http://localhost:8080/signup](http://localhost:8080/signup).
3. Stop is not required; open another terminal in the project folder and run:

   ```powershell
   node init/index.js
   ```

The seed script automatically assigns sample listings to the first registered user. You do not need to copy a MongoDB ObjectId into `.env`.

To assign listings to a different registered user, optionally set `SEED_OWNER_ID` in `.env`.

The script does not delete existing records by default. If that owner already has listings, it will leave the database unchanged. To replace only that owner's listings, run `node init/index.js --reset`. Do not run the reset option against production data.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the application |
| `npm run dev` | Start with Node's watch mode |
| `npm test` | Run automated tests |
| `npm run seed` | Insert sample listings for the configured/default owner |
