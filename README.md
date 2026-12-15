# Pomodoro Timer App ⏱️

A modern, full-stack Pomodoro timer application with user authentication, analytics dashboard, and customizable work/break intervals. Built with React, Vite, Tailwind CSS, and Node.js/MongoDB backend.

## Features

✨ **Core Timer Features**
- Customizable work and break durations
- Start, pause, and reset controls
- Session type indicator (Work/Break)
- Audio notifications when sessions complete
- Persistent time settings via localStorage

🎨 **User Experience**
- Light and dark mode toggle
- Responsive design with Tailwind CSS
- Gradient backgrounds and smooth transitions
- Sound toggle for notifications
- Real-time timer display in MM:SS format

📊 **Analytics & Dashboard**
- Track completed pomodoros per day
- Bar chart visualization of productivity
- Historical data persistence
- Toggle-able analytics dashboard

🔐 **Authentication**
- User login system
- Firebase integration for auth
- Secure backend with JWT tokens
- Password hashing with bcryptjs

## Tech Stack

### Frontend
- **React 19** - UI library
- **Vite 7** - Build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **Chart.js & react-chartjs-2** - Data visualization
- **Firebase** - Authentication
- **React Router 7** - Navigation

### Backend
- **Node.js** - Runtime
- **Express 5** - Web framework
- **MongoDB + Mongoose** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests

## Installation

### Prerequisites
- Node.js 16+ and npm/yarn
- MongoDB running locally or MongoDB Atlas connection string
- Firebase project (for authentication)

### Frontend Setup

```bash
# Clone the repository
git clone https://github.com/v1yaa/Pomodoro-app.git
cd pomodoro-timer-app

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file with your configuration
# See .env.example or Environment Variables section below

# Start the server (requires MongoDB running)
node server.js
```

## Environment Variables

### Backend (.env)
Create a `.env` file in the `server/` directory:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pomodoro
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
```

### Frontend (.env if needed)
Firebase configuration is typically set in `src/firebase.js`

## Project Structure

```
pomodoro-timer-app/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       # Dashboard component
│   │   ├── Settings.jsx        # Settings component
│   │   ├── TimerControls.jsx   # Control buttons
│   │   └── TimerDisplay.jsx    # Timer display
│   ├── Dashboard/
│   │   └── Dashboard.jsx       # Main dashboard
│   ├── App.jsx                 # Main app component
│   ├── PomodoroApp.jsx         # Pomodoro timer logic
│   ├── Login.jsx               # Login page
│   ├── LandingPage.jsx         # Landing page
│   ├── firebase.js             # Firebase config
│   ├── main.jsx                # Entry point
│   ├── index.css               # Global styles
│   └── ...
├── server/
│   ├── server.js               # Express server
│   ├── package.json            # Server dependencies
│   └── .env                    # Environment variables
├── public/
│   ├── ding.mp3                # Notification sound
│   ├── favicon.ico
│   ├── manifest.json
│   └── ...
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.js           # PostCSS configuration
└── package.json                # Project metadata

```

## Usage

### Starting a Pomodoro Session
1. Set your desired work duration (default 25 minutes)
2. Click **Start** to begin the timer
3. Work until the timer completes and plays a notification sound
4. Set your break duration (default 5 minutes)
5. The break timer starts automatically
6. Repeat!

### Customizing Durations
- Adjust "Work Duration" input to set custom work session length (in minutes)
- Adjust "Break Duration" input to set custom break length (in minutes)
- Changes are automatically saved to localStorage

### Viewing Analytics
- Click **Show Dashboard** to toggle the analytics view
- Bar chart displays pomodoros completed per day
- Data persists across browser sessions

### Preferences
- Toggle **Enable Sound** to control notification audio
- Use dark/light mode button in the top-right corner
- Settings are saved automatically

## Available Scripts

### Frontend
```bash
npm run dev      # Start development server on http://localhost:5173
npm run build    # Create optimized production build
npm run preview  # Preview production build locally
```

### Backend
```bash
node server.js   # Start Express server
npm test         # Run tests (not configured yet)
```

## Features Breakdown

### Timer Logic
- Countdown mechanism updates every second
- Auto-switches between work and break sessions
- Resets time when session type changes
- Preserves time left during pause

### Data Persistence
- All settings stored in browser's localStorage
- History data synced with backend (MongoDB)
- Settings include: custom durations, sound preference, dark mode, analytics history

### Dark Mode
- Toggle switch in top-right corner
- Applies `dark` class to document root
- Tailwind CSS handles dark mode styling
- Preference saved to localStorage

### Sound Notifications
- Plays `/ding.mp3` when session completes
- Respects user's sound preference toggle
- Fallback if sound file unavailable

## Authentication Flow

1. User navigates to app
2. Firebase login checks for authenticated user
3. If not authenticated, redirects to login page
4. After login, user data synced with MongoDB backend
5. JWT tokens used for authenticated API requests

## Database Schema (MongoDB)

### Users
```json
{
  "_id": ObjectId,
  "email": "user@example.com",
  "password": "hashed_password",
  "createdAt": Date,
  "preferences": {
    "darkMode": Boolean,
    "soundEnabled": Boolean
  }
}
```

### Pomodoro History
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "date": "12/15/2024",
  "count": 5,
  "createdAt": Date
}
```

## API Endpoints (Backend)

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Pomodoro Data
- `GET /api/pomodoros` - Get user's pomodoro history
- `POST /api/pomodoros` - Add completed pomodoro session
- `GET /api/pomodoros/:date` - Get pomodoros for specific date

### User Settings
- `GET /api/users/settings` - Get user preferences
- `PUT /api/users/settings` - Update user preferences

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 15+
- Edge 90+

## Performance

- Lazy-loaded components for faster initial load
- Tailwind CSS purged for production (~30KB gzipped)
- Vite optimizes bundle splitting
- Chart.js only loads when dashboard is visible

## Accessibility

- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigable controls
- High contrast dark/light modes
- Color-blind friendly palette

## Troubleshooting

### Timer not starting
- Check if browser allows JavaScript execution
- Verify localStorage is enabled
- Clear browser cache and reload

### Sound not playing
- Ensure `/ding.mp3` exists in public folder
- Check browser volume and notification permissions
- Try a different browser if issue persists

### Backend connection issues
- Verify MongoDB is running
- Check MONGODB_URI in .env file
- Ensure CORS is properly configured
- Check server console for error messages

### Dark mode not persisting
- Clear localStorage if corrupted
- Check if localStorage is enabled in browser
- Verify darkMode key in localStorage

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Author

**v1yaa** - [GitHub](https://github.com/v1yaa)

## Support

For issues, feature requests, or questions:
- Open an issue on [GitHub](https://github.com/v1yaa/Pomodoro-app/issues)
- Check existing documentation
- Review the codebase for implementation details

## Roadmap

- [ ] User statistics and weekly/monthly reports
- [ ] Multiple timer presets
- [ ] Browser notifications
- [ ] Mobile app with React Native
- [ ] Todoist/Google Calendar integration
- [ ] Social sharing features
- [ ] Team pomodoro sessions
- [ ] Advanced analytics with charts

---

**Happy pomodoro-ing! ⏱️🍅**
