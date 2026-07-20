# Wonderlust

A full-stack travel listing web application built using Node.js, Express.js, MongoDB, EJS, Passport.js, and Cloudinary.

## Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- EJS
- Passport.js
- Cloudinary
- Docker

---

# Docker Image

Docker Hub Repository:

yaminipatil12345/wonderlust

## Pull Image

```bash
docker pull yaminipatil12345/wonderlust:latest
```

## Create .env

Create a `.env` file with the following variables:

```env
ATLASDB_URL=your_mongodb_url

SECRET=your_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name

CLOUDINARY_API_KEY=your_api_key

CLOUDINARY_API_SECRET=your_api_secret
```

## Run Docker Container

```bash
docker run -d --env-file .env -p 8080:8080 yaminipatil12345/wonderlust:latest
```

Open in browser:

```
http://localhost:8080
```

---

## Local Setup

```bash
npm install
```

```bash
npm start
```