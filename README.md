# SlotSwapper - Peer-to-Peer Time Slot Scheduling

A full-stack web application that lets users swap time slots with each other. Built for the ServiceHive Full Stack Intern technical challenge.

**🔗 Live Demo**: [Coming Soon]

**👨‍💻 Developer**: Venkatesh M  
**📧 Contact**: [venkat42005@gmail.com]  
**🔗 GitHub**: https://github.com/venkatesh2005

## Overview

SlotSwapper lets users manage their calendar events and swap time slots with other users. For example, if you have a meeting on Tuesday but prefer Wednesday's time slot from another user, you can request a swap!

## Tech Stack

**Frontend:**
- React 18
- Tailwind CSS
- React Router

**Backend:**
- Node.js & Express.js
- PostgreSQL
- JWT Authentication
- bcryptjs for password hashing

## Features

### User Authentication
- Sign up with name, email, and password
- Login with JWT tokens
- Protected routes

### Calendar Management
- Create, edit, and delete events
- Mark events as "SWAPPABLE" or "BUSY"
- View all your events

### Swap Functionality
- Browse swappable slots from other users
- Request to swap your slot with someone else's
- Accept or reject incoming swap requests
- Events automatically exchange ownership when swap is accepted

## Database Schema

### Users Table
```sql
id (SERIAL PRIMARY KEY)
name (VARCHAR)
email (VARCHAR UNIQUE)
password (VARCHAR - hashed)
created_at (TIMESTAMP)
```

### Events Table
```sql
id (SERIAL PRIMARY KEY)
user_id (INTEGER - foreign key to users)
title (VARCHAR)
start_time (TIMESTAMP)
end_time (TIMESTAMP)
status (ENUM: 'BUSY', 'SWAPPABLE', 'SWAP_PENDING')
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### Swap Requests Table
```sql
id (SERIAL PRIMARY KEY)
requester_id (INTEGER - foreign key to users)
requester_slot_id (INTEGER - foreign key to events)
owner_id (INTEGER - foreign key to users)
owner_slot_id (INTEGER - foreign key to events)
status (ENUM: 'PENDING', 'ACCEPTED', 'REJECTED')
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v15 or higher)
- npm

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a PostgreSQL database:
```sql
CREATE DATABASE slotswapper;
```

4. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update with your database credentials:
```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/slotswapper
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

5. Initialize the database:
```bash
npm run init-db
```

6. Start the backend server:
```bash
npm run dev
```

Backend runs at http://localhost:5000

### Frontend Setup

1. Open a new terminal and navigate to frontend:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend runs at http://localhost:3000

## API Endpoints & How to Use Them

Base URL: `http://localhost:5000/api`

### Authentication (No token required)

**1. Create Account - POST /api/auth/signup**

How to use: Send user details to create a new account
```json
{
  "name": "Venkatesh M",
  "email": "venkat@example.com",
  "password": "password123"
}
```
Returns: JWT token (save this! you'll need it for other requests) and user info

**2. Login - POST /api/auth/login**

How to use: Login with your credentials
```json
{
  "email": "venkat@example.com",
  "password": "password123"
}
```
Returns: JWT token and user info

---

### Events (Token required in header: `Authorization: Bearer <token>`)

**3. Get All Your Events - GET /api/events**

How to use: Just send GET request with your token, no body needed
Returns: List of all your events

**4. Get Single Event - GET /api/events/:id**

How to use: Replace `:id` with actual event ID (e.g., `/api/events/1`)
Returns: Single event details

**5. Create Event - POST /api/events**

How to use: Send event details
```json
{  "title": "Team Meeting",
  "startTime": "2025-11-10T10:00:00.000Z",
  "endTime": "2025-11-10T11:00:00.000Z",
  "status": "SWAPPABLE"
}
```
Note: Status can be "BUSY" or "SWAPPABLE"
Returns: Created event with ID

**6. Update Event - PUT /api/events/:id**

How to use: Send complete event data to replace existing one
```json
{
  "title": "Updated Meeting",
  "startTime": "2025-11-10T10:00:00.000Z",
  "endTime": "2025-11-10T11:00:00.000Z",
  "status": "BUSY"
}
```
Returns: Updated event

**7. Change Event Status - PATCH /api/events/:id/status**

How to use: Just update the status without changing other fields
```json
{
  "status": "SWAPPABLE"
}
```
Returns: Updated event

**8. Delete Event - DELETE /api/events/:id**

How to use: Send DELETE request with event ID
Returns: Success message

---

### Swaps (Token required)

**9. Browse Swappable Slots - GET /api/swappable-slots**

How to use: Get list of slots other users marked as swappable
Returns: List of events from other users that are available for swapping

**10. Request a Swap - POST /api/swap-request**

How to use: Offer one of your slots in exchange for someone else's slot
```json
{
  "mySlotId": 1,
  "theirSlotId": 3
}
```
Both events will become "SWAP_PENDING"
Returns: Created swap request with PENDING status

**11. View Incoming Requests - GET /api/swap-requests/incoming**

How to use: See who wants to swap with your slots
Returns: List of requests where someone wants your slot

**12. View Outgoing Requests - GET /api/swap-requests/outgoing**

How to use: See the swap requests you sent to others
Returns: List of requests you created

**13. Accept/Reject Swap - POST /api/swap-response/:requestId**

How to use: Respond to someone's swap request

To accept (events will exchange owners):
```json
{
  "accept": true
}
```

To reject (events go back to SWAPPABLE):
```json
{
  "accept": false
}
```
Returns: Updated swap request with ACCEPTED or REJECTED status

---

### Testing with Postman or Thunder Client

1. First, signup or login to get your token
2. Copy the token from the response
3. For all other requests, add header: `Authorization: Bearer <paste_token_here>`
4. Make sure to set `Content-Type: application/json` for POST/PUT/PATCH requests

## How It Works

### Swap Flow

1. **User A** creates an event and marks it as SWAPPABLE
2. **User B** creates an event and marks it as SWAPPABLE
3. **User A** goes to Marketplace and sees User B's event
4. **User A** clicks "Request Swap" and selects their own event to offer
5. Both events become SWAP_PENDING
6. **User B** sees the incoming request in the Requests page
7. **User B** can Accept or Reject:
   - **Accept**: Events exchange ownership (User A gets B's event, User B gets A's event)
   - **Reject**: Both events go back to SWAPPABLE

## Testing the Application

1. Create two user accounts (e.g., venkatesh@test.com and suresh@test.com)
2. As Venkatesh, create an event and mark it SWAPPABLE
3. As Suresh, create an event and mark it SWAPPABLE
4. As Venkatesh, go to Marketplace and request Suresh's slot
5. As Suresh, go to Requests and accept Venkatesh's request
6. Check both calendars - events should be swapped!

## Design Decisions

### Why PostgreSQL?
- ACID compliance for swap transactions
- Relational data fits the user-event-swap structure
- Support for ENUM types for status fields

### Why JWT?
- Stateless authentication
- Easy to scale
- Works well with React

### Transaction Safety
All swap operations use PostgreSQL transactions to ensure:
- Both slots update together (atomic operations)
- No partial updates if something fails
- Prevents race conditions

### Status Management
Events have three statuses:
- **BUSY**: Normal event
- **SWAPPABLE**: Available for swapping
- **SWAP_PENDING**: Currently in a swap negotiation

This prevents the same slot from being used in multiple swap requests.

## Challenges Faced

1. **Complex Swap Logic** - The hardest part was implementing the swap acceptance logic. When a swap is accepted, we need to exchange the user_id (owner) of both events, set both events to BUSY, update the swap request status, all in a single transaction.

2. **Preventing Conflicts** - Need to prevent users from creating multiple swap requests with the same slot. Solution was to check for existing SWAP_PENDING status.

3. **State Management** - Frontend needed to update after swap operations without page refresh. Used proper React state management and re-fetching data after operations.

## Assumptions

- All times stored in UTC
- Events transfer completely (including title and times) when swapped
- Only one pending swap request per slot at a time
- Users can only swap SWAPPABLE slots
- Password minimum length: 6 characters
- JWT tokens expire after 7 days

## Future Improvements

If I had more time, I would add:
- Email notifications for swap requests
- Calendar view (visual calendar instead of list)
- Search and filter functionality
- Unit tests for backend logic

## Project Structure

```
ServiceHive-Assignment/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   └── swap.js
│   ├── scripts/
│   │   └── initDb.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Notes

- Make sure PostgreSQL is running before starting the backend
- Backend must be running before starting the frontend
- Check console logs for any errors
- Clear localStorage if you have authentication issues

---

## Deployment Guide (Free Hosting)

### Option 1: Render (Recommended - Free Tier Available)

**Backend Deployment:**
1. Go to [Render.com](https://render.com/) and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: `slotswapper-backend`
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `JWT_SECRET=your_random_secret`
   - `DATABASE_URL` (from Render PostgreSQL - see below)
6. Click "Create Web Service"

**Database Setup:**
1. From Render dashboard, click "New +" → "PostgreSQL"
2. Name it `slotswapper-db`
3. Copy the "Internal Database URL"
4. Add this URL to your backend's `DATABASE_URL` environment variable
5. Access database console and run the init script from `backend/scripts/initDb.js`

**Frontend Deployment:**
1. Click "New +" → "Static Site"
2. Connect your GitHub repository
3. Configure:
   - Name: `slotswapper-frontend`
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
4. Add Environment Variable:
   - `VITE_API_URL=https://your-backend-url.onrender.com/api`
5. Update `frontend/src/services/api.js` to use `import.meta.env.VITE_API_URL`

### Option 2: Railway (Easy Setup)

1. Go to [Railway.app](https://railway.app/)
2. Click "Start a New Project"
3. Select "Deploy from GitHub repo"
4. Add PostgreSQL database from Railway's marketplace
5. Deploy backend and frontend separately with similar configuration

### Option 3: Vercel (Frontend) + Supabase (Database) + Railway (Backend)

- **Frontend**: Deploy to Vercel (free, excellent for React apps)
- **Database**: Use Supabase free PostgreSQL
- **Backend**: Deploy to Railway or Render

---

## 📝 Deliverables Checklist

✅ **GitHub Repository**: Public repository with complete code  
✅ **Project Overview**: Comprehensive description of SlotSwapper and design choices  
✅ **Setup Instructions**: Step-by-step local setup guide for backend and frontend  
✅ **API Documentation**: Complete list of all endpoints with usage examples  
✅ **Assumptions & Challenges**: Documented in sections above  
✅ **Live Demo**: [Deployment in progress]

---

## 📧 Questions or Issues?

If you have any questions about the code or setup, please:
1. Check the README sections above
2. Review the code comments
3. Contact me via GitHub or email

Thank you for reviewing my submission! 🚀