# WanderLust

**Live demo:** [wanderlust-ebro.onrender.com](https://wanderlust-ebro.onrender.com)

> Hosted on Render's free plan: the first visit after a period of inactivity can take 30–50 seconds while the server wakes up.

A full-stack website built with HTML, CSS, JavaScript, Node.js, Express.js, EJS, and MongoDB.

📚 Table of Contents

About

Features

Tech Stack

Setup Instructions

Usage

Contributing


🌐 About
This project is a dynamic website built to showcase Node.js with Express.js as the server framework, EJS for templating, and MongoDB as the database. The website has a clean UI built with HTML, CSS, and JavaScript, with support for CRUD operations and dynamic content rendering.

✨ Features
Responsive and modern design.

Dynamic page rendering with EJS templates.

Backend powered by Node.js and Express.js.

MongoDB integration for persistent data storage.

User-friendly routes and middleware handling.

Modular and maintainable project structure.

🛠 Tech Stack
Frontend: HTML, CSS, JavaScript

Backend: Node.js, Express.js

Templating: EJS

Database: MongoDB (with Mongoose)

Other: dotenv for environment variables, body-parser, and more.

🚀 Setup Instructions

Prerequisites

Node.js and npm installed
MongoDB installed or an active MongoDB Atlas connection

📖 Usage

Add, edit, and delete records (CRUD).

View dynamically rendered content.

Interact with the site’s features powered by MongoDB.

🤝 Contributing

Fork the repository.

Create a new branch (git checkout -b feature-branch).

Commit your changes (git commit -m 'Add new feature').

Push to the branch (git push origin feature-branch).

Open a pull request.


---

## Running locally

**With Docker (easiest):** needs only Docker.

```bash
cp .env.example .env          # set SECRET to any long random string
docker compose up --build     # app on http://localhost:8080
docker compose exec app npm run seed   # optional sample listings + demo user
```

**Without Docker:** needs Node 20+ and a MongoDB (local or Atlas).

```bash
cp .env.example .env          # set ATLASDB_URL and SECRET
npm install
npm run seed                  # optional
npm start                     # or: npm run dev (auto-restart)
```

No API keys are required:

- **Maps** use [Leaflet](https://leafletjs.com) with OpenStreetMap tiles, and locations are geocoded with OpenStreetMap's free [Nominatim](https://nominatim.org) service.
- **Image uploads** go to Cloudinary when `CLOUDINARY_URL` (or `CLOUD_NAME`, `CLOUD_API_KEY` and `CLOUD_API_SECRET`) is set, and to the local `uploads/` folder otherwise.

## Deploying to Render (free)

1. In MongoDB Atlas, create a database user and, under **Network Access**, allow `0.0.0.0/0` (Render's free plan has no fixed IP).
2. Push this repo to GitHub.
3. In Render: **New → Blueprint**, pick the repo. `render.yaml` sets everything up; paste your `ATLASDB_URL` (and `CLOUDINARY_URL`, recommended, since Render's free disk is wiped on each deploy).
4. Optional: seed sample data from your machine with `ATLASDB_URL=<atlas url> npm run seed`.

The `Dockerfile` also works as-is on Railway, Fly.io, or any VPS.
