# Point Cloud Annotator

A fullstack web application that allows users to load 3D point clouds, annotate specific points, and persist those annotations across page loads.

![Point Cloud Annotator](https://img.shields.io/badge/React-18.2.0-blue) ![Express](https://img.shields.io/badge/Express-4.18.2-green) ![Node.js](https://img.shields.io/badge/Node.js-18+-green)

## Screenshots

### Application Interface

![Point Cloud Annotator Interface](image.png)
_Interactive 3D point cloud visualization with annotation panel showing multiple saved annotations_

### API Documentation

![Backend API Response](image-1.png)
_Backend server root endpoint displaying available API endpoints_

## Features

- Load and display LAZ point clouds using Potree viewer
- Click to add annotations at any 3D coordinate
- Attach text descriptions (up to 256 bytes) to annotations
- Delete existing annotations
- Persistent storage across page refreshes
- Real-time annotation display with coordinate information
- Responsive UI with intuitive controls

## Technical Stack

### Frontend

- **React 18.2** - UI framework
- **Vite** - Build tool and dev server
- **Potree** - 3D point cloud visualization library
- **Three.js** - 3D graphics library (required by Potree)
- **Axios** - HTTP client for API communication

### Backend (Tier 2 Implementation)

- **Node.js** - Runtime environment
- **Express** - Web framework
- **LowDB** - Lightweight JSON file-based database
- **CORS** - Cross-origin resource sharing middleware

### Why These Technologies?

1. **React + Vite**: Provides a fast development experience with hot module replacement and modern build optimizations. React's component model is perfect for managing the complex state of 3D annotations.

2. **Potree**: Industry-standard library for visualizing large point clouds in web browsers. It handles massive datasets efficiently and provides built-in annotation capabilities.

3. **Express + LowDB**: Simple, reliable backend that meets Tier 2 requirements. LowDB provides a NoSQL-like interface while persisting data to a JSON file, making it easy to upgrade to a full database later.

## Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Test-Unleash
```

### 2. Install Dependencies

Install all dependencies for both frontend and backend:

```bash
npm run install:all
```

Or install manually:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 3. Run the Application

From the root directory, run both frontend and backend concurrently:

```bash
npm run dev
```

This will start:

- Frontend dev server on `http://localhost:3000`
- Backend API server on `http://localhost:5000`

Alternatively, run them separately:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## Usage Guide

### Adding Annotations

1. Wait for the point cloud to load (you'll see the lion_takanawa model)
2. Click on any point in the 3D scene
3. A dialog will appear at your click location
4. Enter your annotation text (max 256 bytes)
5. Click "Save" to create the annotation

### Viewing Annotations

- All annotations are listed in the panel at the bottom-right
- Each annotation shows its text and 3D coordinates
- Annotations are displayed as markers in the 3D scene

### Deleting Annotations

- Click the "✕" button next to any annotation in the list
- The annotation will be removed from both the UI and database

### Persistence

- All annotations are automatically saved to the backend
- Refresh the page to verify persistence - all annotations will be restored

## Project Structure

```
Test-Unleash/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── api/
│   │   │   └── annotations.js   # API client for backend
│   │   ├── App.jsx              # Main React component
│   │   ├── App.css              # Application styles
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── index.html               # HTML template with Potree CDN
│   ├── vite.config.js           # Vite configuration
│   └── package.json             # Frontend dependencies
│
├── backend/                  # Express backend API
│   ├── data/
│   │   └── annotations.json     # JSON database file
│   ├── server.js                # Express server & API routes
│   └── package.json             # Backend dependencies
│
├── package.json              # Root package with scripts
└── README.md                 # This file
```

## API Endpoints

### GET `/api/annotations`

Retrieve all annotations.

**Response:**

```json
[
  {
    "id": "uuid",
    "position": { "x": 1.23, "y": 4.56, "z": 7.89 },
    "text": "Sample annotation",
    "createdAt": "2026-01-13T00:00:00.000Z"
  }
]
```

### POST `/api/annotations`

Create a new annotation.

**Request Body:**

```json
{
  "position": { "x": 1.23, "y": 4.56, "z": 7.89 },
  "text": "Sample annotation"
}
```

**Response:** `201 Created`

```json
{
  "id": "uuid",
  "position": { "x": 1.23, "y": 4.56, "z": 7.89 },
  "text": "Sample annotation",
  "createdAt": "2026-01-13T00:00:00.000Z"
}
```

### DELETE `/api/annotations/:id`

Delete an annotation by ID.

**Response:** `204 No Content`

### GET `/api/health`

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2026-01-13T00:00:00.000Z"
}
```

## Testing the Application

### Manual Testing Checklist

- [ ] Point cloud loads and displays correctly
- [ ] Click on point cloud creates annotation dialog
- [ ] Can enter text and save annotation
- [ ] Annotation appears in the list with correct coordinates
- [ ] Annotation marker appears in the 3D scene
- [ ] Can delete annotations
- [ ] Annotations persist after page refresh
- [ ] Text limit (256 bytes) is enforced
- [ ] Multiple annotations can be created
- [ ] UI is responsive and intuitive

## Customization

### Using a Different Point Cloud

Edit [frontend/src/App.jsx](frontend/src/App.jsx#L30) to change the point cloud URL:

```javascript
Potree.loadPointCloud(
  "YOUR_POINT_CLOUD_URL/cloud.js",
  "YOUR_CLOUD_NAME",
  (e) => {
    // ... handler code
  }
);
```

### Styling

Modify [frontend/src/App.css](frontend/src/App.css) to customize the appearance.

## Deployment

### Tier 2 Deployment (Recommended for This Implementation)

#### Frontend - Vercel/Netlify

1. **Build the frontend:**

   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Vercel:**

   ```bash
   npm i -g vercel
   vercel
   ```

   Or use the [Vercel Dashboard](https://vercel.com) to connect your GitHub repository.

3. **Configure environment variable:**
   - Set `VITE_API_URL` to your backend URL

#### Backend - Railway/Render/Heroku

1. **Push your code to GitHub**

2. **Deploy on Railway:**

   - Connect your GitHub repo
   - Railway auto-detects Node.js
   - Set root directory to `/backend`
   - Deploy!

3. **Or use Render:**
   - Create a new Web Service
   - Connect your repo
   - Set build command: `cd backend && npm install`
   - Set start command: `cd backend && npm start`

### Tier 3 Deployment (AWS - Bonus)

For production deployment, this architecture can be extended to use AWS serverless services:

- S3 + CloudFront for frontend hosting
- API Gateway + Lambda for backend
- DynamoDB for data persistence

## Troubleshooting

### Backend connection errors

- Verify backend is running on port 5000
- Check that CORS is enabled in server.js

### Annotations not persisting

- Check that backend/data directory has write permissions
- Verify annotations.json file is being created
