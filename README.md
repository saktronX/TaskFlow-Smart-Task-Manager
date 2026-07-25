# TaskFlow – Smart Task Management System

## Project Description

TaskFlow is a complete, production-quality web application designed to help users efficiently manage their tasks. Developed as a final project for a Web Development Internship, it showcases strong proficiency in HTML5, CSS3, and Vanilla JavaScript (ES6+). The application features a modern, polished, and responsive user interface inspired by leading SaaS platforms like Stripe Dashboard, Linear.app, Notion, Asana, and Monday.com.

All task data is persistently stored using the browser's LocalStorage, ensuring that user information remains available across sessions without the need for a backend server. The application is fully responsive, adapting seamlessly to various screen sizes, from desktop to mobile devices.

## Features

TaskFlow provides a comprehensive set of features for task management:

*   **Task Management:** Create, edit, delete, duplicate, mark as complete, and undo completion for tasks.
*   **Organization:** Categorize tasks (Work, Study, Personal, Shopping, Fitness, Finance, Other) and assign priorities (Low, Medium, High, Urgent).
*   **Filtering & Sorting:** Filter tasks by status (All, Completed, Pending), priority (High Priority), due date (Today, This Week, Overdue), and category. Sort tasks by Newest, Oldest, Due Date, Priority, and Alphabetical order.
*   **Search:** Instant search functionality across task titles and descriptions.
*   **Analytics:** Visual dashboards with charts (powered by Chart.js) showing total tasks, completed tasks, pending tasks, overdue tasks, completion percentage, tasks by category, and tasks by priority.
*   **User Interface:**
    *   Premium SaaS-like design with rounded corners, soft shadows, and glassmorphism effects.
    *   Smooth animations and transitions for an enhanced user experience.
    *   Dark and Light mode switching.
    *   Professional icons (Remix Icons).
*   **Data Persistence:** All data is stored locally using LocalStorage.
*   **Settings:** Export and import tasks as JSON files, and an option to reset all data.
*   **Accessibility:** Semantic HTML, ARIA labels, keyboard navigation, focus states, and good contrast for an inclusive user experience.

## Technology Stack

*   **Frontend:**
    *   HTML5
    *   CSS3 (Vanilla)
    *   Vanilla JavaScript (ES6+)
*   **Libraries:**
    *   Remix Icons (for iconography)
    *   Chart.js (for data visualization in Analytics)
*   **Data Storage:** LocalStorage

**Note:** No frontend frameworks (React, Vue, Angular, etc.) or CSS frameworks (Bootstrap, Tailwind) were used, adhering strictly to the vanilla development requirement.

## Installation

To run TaskFlow locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd TaskFlow
    ```
2.  **Open `index.html`:** Simply open the `index.html` file in your web browser. Since all data is stored in LocalStorage and there's no backend, no server setup is required.

## Folder Structure

```
TaskFlow/
├── index.html          # Landing Page
├── login.html          # User Login Page
├── signup.html         # User Signup Page
├── dashboard.html      # Main Application Dashboard
├── css/
│   ├── style.css       # Global styles, variables, and resets
│   ├── dashboard.css   # Dashboard-specific styles
│   ├── auth.css        # Authentication page styles
│   └── responsive.css  # Responsive adjustments
├── js/
│   ├── auth.js         # Authentication logic (login, signup, logout)
│   ├── dashboard.js    # Core dashboard logic, task management, rendering
│   ├── storage.js      # LocalStorage utility functions
│   ├── theme.js        # Dark/Light mode switching logic
│   ├── analytics.js    # Chart.js integration and analytics rendering
│   └── utils.js        # General utility functions (debounce, ID generation, toast notifications)
├── images/
│   └── icons/          # Placeholder for any custom icons or illustrations
└── README.md           # Project documentation
```

## Screenshots

*(Screenshots will be added here upon completion of the UI development.)*

## Future Improvements

*   **Drag and Drop:** Implement drag-and-drop functionality for reordering tasks.
*   **Notifications:** Enhance notification system for due dates and task updates.
*   **User Customization:** Allow users to customize categories and accent colors.
*   **Backend Integration:** Option to integrate with a backend for cloud synchronization and multi-device access.
*   **Advanced Filtering:** More complex filtering options, e.g., by date range.

## Author

**Manus AI**
