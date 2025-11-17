EdTech Learning Task Manager

A full-stack web application built for managing student learning tasks with strict role-based access control. Made as a take-home assignment for the Full-Stack Developer position.

Students can manage their learning tasks, while teachers can oversee tasks of students assigned to them.

⸻

Features

Authentication & Authorization
	•	Signup & Login using email + password
	•	Passwords hashed using bcrypt
	•	JWT-based authentication
	•	Middleware validates token on every protected API
	•	Student–Teacher association enforced in database and APIs

Role-Based Task Access Rules
	•	Students: can only view and manage their own tasks (CRUD)
	•	Teachers:
	•	Can view tasks of students assigned to them
	•	Can also view tasks created by themselves
	•	Can only update/delete tasks they personally created

Tasks
	•	Create tasks with title, description, and due date
	•	Update task progress
	•	Delete tasks
	•	Filter tasks by progress (frontend)
	•	Tasks sorted by latest create time

Frontend (React + Vite)
	•	Signup page
	•	Login page
	•	Dashboard page
	•	Clean center-aligned UI for all screens
	•	LocalStorage stores JWT + role + userId

Backend (Node + Express + MongoDB)
	•	Proper error handling middleware
	•	Validation using Joi
	•	Clean folder structure
	•	Teacher–Student relationship enforced by MongoDB schema
Project Structure
/EdTech-Task-Manager
   /client  → React Frontend
   /server  → Node + Express Backend
   README.md
Setup Instructions 

1. Clone the Repository   
git clone <your-repo-url>
cd EdTech-Task-Manager
Backend Setup (Node.js)

2. Install backend dependencies
cd server
npm install
3. Create .env file in /server
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/edtech_task_manager
JWT_SECRET=supersecret
JWT_EXPIRE=7d

4. Run backend
node server.js
if MongoDB is not running, start it:
brew services start mongodb-community

Frontend Setup (React + Vite)

5. Install frontend dependencies
cd ../client
npm install

6. Run frontend
npm run dev

Your app runs at:
http://localhost:5173

API Endpoints

Authentication
Method
POST
POST

Endpoint
/api/auth/signup
/api/auth/login

Description
Create account
Login and return JWT


Role Behavior Summary

Student
	•	Can only access /tasks belonging to them
	•	Cannot update/delete tasks they do not own
	•	Cannot create tasks for any other student/teacher

Teacher
	•	See:
	•	Tasks of all their assigned students
	•	Tasks they created themselves
	•	Can only update/delete tasks they personally created
	•	Cannot modify student-created tasks

⸻

Technologies Used

Frontend
	•	React
	•	Vite
	•	Tailwind CSS (optional)
	•	Axios

Backend
	•	Node.js
	•	Express.js
	•	MongoDB with Mongoose
	•	JWT Authentication
	•	bcrypt.js
	•	Joi Validation

⸻

How to Run the Project (Short Commands List)

Backend
cd server
npm install
node server.js

Frontend
cd client
npm install
npm run dev

Video Walkthrough Requirements (As per assignment)

Your video must show:
	1.	Login as Student & Teacher
	2.	Show how:
	•	Students see only their tasks
	•	Teachers see tasks of their assigned students
	3.	CRUD operations
	4.	Code walkthrough:
	•	Role checks in taskController
	•	JWT validation in authMiddleware
	•	Teacher–student association rules

⸻

AI Usage Disclosure (Required)

AI helped with:
	•	Generating parts of the backend and frontend boilerplate
	•	Creating the structure of README
	•	Debugging authorization logic and task filtering

I implemented or fixed:
	•	JWT handling
	•	React dashboard logic
	•	Role-based filtering
	•	Student–teacher assignment validation
	•	Task CRUD integration in frontend

I understand every part of the submitted code.

⸻

Author

Chaitanya Mannem
