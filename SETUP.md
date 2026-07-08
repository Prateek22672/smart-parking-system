# Quick Setup Guide 🚀

This file contains copy-paste ready commands to get the app running quickly.

## Prerequisites Check

Verify you have Node.js installed:
```bash
node --version
npm --version
```

Should show v18+ for Node.js

## Complete Setup (Copy-Paste Commands)

### On Windows PowerShell:

```powershell
# 1. Clone repository
git clone https://github.com/Prateek22672/smart-parking-system.git
cd smart-parking-system

# 2. Install dependencies
npm install

# 3. Clear cache (optional)
npm run reset-project

# 4. Start development server
npm start
```

### On macOS/Linux Bash:

```bash
# 1. Clone repository
git clone https://github.com/Prateek22672/smart-parking-system.git
cd smart-parking-system

# 2. Install dependencies
npm install

# 3. Clear cache (optional)
npm run reset-project

# 4. Start development server
npm start
```

## After npm start

You'll see output like:
```
› Press a – open Android
› Press i – open iOS
› Press w – open web
› Press e – clear console
› Press r – reload app
› Press j – open debugger
› Press c – clear cache
```

### Choose your platform:

**Android:**
```bash
# In terminal, press: a
# OR run separately:
npm run android
```

**iOS:**
```bash
# In terminal, press: i
# OR run separately:
npm run ios
```

**Web:**
```bash
# In terminal, press: w
# OR run separately:
npm run web
```

**Expo Go (on phone):**
- Download Expo Go app
- Scan QR code shown in terminal
- App loads on your phone

## Useful Commands

```bash
npm start              # Start dev server
npm run lint          # Check code quality
npm run reset-project # Reset to blank state
npm run android        # Run on Android
npm run ios           # Run on iOS
npm run web           # Run on web
```

## Configuration

### Update Firebase Settings

Edit `.env` file:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://your_project_id.firebaseio.com
```

Get these values from [Firebase Console](https://console.firebase.google.com/)

## Common Issues & Fixes

### Port 8081 is already in use:
```bash
npm start -- --port 8082
```

### Module errors after clone:
```bash
rm -rf node_modules
npm install
npm start -c
```

### .env file not working:
- Make sure you've added the correct Firebase credentials
- Restart the dev server: `npm start`

### Git not installed:
```bash
# Windows
# Download from https://git-scm.com/

# macOS
brew install git

# Linux
sudo apt install git
```

### Node.js not installed:
Download from https://nodejs.org/ (LTS version recommended)

## Deployment to Devices

### Physical Android Device:
1. Connect USB cable
2. Enable Developer Mode on phone
3. Run: `npm run android`

### Physical iOS Device:
1. Mac required
2. Connect via cable
3. Run: `npm run ios`

## Need Help?

- Check main [README.md](./README.md) for detailed docs
- See [Expo Docs](https://docs.expo.dev/)
- Report issues on [GitHub Issues](https://github.com/Prateek22672/smart-parking-system/issues)

---

**All set! Happy coding! 🎉**
