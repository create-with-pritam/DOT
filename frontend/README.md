# IoT Weather Dashboard Frontend

A modern React-based frontend application for the IoT Weather Monitoring System. This dashboard provides a comprehensive interface for managing users, monitoring weather data, tracking sensor readings, and analyzing agricultural data.

## Features

### 🏠 Dashboard
- Overview of system statistics
- Recent weather and sensor data preview
- Quick access to all modules

### 👥 User Management
- Create, read, update, and delete users
- User authentication and validation
- Search and filter functionality

### 🌤️ Weather Data
- Fetch real-time weather data from OpenWeather API
- View historical weather records
- Display temperature, humidity, pressure, wind speed, and rainfall data

### 🌡️ Sensor Data
- Monitor IoT sensor readings
- Add manual sensor data entries
- Track temperature and humidity from multiple devices
- Real-time device status monitoring

### 📊 Analytics
- Agricultural and seasonal analytics
- Soil moisture and electrical conductivity monitoring
- Seasonal analysis (Monsoon, Pre-Monsoon, Post-Monsoon, Winter)
- Environmental condition tracking

## Technology Stack

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and development server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Toast notifications
- **CSS3** - Modern styling with responsive design

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running on port 5000

### Installation

1. Navigate to the frontend directory:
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

4. Open your browser and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## API Integration

The frontend integrates with the following backend endpoints:

### User Management
- `POST /user` - Create user
- `GET /user` - Get user by ID or email
- `GET /users` - Get all users
- `PUT /user` - Update user
- `DELETE /user` - Delete user

### Weather Data
- `GET /api/weather/fetch` - Fetch weather data by coordinates
- `GET /api/weather/all` - Get all weather records

### Sensor Data
- `POST /api/sensors/insert` - Add sensor data
- `GET /api/sensors/fetch` - Get sensor data

### Analytics
- `GET /analytics/analytics/fetch` - Get analytics data
- `POST /analytics/analytics/upload` - Upload analytics data

## Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── UserManagement.jsx
│   │   ├── WeatherData.jsx
│   │   ├── SensorData.jsx
│   │   └── Analytics.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
└── README.md
```

## Features in Detail

### Responsive Design
- Mobile-first approach
- Responsive grid layouts
- Collapsible sidebar for mobile devices
- Touch-friendly interface

### Real-time Updates
- Automatic data refresh
- Loading states and error handling
- Toast notifications for user feedback

### Data Visualization
- Color-coded sensor readings
- Seasonal analysis with visual indicators
- Summary statistics and charts
- Trend indicators

### User Experience
- Intuitive navigation
- Form validation
- Confirmation dialogs
- Search and filter functionality

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style

The project follows modern React best practices:
- Functional components with hooks
- Proper error handling
- Responsive design principles
- Clean and maintainable code structure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the IoT Weather Monitoring System.
