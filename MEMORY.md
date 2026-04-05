# SecureM5 — Project Memory

## О проекте
- **Название:** SecureM5 (папка 5)
- **Описание:** P2P система видеонаблюдения на базе React Native 0.74.6 + WebRTC
- **Путь:** C:\jarvis-openclaude\projects\SecureM5
- **Тип:** Android + iOS приложение
- **Архитектура:** Feature-based, сервисный слой, Zustand store

## Отличия от SecureMesh (v4)
| Feature | SecureMesh | SecureM5 |
|---------|------------|----------|
| Навигация | Ручная state | React Navigation v6 |
| State | Context | Zustand + persist (AsyncStorage) |
| Логика | Inline в экранах | Сервисы отдельно |
| Топология | 1:1 | Mesh |
| Иконки | @expo/vector-icons | react-native-vector-icons |

## Структура проекта
```
SecureM5/
├── App.tsx
├── index.js
├── app.json
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js
├── .gitignore
├── .env.example
├── MEMORY.md
├── android/          (не собран)
├── ios/              (не собран)
└── src/
    ├── components/   (ConnectionStatus, PeerTile, ServerInput, VideoCard)
    ├── hooks/        (useRoom)
    ├── navigation/   (AppNavigator)
    ├── screens/      (Home, CreateRoom, JoinRoom, Room, Network, Stats, Settings)
    ├── services/     (SignalingService, WebRTCService, StorageService, DeviceService)
    ├── store/        (useAppStore с Zustand)
    ├── theme/        (colors, typography)
    ├── types/        (глобальные TS типы)
    └── utils/        (constants, helpers, validators)
```

## Зависимости
- react: 18.3.1
- react-native: 0.74.6
- react-native-webrtc: 124.0.0
- @react-navigation/native: ^6.1.17
- zustand: ^4.5.4
- @react-native-async-storage/async-storage: ^1.23.1
- react-native-vector-icons (MaterialCommunityIcons)
- react-native-gesture-handler, screens, safe-area-context

## Зависимости Android
- SDK: compileSdk=34, minSdk=23, targetSdk=34
- Kotlin: 1.9.10
- Gradle: 8.6
- AGP: 8.11.0-alpha09
- NDK: 25.1.8937393
- JDK: 17.0.18 (Eclipse Adoptium)

## Проблемы сборки (2026-04-04)
- **Не собран debug/release APK** — ошибки с зависимостями:
  - `profileinstaller-1.3.1.aar` не найден (Google maven)
  - `PackageList` не генерируется (codegen issue)
  - `react-native-gesture-handler` не может собрать `annotation-experimental-1.4.1`
- **Решение для будущей сессии:** скопить рабочий `android/` папку из `../securemesh/android/` и адаптировать:
  - Заменить `com.securemesh` → `com.securem5`
  - Обновить applicationId в app/build.gradle
  - Запустить `./gradlew assembleRelease`

## Сервер Signaling
- URL по умолчанию: `ws://192.168.1.100:3001`
- Использует WebSocket
- Требуется внешний сервер для signaling (не встроен в приложение)

## Команды сборки
```bash
cd C:\jarvis-openclaude\projects\SecureM5
npm install
cd android
.\gradlew.bat assembleRelease
```

## Статус: APK НЕ СОБРАН (2026-04-04)
Нужно: скопировать android из securemesh, исправить package name, собрать.
