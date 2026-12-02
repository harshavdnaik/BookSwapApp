# BookSwapApp 📚

**A mobile platform for college students to buy, sell, and exchange academic books.**

BookSwapApp is a React Native application built with Expo that helps college students connect with other students to find affordable academic books, list books they no longer need, and request book purchases or exchanges.

Instead of relying on informal group chats or searching for books manually, students can browse available listings and manage book requests through one application.

## ✨ Features

- **User Authentication:** Register and log in using Firebase Authentication.
- **Browse Books:** View available book listings from other students.
- **Search and Filters:** Find books by title, author, subject, semester, listing type, condition, and maximum price.
- **Create Listings:** Add books for sale, exchange, or both.
- **Book Images:** Upload and display book images using Cloudinary.
- **Book Details:** View book information, descriptions, condition, and price.
- **Request Management:** Send sale or exchange requests to book owners.
- **Incoming Requests:** Accept or reject requests received from other students.
- **My Requests:** Track requests submitted by the logged-in student.
- **Exchange Workflow:** Offer one of your own listed books in exchange for another book.
- **Contact Details:** After a request is accepted, the participating students can view each other's email addresses to coordinate the handover.

## 🛠️ Tech Stack

| Technology              | Purpose                          |
| ----------------------- | -------------------------------- |
| React Native            | Mobile application development   |
| Expo                    | Development and app tooling      |
| JavaScript              | Application logic                |
| Firebase Authentication | User registration and login      |
| Cloud Firestore         | Store users, books, and requests |
| Cloudinary              | Book image uploads and hosting   |

## 🏗️ How It Works

1. A student registers or logs in.
2. The student browses available book listings.
3. A student can create a listing for a book they want to sell or exchange.
4. Another student can send a sale request or offer a book for exchange.
5. The book owner reviews the incoming request and accepts or rejects it.
6. When accepted, the requested book is marked as reserved.
7. Both students can view the contact email details and coordinate the exchange or sale offline.

## 🗂️ Project Structure

```text
BookSwapApp/
├── App.js
├── index.js
├── src/
│   ├── firebase.js
│   ├── screens/
│   ├── services/
│   └── components/
├── screenshots/
├── assets/
├── app.json
├── package.json
└── README.md
```

_The structure above is a simplified overview. Update it to match the actual folders and files in your repository._

## ⚙️ Getting Started

### Prerequisites

- Node.js and npm
- Expo-compatible development environment
- Firebase account
- Cloudinary account

### Installation

1. Clone the repository:

```bash
git clone https://github.com/harshavdnaik/BookSwapApp.git
```

2. Navigate to the project folder:

```bash
cd BookSwapApp
```

3. Install dependencies:

```bash
npm install
```

4. Configure your own Firebase project and Cloudinary upload settings. Do not use another developer's credentials.

5. Start the Expo development server:

```bash
npx expo start
```

Follow the Expo instructions to run the application on a compatible device or emulator.

## 📌 Project Scope

BookSwapApp helps students discover books and coordinate exchanges or sales. Payments and physical handovers are arranged directly between students outside the application. The app does not currently provide an integrated payment gateway, delivery service, or automated notification system.

---

_Developed as a college mobile application project using React Native, Expo, Firebase, and Cloudinary._
