# Marsad - مرصد Observatory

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
- **Advanced Image Management**:
  - Upload and crop images with advanced editing tools
  - Cloudinary integration with signed preset for secure image handling
  - Automatic image optimization and transformation
  - Secure image deletion when links are removed
- **Advanced Reporting**:
  - Generate and download detailed daily reports in **PDF** and **Excel (XLSX)** formats.
  - Create comprehensive operational checklists and end-of-shift reports with digital signatures.
- **Multi-user Synchronization**: Built on Firebase Realtime Database to ensure all users see the same live data, regardless of the device they're using.
- **Dynamic Content Management**: A dedicated section for managing important links with image support and categorization for easy access.
- **Modern UI/UX**: A clean, responsive, and accessible interface with light and dark themes.
- **Digital Signatures**: Advanced signature pad for official document signing and verification.

---

## Built With

Marsad is built with a modern, robust, and scalable tech stack:

- **[React](https://reactjs.org/)**: A JavaScript library for building user interfaces.
- **[TypeScript](https://www.typescriptlang.org/)**: For static typing, leading to more robust and maintainable code.
- **[Vite](https://vitejs.dev/)**: A next-generation frontend tooling that provides an extremely fast development experience.
- **[Redux Toolkit](https://redux-toolkit.js.org/)**: The official, opinionated, batteries-included toolset for efficient Redux development.
- **[Firebase Realtime Database](https://firebase.google.com/products/realtime-database)**: For live, multi-user data synchronization and persistence.
- **[Cloudinary](https://cloudinary.com/)**: For image upload, management, and optimization with signed preset configuration.
- **[Tailwind CSS](https://tailwindcss.com/)**: A utility-first CSS framework for rapid UI development.
- **[React Image Crop](https://github.com/DominicTobias/react-image-crop)**: For advanced image cropping and editing capabilities.
- **[React Toastify](https://fkhadra.github.io/react-toastify/)**: For elegant and customizable notifications.
- **[jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)**: For client-side PDF generation.
- **[ExcelJS](https://github.com/exceljs/exceljs)**: For client-side Excel (XLSX) generation.
- **[Crypto-JS](https://github.com/brix/crypto-js)**: For secure cryptographic operations and signature generation.

---

## Code Quality

This project follows modern development practices:

- **TypeScript**: Full type safety throughout the application
- **ESLint**: Configured for React, TypeScript, and clean code practices
- **Clean Architecture**: Separation of concerns with dedicated services and store management
- **Modular Services**: Dedicated service modules for Firebase, Cloudinary, and export operations
- **Error Handling**: Proper error boundaries and user-friendly error messages
- **Performance**: Memoized components and optimized re-renders
- **Accessibility**: WCAG compliant UI components
- **Security**: Signed API requests and secure credential management
- **Type Safety**: Comprehensive TypeScript interfaces and type definitions

---

## Getting Started

To get a local copy up and running, follow these steps for a smooth setup and onboarding.

---

## Setting Up Firebase & Cloudinary

### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (or use an existing one).
2. In your project dashboard, navigate to **Project Settings > General** and find your Firebase SDK configuration. Copy the following values:

- `apiKey`
- `authDomain`
- `databaseURL`
- `projectId`
- `storageBucket`
- `messagingSenderId`
- `appId`
- `measurementId` (optional, for analytics)

3. Paste these values into your `.env.local` file as shown above.
4. In the Firebase Console, go to **Realtime Database** and create a database (choose test mode for development, then update rules for production).
5. Enable **Authentication** and configure sign-in methods as required.
   - To allow users to access the app without signing up, enable **Anonymous Authentication**:
     1. In the Firebase Console, go to **Authentication > Sign-in method**.
     2. Enable the **Anonymous** provider.
   - No changes to `.env.local` are needed for anonymous authentication.

### Cloudinary Setup

1. Sign up or log in at [Cloudinary Console](https://cloudinary.com/).
2. Go to your dashboard and copy your **Cloud Name**.
3. Navigate to **Settings > Upload** and create an **Upload Preset** (set to 'Signed' for security).
4. Copy the Upload Preset name and add it to your `.env.local` file.
5. (Optional) For advanced usage, you may need your API Key and API Secret (not required for client-side signed uploads).

Example `.env.local` section:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com/
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_signed_preset
```

---

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.x or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)

> **Tip:** Check your Node.js version:
>
> ```sh
> node -v
> ```

### Installation & Setup

1. **Clone the repository**

   ```sh
   git clone https://github.com/abdullahriad-alghamdi/marsad
   cd marsad
   ```

2. **Install dependencies**

   ```sh
   npm install
   ```

3. **Configure environment variables**

   - Copy `.env.local.example` to `.env.local`:

     ```sh
     cp .env.local.example .env.local
     ```

   - Edit `.env.local` and fill in your Firebase and Cloudinary credentials. Example:

     ```env
     VITE_FIREBASE_API_KEY=your_firebase_api_key
     VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
     VITE_FIREBASE_DATABASE_URL=https://your_project-default-rtdb.firebaseio.com/
     VITE_FIREBASE_PROJECT_ID=your_project_id
     VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
     VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
     VITE_FIREBASE_APP_ID=your_app_id
     VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

     VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
     VITE_CLOUDINARY_UPLOAD_PRESET=your_signed_preset
     VITE_ADMIN_PASSWORD=your_admin_password
     ```

   - **Do not commit `.env.local` to git.**

4. **Start the development server**

   ```sh
   npm run dev
   ```

   The app will be available at `http://localhost:5173`.

---

### Troubleshooting & Tips

- If you see errors about missing environment variables, double-check your `.env.local` file.
- For issues with Firebase or Cloudinary, verify your credentials and project settings.
- If you change environment variables, restart the dev server.
- For Windows users, use Git Bash or WSL for best compatibility with scripts.

---

### Onboarding New Developers

1. Share the `.env.local.example` file for reference.
2. Make sure new team members have access to required credentials.
3. Run `npm install` after pulling new dependencies.
4. Use `npm run lint` to check code quality before committing.

---

## Project Structure

The project follows a clean, modular React application structure:

```text
/src
├── /components          # Reusable React components
│   ├── Clock.tsx       # Real-time clock component
│   ├── Controls.tsx    # Main dashboard controls
│   ├── Counter.tsx     # Visitor counter component
│   ├── DailyReport.tsx # Report generation component
│   ├── Header.tsx      # Application header
│   ├── LinksPage.tsx   # Link management with image support
│   ├── Modal.tsx       # Reusable modal component
│   ├── SessionHistory.tsx    # Historical data viewer
│   ├── SessionSummary.tsx    # Shift summary component
│   ├── ShiftTabs.tsx         # Shift navigation tabs
│   ├── SignaturePadAdvanced.tsx  # Digital signature component
│   └── VisitorRegistration.tsx   # Visitor registration form
├── /services           # External service integrations
│   ├── firebaseService.ts    # Firebase Realtime Database operations
│   ├── cloudinaryService.ts # Image upload and management
│   └── exportService.ts     # PDF/Excel export utilities
├── /store              # Redux Toolkit state management
│   ├── appSlice.ts     # Main application state slice
│   ├── hooks.ts        # Typed Redux hooks
│   └── index.ts        # Store configuration
├── /types              # TypeScript type definitions
│   ├── types.ts        # Application-wide type definitions
│   └── vite-env.d.ts   # Vite environment types
├── App.tsx             # Main application component and layout
├── constants.ts        # Application-wide constants and configuration
└── main.tsx            # Application entry point
```

### Key Architecture Decisions

- **Service Layer**: Separated business logic into dedicated service modules
- **Type Safety**: Comprehensive TypeScript coverage with strict typing
- **State Management**: Centralized state with Redux Toolkit for predictable updates
- **Component Modularity**: Reusable components with clear responsibilities
- **Environment Configuration**: Secure credential management with environment variables

---

## Available Scripts

In the project directory, you can run:

### `npm run dev`

Runs the app in development mode. Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

### `npm run build`

Builds the app for production to the `build` folder. It correctly bundles React in production mode and optimizes the build for the best performance.

### `npm run preview`

Locally preview the production build.

### `npm run lint`

Runs ESLint to check for code quality issues and potential errors.

---

## Features in Detail

### Real-time Dashboard

- Live visitor counters with country-specific tracking
- Shift-based data organization (Night, Morning, Evening)
- Automatic shift transitions with data preservation
- Multi-device synchronization via Firebase

### Image Management

- Advanced image cropping and editing tools
- Cloudinary integration with signed authentication
- Automatic image optimization and CDN delivery
- Secure deletion with multiple fallback approaches

### Reporting System

- PDF generation with professional formatting
- Excel exports with detailed data analysis
- Digital signature integration for official documents
- Historical data visualization and filtering

### Link Management

- Dynamic link categorization and organization
- Image attachment support for visual identification
- Real-time updates across all connected devices
- Secure image storage and retrieval

---

## Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Contact

Project Link: [https://github.com/abdullahriad-alghamdi/marsad](https://github.com/abdullahriad-alghamdi/marsad)

---

## Acknowledgments

- Firebase for reliable real-time database services
- Cloudinary for powerful image management capabilities
- The React and TypeScript communities for excellent tooling and documentation
