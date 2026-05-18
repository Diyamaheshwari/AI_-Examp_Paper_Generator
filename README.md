# AI Exam Paper Generator

An intelligent, full-stack application designed to generate, manage, and export examination papers using artificial intelligence. This platform streamlines the process of creating customized assessments for educators, providing dynamic question generation, structured templates, and automated formatting.

## Features

- **AI-Powered Generation**: Instantly generate context-aware questions based on topics, difficulty levels, and syllabus constraints.
- **Interactive Question Management**: Edit, reorder, and refine generated questions in an intuitive user interface.
- **Export & Preview**: Preview the generated paper in real-time and export to standardized formats.
- **Role-Based Access**: Secure dashboard for educators with authentication and profile settings.
- **Quota Monitoring**: Built-in monitoring for AI usage quotas.

## Tech Stack

### Frontend
- **React.js (Vite)**: High-performance frontend framework.
- **Tailwind CSS / Vanilla CSS modules**: For responsive, modern styling.
- **React Router**: For seamless client-side navigation.

### Backend
- **Laravel (PHP)**: Robust, scalable REST API.
- **MySQL**: Relational database for storing user profiles, subjects, topics, and generated papers.
- **Gemini API / OpenAI**: AI integration for content generation.

## Project Structure

- `/frontend` - Contains the React.js client application.
- `/backend` - Contains the Laravel server application, including database migrations and API routes.

## Setup Instructions

### Backend Setup
1. Navigate to the `backend` directory.
2. Run `composer install` to install PHP dependencies.
3. Copy `.env.example` to `.env` and configure your database and AI API keys.
4. Run `php artisan key:generate`.
5. Run `php artisan migrate` to set up the database schema.
6. Start the local server using `php artisan serve`.

### Frontend Setup
1. Navigate to the `frontend` directory.
2. Run `npm install` to install JavaScript dependencies.
3. Start the development server using `npm run dev`.

## License
MIT
