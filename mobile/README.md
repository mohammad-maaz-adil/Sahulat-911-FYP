# 📱 Sahulat 911 – Mobile App

**Emergency Response System** – React Native (Expo) mobile client

A modern, dark-themed emergency response mobile application built with React Native and Expo. Fully integrated with the existing Sahulat 911 MERN backend.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`) or use `npx expo`
- Android emulator or Expo Go app on physical device
- Backend server running (`cd ../backend && npm start`)

### Installation

```bash
cd mobile
npm install
```

### Running the App

```bash
# Start Expo dev server
npx expo start

# Android specifically
npx expo start --android

# Clear cache if needed
npx expo start -c
```

### Backend Configuration

Edit `src/config/env.js` to point to your backend:

```javascript
// For Android emulator → host machine's localhost
API_URL: 'http://10.0.2.2:5000/api'

// For physical device → use your machine's local IP
API_URL: 'http://192.168.x.x:5000/api'

// For production
API_URL: 'https://your-backend.vercel.app/api'
```

---

## 📁 Project Structure

```
mobile/
├── App.js                          # Root entry point
├── app.json                        # Expo configuration
├── package.json                    # Dependencies
│
└── src/
    ├── config/
    │   └── env.js                  # API URL & timeouts
    │
    ├── context/
    │   ├── AuthContext.js          # Auth state (user, token, login/logout)
    │   └── AppContext.js           # Network state, global loading
    │
    ├── services/
    │   ├── api.js                  # Axios instance + interceptors
    │   ├── authService.js          # Login, register, profile APIs
    │   └── incidentService.js      # Create/get incidents
    │
    ├── navigation/
    │   ├── AppNavigator.js         # Root (Auth ↔ Main switch)
    │   ├── AuthNavigator.js        # Welcome → Login → Register
    │   └── TabNavigator.js         # Home | History | Profile | More
    │
    ├── screens/
    │   ├── SplashScreen.js         # Animated loading
    │   ├── auth/
    │   │   ├── WelcomeScreen.js    # Hero + CTAs
    │   │   ├── LoginScreen.js      # ID/Email + Password
    │   │   └── RegisterScreen.js   # Citizen registration
    │   ├── home/
    │   │   ├── HomeScreen.js       # Dashboard + SOS button
    │   │   └── SOSScreen.js        # GPS + countdown + submit
    │   ├── incidents/
    │   │   ├── CategoryScreen.js   # Sub-category picker
    │   │   └── ConfirmationScreen.js
    │   ├── history/
    │   │   └── HistoryScreen.js    # Incident list
    │   ├── profile/
    │   │   └── ProfileScreen.js    # Edit profile + logout
    │   └── MoreScreen.js           # Contacts + settings
    │
    ├── components/
    │   ├── buttons/SOSButton.js    # Animated pulse SOS
    │   ├── cards/
    │   │   ├── CategoryCard.js     # Glassmorphic category
    │   │   └── IncidentCard.js     # History list item
    │   ├── inputs/FormInput.js     # Styled input
    │   └── common/
    │       ├── LoadingOverlay.js
    │       └── NetworkBanner.js
    │
    └── utils/
        ├── theme.js                # Design tokens (colors, fonts, etc.)
        ├── helpers.js              # Formatters, validators, categories
        └── location.js             # GPS + permissions
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#0A1628` (Deep Navy) | App background, headers |
| Secondary | `#FF2D55` (Electric Red) | SOS button, critical alerts |
| Accent | `#00D4AA` (Cyan/Teal) | Interactive elements, CTAs |
| Background | `#111827` (Charcoal) | Screen backgrounds |
| Surface | `#1F2937` (Dark Gray) | Cards, inputs |
| Success | `#10B981` (Green) | Resolved status |
| Warning | `#F59E0B` (Amber) | Pending status |

---

## 🔗 API Integration

| Feature | Method | Endpoint |
|---------|--------|----------|
| Register | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
| Get Profile | GET | `/api/auth/me` |
| Update Profile | PUT | `/api/auth/profile` |
| Create Incident | POST | `/api/incidents` |
| Get All Incidents | GET | `/api/incidents` |
| Logout | POST | `/api/auth/logout` |

---

## 📲 App Flow

```
Splash → (token check) → Welcome → Login/Register
                        ↓ (authenticated)
                    Home Dashboard
                    ├── SOS → GPS → Countdown → Submit → Confirmation
                    ├── Category → Sub-category → GPS → Submit → Confirmation
                    ├── History (pull-to-refresh)
                    ├── Profile (edit + logout)
                    └── More (contacts + settings)
```

---

## 🛡️ Security

- JWT stored in AsyncStorage (consider SecureStore for production)
- Bearer token auto-attached via Axios interceptor
- 401 responses trigger automatic logout
- Token validated on app startup
- No sensitive data logged

---

## 📄 License

Part of the Sahulat 911 Emergency Response System project.
