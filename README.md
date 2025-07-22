# Marsad - مرصد Observator

![Marsad App](https://i.imgur.com/your-app-logo.png) <!-- Replace with a real logo/screenshot URL -->

**A real-time, shift-based visitor and activity tracking dashboard designed for operational excellence.**

---

## About The Project

**Marsad (مرصد)**, which translates to "Observatory," is a sophisticated web application built to provide real-time monitoring and historical analysis of activities within a facility, such as an airport lounge or information kiosk. It empowers teams to meticulously track visitor statistics, operational tasks, and resource distribution across different work shifts (Night, Morning, Evening).

The application is designed for high-traffic environments where data accuracy and immediate access are crucial. It ensures no data is lost, even if the application is closed, by intelligently saving shift data upon reopening. With features like detailed daily reports, PDF/Excel exporting, and a centralized data store via Firebase, Marsad serves as the single source of truth for operational metrics.

### Key Features

- **Real-time Shift Tracking**: Data is categorized into three distinct shifts: Night, Morning, and Evening.
- **Automatic Shift Transition**: The application automatically detects shift changes and saves the previous shift's data to the historical log.
- **Data Persistence**: A "catch-up" mechanism saves any pending data from shifts that ended while the app was closed, ensuring zero data loss.
- **Comprehensive Dashboard**: At-a-glance view of total visitors, country-wise breakdown, and key operational counters (Concierge, Ratings, Maps, etc.).
- **Historical Data Log**: Browse and review detailed summaries of past days and shifts, with robust filtering and search capabilities.
- **Advanced Reporting**:
  - Generate and download detailed daily reports in **PDF** and **Excel (XLSX)** formats.
  - Create comprehensive operational checklists and end-of-shift reports with digital signatures.
- **Multi-user Synchronization**: Built on Firebase Realtime Database to ensure all users see the same live data, regardless of the device they're using.
- **Dynamic Content Management**: A dedicated section for managing important links and categorizing them for easy access.
- **Modern UI/UX**: A clean, responsive, and accessible interface with light and dark themes.

---

## Built With

Marsad is built with a modern, robust, and scalable tech stack:

- **[React](https://reactjs.org/)**: A JavaScript library for building user interfaces.
- **[TypeScript](https://www.typescriptlang.org/)**: For static typing, leading to more robust and maintainable code.
- **[Vite](https://vitejs.dev/)**: A next-generation frontend tooling that provides an extremely fast development experience.
- **[Redux Toolkit](https://redux-toolkit.js.org/)**: The official, opinionated, batteries-included toolset for efficient Redux development.
- **[Firebase Realtime Database](https://firebase.google.com/products/realtime-database)**: For live, multi-user data synchronization and persistence.
- **[Tailwind CSS](https://tailwindcss.com/)**: A utility-first CSS framework for rapid UI development.
- **[React Toastify](https://fkhadra.github.io/react-toastify/)**: For elegant and customizable notifications.
- **[jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)**: For client-side PDF generation.
- **[ExcelJS](https://github.com/exceljs/exceljs)**: For client-side Excel (XLSX) generation.

---

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

You need to have [Node.js](https://nodejs.org/) (version 18.x or higher) and npm installed on your machine.

### Installation & Running

1.  **Clone the repo**
    ```sh
    git clone https://github.com/abdullahriad-alghamdi/marsad
    cd marsad
    ```
2.  **Install NPM packages**
    ```sh
    npm install
    ```
3.  **Run the development server**
    ```sh
    npm start
    ```
    The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

---

## Project Structure

The project follows a standard React application structure.

```
/src
|-- /components        # Reusable React components
|-- /services          # Modules for external interactions (Firebase, Exports)
|-- /store             # Redux Toolkit setup (slice, store, hooks)
|-- /types             # TypeScript type definitions
|-- App.tsx            # Main application component and layout
|-- constants.ts       # Application-wide constants
```
