# VoiceToIA

VoiceToIA is a React Native application that allows users to manage and categorize expenses efficiently. The app supports adding, editing, and deleting expenses, filtering by date, and exporting reports to Excel. It also integrates with Together AI to process and classify expenses using natural language input.

**VoiceToIA uses a speech-to-text library to convert your voice into text, and then processes that text with the Together AI integration to extract structured expense data in JSON format, which is automatically added to your expense list.**

This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

## ⚙️ Configuration

Before running the application, you need to set up the environment variables.

1.  Create a file named `.env` in the root of the project.
2.  Open the `.env` file and add the following lines:

    ```
    TOGETHER_AI_API_KEY="YOUR_TOGETHER_AI_API_KEY"
    GROQ_API_KEY="YOUR_GROQ_API_KEY"
    ```

3.  Replace the placeholders with your actual API keys from Together AI and Groq. Together AI is used by default; Groq is used when the **Usar Groq** switch is enabled in the Configuration screen.

After changing `.env`, restart Metro with `npm start -- --reset-cache` so the new values are picked up.

The `.env` file is included in the `.gitignore`, so your API key will not be committed to the repository. 

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Build APK (Android)

To generate a production-ready APK that can be installed on any Android device without requiring Metro or development dependencies, follow these steps:

### Generate Release APK

From the root of your React Native project, run:

```sh

# using Gradle directly
cd android && ./gradlew clean assembleRelease
```

### Locate the APK

After a successful build, you can find your APK at:

```
android/app/build/outputs/apk/release/app-release.apk
```

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
