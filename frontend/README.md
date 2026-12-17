# Smart Blood Donation Management System (SBDMS)

A web-based blood donation management platform designed to connect blood donors, hospitals, and blood banks through an integrated system.

## About the Project

The Smart Blood Donation Management System (SBDMS) aims to simplify blood donation coordination, improve blood request management, and support efficient blood inventory management.

The system provides role-based access for donors, hospitals, blood banks, and administrators.

## Main Features

### 1. Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access control.

### 2. Donor Management
- Donor profile management.
- Blood group and availability information.
- Location information.
- Donation history.
- Matching blood requests.
- Ability to respond to blood requests.
- Notifications.

### 3. Hospital Management
- Hospital profile management.
- Create normal and emergency blood requests.
- Track submitted blood requests.
- Receive donor response notifications.

### 4. Blood Bank Management
- Blood bank profile management.
- Manage blood inventory.
- Track blood stock and expiry status.
- Inventory transaction records.
- Claim blood requests.
- Reserve, release, and issue blood.

### 5. Notification Management
- View notifications.
- Mark individual notifications as read.
- Mark all notifications as read.
- Notify hospitals about donor responses.

### 6. Location-Based Matching
- Store donor location information.
- Match donors using blood group and availability.
- Calculate geographical distance when location information is available.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

## Project Structure

```text
SBDMS/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- MongoDB
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/Devloper-Amit-Goswami/SBDMS.git
cd SBDMS
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure the backend environment variables in a `.env` file. Set the MongoDB connection URI and JWT secret according to your local or hosted environment.

Start the backend using the development script configured in `backend/package.json`.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite in your browser.

## User Roles

| Role | Responsibilities |
|---|---|
| DONOR | Manage profile, view matching requests, respond to requests and view donation history |
| HOSPITAL | Manage profile, submit blood requests and track request updates |
| BLOOD_BANK | Manage inventory, process requests and maintain transactions |
| ADMIN | System administration and management |

## Project Status

The core donor, hospital, and blood bank workflows have been implemented and tested. Remaining development and deployment work is ongoing.

## Developer

**Amit Goswami**

MCA Student

## Repository

https://github.com/Devloper-Amit-Goswami/SBDMS
