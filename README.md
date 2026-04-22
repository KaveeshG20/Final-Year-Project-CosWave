# CosWave - Aligned Specification (Strictly Based on Provided Proposal)

This document restructures and aligns ONLY with the content described in the submitted proposal PDF. No additional features, advanced security layers, or external assumptions are added.

---

# 1. Project Overview

CosWave is a MERN-based web application designed for the Sri Lankan cosplay community. The platform integrates:

* User profiles and portfolio showcase
* Cosplay project and task management
* Collaboration between creators
* Event discovery and registration
* AI-based material and tool recommendations
* 3D costume/prop preview using web technologies

The system is intended as an academic prototype and will run locally for campus evaluation.

---

# 2. System Objectives (As Stated in Proposal)

1. Provide a centralized platform for cosplay creators.
2. Enable project planning and deadline management.
3. Support collaboration between multiple users.
4. Provide event discovery and registration support.
5. Offer AI-based recommendations for materials and tools.
6. Provide interactive 3D preview for costumes and props.

---

# 3. Functional Requirements (From Proposal)

## 3.1 User Management

* User registration
* User login
* User profile creation and editing
* Display user portfolio

## 3.2 Portfolio Showcase

* Upload cosplay works
* Add descriptions and images
* Categorize portfolio entries
* View other users’ portfolios

## 3.3 Cosplay Project Management

* Create cosplay projects
* Set project deadlines
* Add tasks within projects
* Update task status
* Track project progress

## 3.4 Collaboration

* Invite other users to join a project
* Assign tasks to collaborators
* Share updates within project

## 3.5 Event Management

* View upcoming events
* View event details
* Register for events
* Receive reminders for registration deadlines

## 3.6 AI Recommendation Module

* Accept text description input
* Accept reference image input (optional)
* Provide material recommendations
* Provide tool suggestions
* Provide basic technique suggestions
* Use predefined rules and trained models

## 3.7 3D Visualization Module

* Display 3D costume/prop models
* Allow model rotation
* Allow zoom interaction
* Allow basic material/color adjustment
* Use GLTF/GLB model formats
* Implement using Three.js

---

# 4. Non-Functional Requirements (As Described)

* System should be user-friendly
* Responsive web interface
* Modular architecture
* Reliable task tracking
* AI responses should be relevant and consistent
* Interactive 3D rendering should function smoothly in modern browsers

(Note: No advanced security or production-grade infrastructure is included since this is a local campus prototype.)

---

# 5. Technology Stack (As Specified in Proposal)

## 5.1 Frontend

* React.js
* Component-based architecture
* Three.js for 3D rendering

## 5.2 Backend

* Node.js
* Express.js
* RESTful API

## 5.3 Database

* MongoDB (NoSQL document database)

## 5.4 AI Module

* Basic image recognition
* Pattern matching
* Predefined rule-based logic
* Trained models (prototype-level)

## 5.5 3D Technology

* Three.js
* WebGL rendering
* GLTF / GLB model formats

---

# 6. High-Level System Architecture (From Proposal)

Frontend (React + Three.js)
↓
Backend (Node.js + Express)
↓
Database (MongoDB)

AI module and 3D module are integrated within this architecture.

---

# 7. Core User Workflows (Aligned With Proposal)

## 7.1 Portfolio Workflow

User registers → Creates profile → Uploads cosplay work → Other users browse and view.

## 7.2 Project Workflow

User creates project → Adds tasks → Sets deadlines → Updates task progress.

## 7.3 Collaboration Workflow

Project owner invites collaborators → Assigns tasks → Members update status → Project progress updates.

## 7.4 Event Workflow

User views event list → Views event details → Registers → Receives deadline reminder.

## 7.5 AI Recommendation Workflow

User inputs description or image → System processes input → Returns recommended materials and tools.

## 7.6 3D Preview Workflow

User opens 3D preview → Model loads → User rotates and zooms → Adjusts basic material/color.

---

# 8. Project Scope Clarification

* Academic prototype
* Local deployment environment
* Focus on demonstrating functionality
* No payment gateway integration
* No large-scale commercial deployment

---

# 9. Summary

CosWave integrates:

* MERN stack architecture
* AI-based recommendation support
* 3D interactive visualization
* Project management tools
* Collaboration features
* Event registration system

All features and structure in this document are directly aligned with the provided proposal and do not introduce additional or external functionality.




# CosWave - MERN Web Application

**CosWave** is a MERN-stack web application built for the Sri Lankan cosplay community. It provides a unified platform for cosplay creators to manage projects, collaborate with others, showcase their work, discover events, receive AI-based material recommendations, and interact with 3D costume and prop previews.

> This is an academic prototype developed for campus evaluation. It runs locally and is not intended for production deployment.

---

## Project Overview

CosWave integrates the following core features:

- **User Profiles & Portfolio Showcase** - Creators build profiles and upload their cosplay works
- **Cosplay Project & Task Management** - Plan builds, set deadlines, track task progress
- **Collaboration** - Invite team members, assign tasks, share project updates
- **Event Discovery & Registration** - Browse events, RSVP, receive deadline reminders
- **AI Recommendations** - Text-based (and optionally image-based) material and tool suggestions
- **3D Visualization** - Interactive GLTF/GLB model viewer with rotation, zoom, and color adjustment

---

## System Objectives

1. Provide a centralized platform for cosplay creators
2. Enable project planning and deadline management
3. Support collaboration between multiple users
4. Provide event discovery and registration support
5. Offer AI-based recommendations for materials and tools
6. Provide interactive 3D preview for costumes and props

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite + TypeScript) |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| 3D Rendering | Three.js (GLTF/GLB) |
| AI Module | Rule-based + predefined dataset (prototype-level) |
| API Style | RESTful |

---

## System Modules

| # | Module |
|---|---|
| 1 | Authentication & Authorization |
| 2 | User Profiles |
| 3 | Portfolio Showcase |
| 4 | Cosplay Project Management |
| 5 | Task Management |
| 6 | Collaboration |
| 7 | Event Management |
| 8 | Notifications |
| 9 | AI Recommendation |
| 10 | 3D Visualization |
| 11 | Search & Discovery |
| 12 | Admin & Moderation |

---

## Functional Requirements

### User Management
- User registration and login
- Profile creation and editing
- Portfolio display per user

### Portfolio Showcase
- Upload cosplay works with images
- Add descriptions, categories, and tags
- Browse and view other users' portfolios

### Cosplay Project Management
- Create projects with title, description, and deadline
- Add and manage tasks within a project
- Update task status and track progress

### Collaboration
- Invite users to join a project
- Assign tasks to collaborators
- Share project updates with members

### Event Management
- View upcoming events with details
- Register (RSVP) for events
- Receive in-app reminders for registration deadlines

### AI Recommendation
- Input: text description of costume/prop needs
- Input: optional reference image
- Output: ranked materials, tools, and technique suggestions

### 3D Visualization
- Load and display GLTF/GLB models
- Orbit controls: rotate, zoom, pan
- Basic material and color adjustment

---

## Non-Functional Requirements

- User-friendly interface
- Responsive across desktop, tablet, and mobile
- Modular component-based architecture
- Reliable task tracking and deadline management
- AI responses should be relevant and consistent
- 3D rendering should function smoothly in modern browsers

---

## Key User Workflows

**Portfolio:** Register -> Create profile -> Upload work -> Others browse and view

**Project:** Create project -> Add tasks -> Set deadlines -> Update progress

**Collaboration:** Owner invites -> Assigns tasks -> Members update status -> Progress tracked

**Events:** Browse events -> View details -> RSVP -> Receive reminder

**AI:** Describe costume/prop -> System returns material & tool recommendations

**3D Preview:** Open viewer -> Load model -> Rotate/zoom -> Adjust color

---

## Data Collections (MongoDB)

`users` . `profiles` . `portfolio_items` . `projects` . `project_members` . `tasks` . `events` . `registrations` . `notifications` . `ai_recommendations` . `assets`

---

## UI Design Rules

| Rule | Detail |
|---|---|
| Colors | Black & white only |
| Style | Clean minimalism, generous whitespace |
| Typography | Bold, high-contrast, size-driven hierarchy |
| Layout | Asymmetric, creative, unique per section |
| Responsiveness | Mobile, tablet, desktop - all sections |
| Architecture | Every section is a reusable, self-contained component |

---

## Scope Constraints

- Academic prototype - local deployment only
- No payment gateway
- No commercial-scale infrastructure
- No advanced production security hardening
- 3D models: curated library only (no user model uploads)
- AI: text-based (v1); image input is optional/prototype

---

## Project Deliverables (Demo)

- Public portfolio browsing
- User profile and work upload
- Project board with tasks and assignments
- Collaboration with invite and roles
- Event list, RSVP, and in-app reminders
- AI recommendation output panel
- 3D preview page with interactive controls

---

## Local Development

```bash
# Frontend
npm install
npm run dev          # -> localhost:5173

# Backend
cd backend
npm install
node server.js       # -> localhost:5000
```

**Frontend `.env`**
```
VITE_API_URL=http://localhost:5000/api
```

**Backend `backend/.env`**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coswave
JWT_SECRET=campus_secret_key
```
