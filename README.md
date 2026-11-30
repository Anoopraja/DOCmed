# 💊 DOCmed — Online Medicine & Healthcare Platform

DOCmed is a MERN-stack based healthcare and medicine e-commerce platform designed to make medicines and healthcare services more accessible. It connects customers with medicine shop owners and provides a centralized platform for purchasing medicines and accessing healthcare services.

## 🚀 Features

### 👤 User
- User registration and login
- Browse and search medicines
- View medicine details
- Add medicines to cart
- Manage shopping cart
- Place and manage orders
- Manage user profile

### 🏪 Shop Owner
- Shop owner registration and login
- Manage medicine inventory
- Add, update and manage medicines
- Manage incoming orders
- Accept or reject customer orders

### 🛡️ Admin
- Admin authentication
- Manage users and shop owners
- Manage medicines and platform data
- Monitor platform activities

### 🩺 Healthcare Services
- Doctor consultation
- Emergency healthcare services
- Ambulance assistance

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB
- Mongoose

**Authentication & Security**
- JWT Authentication
- bcrypt.js
- Role-Based Access Control

**Payment**
- Razorpay (planned integration)

## 📂 Project Structure

```text
DOCmed/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── api/
│       ├── assets/
│       └── App.jsx
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
└── README.md
```

*The structure above is illustrative; adjust it to match the actual repository.*

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/Anoopraja/DOCmed.git
cd DOCmed
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

## 🔐 User Roles

| Role | Access |
|---|---|
| User | Browse medicines, cart and orders |
| Shop Owner | Manage inventory and orders |
| Admin | Manage and monitor the platform |

## 🎯 Project Goal

The main goal of DOCmed is to simplify medicine purchasing and healthcare access through a single digital platform while connecting customers, medicine retailers and healthcare services.

## 🔮 Future Improvements

- Razorpay payment integration
- Online doctor appointment booking
- Real-time order tracking
- Ambulance booking system
- Medicine prescription verification
- Delivery partner management
- Notifications and order updates

## 👨‍💻 Developer

**Developed by Anoop Raja**

GitHub: [@Anoopraja](https://github.com/Anoopraja)

---

⭐ If you find this project useful, consider giving it a star!

**DOCmed — Healthcare Made Accessible.**
