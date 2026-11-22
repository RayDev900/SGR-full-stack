<h1>🍽️ Reservation Management System</h1>
<p>
  <a href="https://sgr-full-stack.vercel.app/" target="_blank">
    🚀 View Live Application
  </a>
</p>

<h2>📖 Description</h2>
<p>
This project is a restaurant reservation management system developed as a personal portfolio project.
It simulates a real-world environment where reservations, users, areas, and tables must be managed efficiently,
avoiding conflicts and improving operational organization.
</p>

<p>
The system addresses common issues such as double bookings, poor table allocation,
lack of user role control, and the absence of analytical data for decision-making.
</p>

<h2>📸 Screenshots</h2>

<details>
  <summary>📷 View Screenshots (Click to expand)</summary>

  <br/>

  <h3>🏠 Landing Page</h3>
  <p>Main entry point of the application where users can explore the platform.</p>
  <img src="./asset/landing.png" width="800"/>

  <h3>📊 Admin Dashboard</h3>
  <p>Provides full control over users, reservations, tables, and analytics.</p>
  <img src="./asset/admin.png" width="800"/>

  <h3>📅 Reservation System</h3>
  <p>Interface for creating and managing reservations with automatic validation.</p>
  <img src="./asset/reservations.png" width="800"/>

  <h3>👤 User Profile</h3>
  <p>Personal dashboard where users can view their reservation history, manage bookings, and access account information.</p>
  <img src="./asset/user.png" width="800"/>
</details>

<hr/>

<h2>❗ Problem Statement</h2>
<ul>
  <li>Duplicate reservations and scheduling conflicts</li>
  <li>Poor table availability management</li>
  <li>Lack of area-based organization</li>
  <li>No role-based access control</li>
  <li>No analytics to understand demand patterns</li>
</ul>

<hr/>

<h2>💡 Solution</h2>
<p>A reservation management system was implemented with business logic that:</p>
<ul>
  <li>Prevents reservation overlaps automatically</li>
  <li>Assigns tables based on availability within a selected area</li>
  <li>Manages different user roles</li>
  <li>Provides key business metrics</li>
  <li>Improves both customer and staff experience</li>
</ul>

<hr/>

<h2>⚙️ Key Features</h2>

<h3>🧾 Reservation Management</h3>
<ul>
  <li>Create reservations</li>
  <li>Cancel reservations</li>
  <li>Automatic validation to prevent duplicates</li>
  <li>Minimum reservation duration: 1 hour</li>
  <li>Automatic table assignment based on availability and area</li>
</ul>

<h3>👥 User Management</h3>
<ul>
  <li>Create and manage users</li>
  <li>View reservation history per user</li>
</ul>

<h3>🏢 Restaurant Management</h3>
<ul>
  <li>Manage areas</li>
  <li>Manage tables</li>
</ul>

<h3>📊 Analytics</h3>
<ul>
  <li>Weekly reservations</li>
  <li>Monthly reservations</li>
  <li>Cancellation rate</li>
  <li>Most demanded areas</li>
</ul>

<hr/>

<h2>🔐 Authentication & Authorization</h2>
<p>
The system uses JWT-based authentication with passwords hashed using <strong>bcrypt</strong>.
</p>

<h3>User Roles</h3>
<ul>
  <li>
    <strong>Admin</strong>
    <ul>
      <li>Access to analytics dashboard</li>
      <li>Full management of Users, Reservations, Areas, Tables</li>
      <li>View users' reservation history</li>
    </ul>
  </li>

  <li>
    <strong>Employee</strong>
    <ul>
      <li>Create reservations</li>
      <li>Manage existing reservations</li>
    </ul>
  </li>

  <li>
    <strong>User</strong>
    <ul>
      <li>Create reservations</li>
      <li>Cancel reservations</li>
      <li>View personal reservation history</li>
    </ul>
  </li>
</ul>

<hr/>

<h2>🧠 Business Logic</h2>
<ul>
  <li>Prevention of duplicate reservations within the same time slot</li>
  <li>Automatic availability management</li>
  <li>Dynamic table assignment within areas</li>
  <li>Minimum reservation duration enforcement</li>
  <li>Role-Based Access Control (RBAC)</li>
</ul>

<hr/>

<h2>🏗️ Architecture</h2>
<ul>
  <li><strong>Pattern:</strong> MVC (Model - View - Controller)</li>
  <li><strong>Frontend:</strong> React + React Router + CSS</li>
  <li><strong>Backend:</strong> Node.js + Express</li>
  <li><strong>Database:</strong> PostgreSQL (raw queries, no ORM)</li>
  <li><strong>Authentication:</strong> JWT + bcrypt</li>
</ul>

<h2>📁 Project Structure</h2>

<pre>
reservation-system/
│
├── Backend/
│   ├── src/
│   │   ├── Config/           # Configuration (DB, environment variables)
│   │   ├── Middlewares/      # Authentication, validations, etc.
│   │   ├── Modules/          # Feature-based modular architecture
│   │   │   ├── areas/        # Area management
│   │   │   ├── auth/         # Authentication logic
│   │   │   ├── reservations/ # Reservation logic
│   │   │   ├── stats/        # Analytics
│   │   │   ├── tables/       # Table management
│   │   │   └── users/        # User management
│   │   ├── utils/            # Helper functions
│   │   └── app.js            # Server entry point
│   │
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/ (sgr-app)
│   ├── public/
│   ├── src/
│   │   ├── api/              # API communication
│   │   ├── assets/           # Static resources
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Role-based views
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── employee/
│   │   │   ├── landing/
│   │   │   └── user/
│   │   ├── utils/            # Helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles/
│   │
│   ├── package.json
│   └── dist/
│
└── README.md
</pre>

<h2>🧩 Backend Architecture</h2>

<p>
The backend follows a <strong>feature-based modular architecture</strong>, organizing code by domain
instead of a flat MVC structure.
</p>

<p>
Each module (<code>areas</code>, <code>reservations</code>, <code>users</code>, etc.) encapsulates its own logic, which allows:
</p>

<ul>
  <li>Independent feature scalability</li>
  <li>Cleaner and more maintainable code</li>
  <li>Reduced coupling between components</li>
</ul>

<hr/>

<h2>🎨 Frontend Structure</h2>

<p>
The frontend is organized based on <strong>user roles</strong>:
</p>

<ul>
  <li><strong>admin/</strong> → Administration panel</li>
  <li><strong>employee/</strong> → Reservation management</li>
  <li><strong>user/</strong> → Customer interface</li>
  <li><strong>auth/</strong> → Authentication</li>
  <li><strong>landing/</strong> → Public page</li>
</ul>

<p>
This structure improves scalability and maintains a clear <strong>separation of concerns</strong>.
</p>

<h2>💻 Run locally</h2>

<p><strong>1. Backend</strong></p>
<pre>
cd Backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
# Edit .env and set DATABASE_URL (PostgreSQL), JWT_SECRET_KEY and JWT_EXPIRES
npm start                 # http://localhost:10000/test
</pre>

<p><strong>2. Frontend</strong></p>
<pre>
cd Frontend/sgr-app
npm install
# .env already points VITE_API_URL to http://localhost:10000
npm run dev
</pre>

<p>
The backend needs a reachable PostgreSQL database. If <code>DATABASE_URL</code> is missing, the server
still starts but every database-backed endpoint fails with <code>ECONNREFUSED :5432</code>.
Use a remote connection string (as in deployment) or a local PostgreSQL instance.
</p>

<hr/>

<h2>🚀 Deployment</h2>

<p>
The application is deployed and fully functional.
</p>

<p>
  <a href="https://sgr-full-stack.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Demo-View%20App-00c853?style=for-the-badge&logo=vercel" />
  </a>
</p>

<p><strong>Environment variables</strong></p>
<table>
  <thead><tr><th>Variable</th><th>Where</th><th>Purpose</th></tr></thead>
  <tbody>
    <tr><td><code>DATABASE_URL</code></td><td>Backend</td><td>PostgreSQL connection string (required)</td></tr>
    <tr><td><code>JWT_SECRET_KEY</code></td><td>Backend</td><td>Long random secret used to sign tokens (required)</td></tr>
    <tr><td><code>JWT_EXPIRES</code></td><td>Backend</td><td>Token lifetime, e.g. <code>2h</code> (default)</td></tr>
    <tr><td><code>PORT</code></td><td>Backend</td><td>Listen port (Render uses 10000)</td></tr>
    <tr><td><code>CORS_ORIGINS</code></td><td>Backend</td><td>Extra allowed origins, comma separated</td></tr>
    <tr><td><code>CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET</code></td><td>Backend</td><td>Profile photo uploads. Without them, photos are stored as data URLs (max 2 MB)</td></tr>
    <tr><td><code>VITE_API_URL</code></td><td>Frontend</td><td>Backend base URL, e.g. <code>https://your-api.onrender.com</code></td></tr>
  </tbody>
</table>

<p><strong>Backend (Render / Node host)</strong></p>
<pre>
npm install
npm run migrate        # applies idempotent SQL migrations (adds users.foto_url)
npm start
</pre>
<ul>
  <li>Expose <code>GET /health</code> for the platform health check.</li>
  <li>RBAC runs on the server: <code>1</code> admin, <code>2</code> employee, <code>3</code> user.</li>
  <li>Photo uploads accept JPG/PNG/WebP up to 2 MB and are resized to 512px on Cloudinary.</li>
</ul>

<p><strong>Frontend (Vercel)</strong></p>
<pre>
cd Frontend/sgr-app
npm install
npm run build          # output: dist/
</pre>
<ul>
  <li>Set <code>VITE_API_URL</code> in the Vercel dashboard before building.</li>
  <li><code>vercel.json</code> rewrites unknown paths to <code>index.html</code> so client-side routes work on refresh.</li>
</ul>

<hr/>

<h2>🔮 Future Improvements</h2>

<ul>
  <li>Event management system</li>
  <li>Enhanced analytics dashboard</li>
  <li>UI/UX improvements</li>
</ul>

<h2>📚 Key Learnings</h2>

<p>During the development of this project:</p>

<ul>
  <li>Implementation of real-world business logic</li>
  <li>Role-Based Access Control (RBAC) design</li>
  <li>Secure authentication using JWT</li>
  <li>Relational data modeling in PostgreSQL</li>
  <li>Scalable backend architecture using modular design</li>
</ul>

<hr/>

<h2>⭐ Final Notes</h2>

<p>
This project goes beyond a simple CRUD application by incorporating real business logic,
validation rules, automation, and a scalable architecture.
</p>
