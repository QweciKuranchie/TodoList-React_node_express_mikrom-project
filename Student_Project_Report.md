# Project Report: Development of a Secure Full-Stack Task Management Application

## 1. Introduction
The objective of this project was to design, develop, and deploy a robust full-stack Task Management (To-Do) application. In today's fast-paced environment, digital task tracking is essential for productivity. However, modern applications must go beyond basic functionality—they must be secure, maintainable, and rigorously tested. This project aimed to implement industry-standard software engineering practices, prioritizing secure user authentication, end-to-end (E2E) testing, and containerized deployment.

## 2. System Architecture and Technology Stack
The application adopts a decoupled client-server architecture, ensuring clear separation of concerns between the user interface and data processing.

*   **Frontend Interface:** The client-side application was built using **React** and **TypeScript**, bootstrapped with **Vite** for optimized development and build speeds. TypeScript was chosen to enforce type safety, reducing runtime errors and improving codebase maintainability.
*   **Backend Server:** The server was developed using **Node.js** and the **Express.js** framework. This provided a lightweight yet powerful foundation for handling RESTful API requests and business logic routing.
*   **Database Integration:** **Mikro-ORM** was implemented as the Object-Relational Mapper (ORM). It facilitates clean, object-oriented interactions with the underlying database while automatically managing entity relationships and data migrations.
*   **Containerization:** To ensure environmental consistency across development and production, the entire system (Frontend, Backend, and auxiliary services) was containerized using **Docker** and orchestrated via **Docker Compose**.

## 3. Core Implementation and Features

### 3.1 Secure Authentication System
A significant engineering effort was dedicated to building a resilient authentication flow. Instead of relying on simple session cookies, the application implements **JSON Web Tokens (JWT)** utilizing a dual-token strategy:
1.  **Access Tokens:** Short-lived tokens used for API authorization.
2.  **Refresh Tokens:** Long-lived tokens securely hashed in the database, allowing users to maintain active sessions without repeatedly logging in. The system includes built-in refresh token rotation and revocation logic.

Additionally, a comprehensive **Password Reset workflow** was implemented. Users can request a reset link, generating a time-limited, cryptographically secure token. To safely test this functionality locally, **Maildev** was integrated via Docker to intercept and inspect outgoing developmental emails.

### 3.2 Task Management Data Flow
The core business logic centers around task management. The backend defines strict `User` and `Task` entities using Mikro-ORM. Tasks are relationally bound to specific users, ensuring strict data privacy and access control. The Express server exposes CRUD (Create, Read, Update, Delete) endpoints, which the React frontend consumes to provide a dynamic, responsive user interface.

## 4. Quality Assurance and Testing
A cornerstone of this project's success is its rigorous testing strategy. Rather than relying solely on manual testing, an extensive **End-to-End (E2E) testing suite** was constructed using **Playwright**.

The testing suite covers critical user journeys, including:
*   **Authentication Flows:** Registration, login, and logout sequences.
*   **UI Interactions:** Creating, updating, and filtering tasks within the browser.
*   **API Validations:** Direct endpoint testing to ensure the backend responds correctly to valid and invalid requests, independently of the frontend UI.

By automating these tests—and configuring them to run headlessly across multiple browsers (Chromium, Firefox, WebKit)—the project maintains high reliability and prevents regressions during ongoing development.

## 5. Conclusion and Lessons Learned
The development of this full-stack application served as a comprehensive exercise in modern software engineering. It bridged the gap between theoretical programming concepts and practical, production-ready application design. 

Key takeaways from this project include a deeper understanding of RESTful API design, the complexities of implementing secure, stateless authentication, and the immense value of automated E2E testing in maintaining software quality. Furthermore, utilizing Docker highlighted the importance of DevOps practices in simplifying environment setup and deployment. Ultimately, the project successfully delivered a functional, secure, and maintainable web application.
