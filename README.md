# 🏡 StayEase – Property Booking Platform

StayEase is a full-stack property booking platform where users can
explore properties, create listings, and manage their bookings.

The project is built using **Node.js, Express.js, MongoDB and EJS**
following the **MVC architecture**.

---

## 🚀 Features

### 👤 User Authentication

- User registration and login
- Secure authentication
- User sessions
- Protected routes
- Authorization for user-specific operations

### 🏠 Property Listings

- Create property listings
- View all available properties
- View individual property details
- Edit existing listings
- Delete listings
- Manage property information

### ⭐ Reviews & Ratings

- Add reviews for properties
- View reviews
- Rating functionality
- Manage user-generated reviews

### 🔐 Authorization

- Only authenticated users can perform protected operations
- Users can manage their own listings
- Access control for listing and review operations

---

## 🛠️ Tech Stack

### Frontend

- HTML
- CSS
- JavaScript
- EJS
- Bootstrap

### Backend

- Node.js
- Express.js

### Database

- MongoDB
- Mongoose

### Authentication & Tools

- Passport.js
- Express Session
- Git
- GitHub

---

## 🏗️ Architecture

The application follows the **MVC (Model-View-Controller) architecture**.

```text
                    StayEase
                       │
          ┌────────────┴────────────┐
          │                         │
       Frontend                  Backend
          │                         │
     EJS Templates             Express.js
          │                         │
          │                  ┌──────┴──────┐
          │                  │             │
       Views              Routes       Controllers
          │                  │             │
          └──────────────────┴─────────────┘
                         │
                      Mongoose
                         │
                      MongoDB
