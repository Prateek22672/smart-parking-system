# Smart Parking System 🅿️

A modern, cross-platform parking management application built with React Native, Expo, and Firebase. Find, reserve, and manage parking spots with real-time availability tracking and geofencing capabilities.

## Features ✨

- **Real-time Parking Slot Availability** - View live parking spot status
- **Parking Map Integration** - Visual parking lot mapping
- **Geofencing** - Automatic notifications when near parking areas
- **User Authentication** - Secure login and signup with Firebase
- **Dashboard Analytics** - Track parking insights and history
- **Push Notifications** - Stay updated with slot availability
- **Cross-Platform** - Works on iOS, Android, and Web
- **NativeWind Styling** - Beautiful, responsive UI with Tailwind CSS

## Tech Stack 🛠️

- **Frontend**: React Native with Expo
- **Routing**: Expo Router (Tab-based navigation)
- **Backend**: Firebase (Firestore, Authentication)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Geolocation**: Expo Geofence Service
- **Language**: TypeScript

## Prerequisites 📋

Before you begin, ensure you have installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Expo CLI** (will be installed with npm)
- **Git** - [Download here](https://git-scm.com/)

## Installation Steps 📦

### Step 1: Clone the Repository

```bash
git clone https://github.com/Prateek22672/smart-parking-system.git
cd smart-parking-system
```

### Step 2: Install Dependencies

```bash
npm install
```

Or if you prefer yarn:

```bash
yarn install
```

### Step 3: Set Up Environment Variables

The `.env` file is included in the repository. Make sure it contains:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_DATABASE_URL=your_database_url
```

Update these values with your Firebase project credentials.

### Step 4: Clear Cache (Optional but Recommended)

```bash
npm run reset-project
```

or

```bash
npx expo start -c
```

### Step 5: Start Development Server

```bash
npm start
```

This will start the Expo development server and display a QR code.

## Running on Different Platforms 🚀

### Run on Android

After running `npm start`, press `a`:

```bash
npm run android
```

Or in the Expo CLI menu, press `a`.

### Run on iOS

After running `npm start`, press `i`:

```bash
npm run ios
```

Or in the Expo CLI menu, press `i`.

### Run on Web

```bash
npm run web
```

Or in the Expo CLI menu, press `w`.

### Using Expo Go

1. Download the [Expo Go](https://expo.dev/go) app on your mobile device
2. Run `npm start`
3. Scan the QR code with your device
4. The app will load in Expo Go

## Project Structure 📁

```
smart-parking-system/
├── app/
│   ├── _layout.tsx          # Root layout
│   ├── index.tsx            # Home screen
│   ├── login.tsx            # Login screen
│   ├── signup.tsx           # Signup screen
│   └── (tabs)/              # Tab-based navigation
│       ├── dashboard.tsx     # Dashboard screen
│       ├── insights.tsx      # Analytics/Insights
│       ├── profile.tsx       # User profile
│       └── slots.tsx         # Parking slots view
├── components/
│   ├── ParkingMap.tsx       # Map component
│   ├── SlotCard.tsx         # Individual slot card
│   └── NotificationModal.tsx # Notifications
├── context/
│   ├── AuthContext.tsx      # Authentication context
│   └── ParkingContext.tsx   # Parking data context
├── hooks/
│   ├── useGeofence.ts       # Geofencing hook
│   └── use-color-scheme.web.ts
├── services/
│   ├── GeofenceService.ts   # Geofencing service
│   └── NotificationService.ts # Push notifications
├── constants/
│   ├── theme.ts             # Theme configuration
│   ├── icons.js             # Icon constants
│   └── aiPrompts.ts         # AI prompt templates
├── utils/
│   └── seedSlots.ts         # Utility functions
└── package.json             # Dependencies
```

## Environment Variables Explained 🔐

The `.env` file contains sensitive configuration:

- `EXPO_PUBLIC_FIREBASE_*` - Firebase project credentials
- These are marked as "PUBLIC" so they're safe to expose in client code
- Update with your Firebase console project settings

## Available Scripts 📝

```bash
npm start              # Start Expo development server
npm run android        # Run on Android emulator
npm run ios           # Run on iOS simulator
npm run web           # Run on web browser
npm run lint          # Run ESLint
npm run reset-project # Reset project to initial state
```

## Firebase Setup 🔥

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Copy your Firebase config credentials
4. Update the `.env` file with your credentials
5. Enable required Firebase services:
   - Authentication (Email/Password)
   - Firestore Database
   - Realtime Database (for parking slots)

## Troubleshooting 🔧

### Issue: "npm: command not found"

**Solution**: Install Node.js from [nodejs.org](https://nodejs.org/)

### Issue: Expo not found

**Solution**: 
```bash
npm install -g expo-cli
```

### Issue: Port 8081 already in use

**Solution**:
```bash
npm start -- --port 8082
```

### Issue: Firebase authentication errors

**Solution**: Verify your `.env` file has correct Firebase credentials from Firebase Console

### Issue: Module not found errors

**Solution**:
```bash
rm -rf node_modules
npm install
npm start -c
```

### Issue: Geofencing not working on Android

**Solution**: Ensure location permissions are granted in Android Settings

## Development Tips 💡

- Hot Reload: Changes auto-apply on save
- Use Expo Dev Tools: Press `j` in terminal for more options
- Debug JavaScript: Press `j` for debugger (Chrome DevTools opens)
- Use `console.log()` - output appears in Expo terminal
- Check Firebase logs in Firebase Console for backend issues

## Building for Production 📦

### For Android (.apk or .aab):

```bash
expo build:android
```

### For iOS (.ipa):

```bash
expo build:ios
```

For detailed production build instructions, see [Expo Build Docs](https://docs.expo.dev/build/setup/)

## Contributing 🤝

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License 📄

This project is licensed under the MIT License - see the LICENSE file for details.

## Support & Contact 📧

For questions, issues, or suggestions:
- Create an issue on [GitHub Issues](https://github.com/Prateek22672/smart-parking-system/issues)
- Contact: [Your Contact Info]

## Acknowledgments 🙏

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Community](https://reactnative.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [NativeWind Documentation](https://www.nativewind.dev/)

---

**Happy Parking! 🚗**
