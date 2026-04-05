# SecureM5 — P2P Video Surveillance

Децентрализованная P2P система видеонаблюдения на базе React Native + WebRTC.

## Архитектура

```
src/
├── screens/     # Экраны приложения
├── components/  # Переиспользуемые UI компоненты
├── services/    # Сервисный слой (Signaling, WebRTC, Storage, Device)
├── store/       # Zustand store для глобального состояния
├── hooks/       # React hooks для интеграции сервисов
├── navigation/  # React Navigation v6
├── types/       # TypeScript типы
├── utils/       # Утилиты и константы
└── theme/       # Тема (цвета, типографика)
```

## Отличия от SecureMesh

| Feature | SecureMesh (v4) | SecureM5 (v5) |
|---------|-----------------|---------------|
| Навигация | Ручная через state | React Navigation v6 |
| State | React Context | Zustand + persist |
| Логика | Inline в экранах | Сервисный слой |
| Топология | 1:1 | Mesh (многоточечная) |
| Настройки | Не сохраняются | AsyncStorage с persist |
| Статистика | Нет | Real-time stats |
| Переподключение | Нет | Автоматическое |

## Ключевые компоненты

### Сервисы
- **SignalingService** — WebSocket с автоматическим переподключением и keepalive
- **WebRTCService** — управление RTCPeerConnection, media streams, статистика
- **StorageService** — AsyncStorage для настроек и истории подключений
- **DeviceService** — идентификация устройства

### Хуки
- **useWebRTC** — главный хук для работы с комнатой (создание, присоединение, WebRTC handshake)

### Store
- **useAppStore** — Zustand store с persist в AsyncStorage

## Установка и запуск

```bash
# Установка зависимостей
npm install

# Установка зависимостей нативных модулей (iOS)
cd ios && pod install && cd ..

# Запуск Metro
npm start

# Сборка и запуск на Android
npm run android

# Сборка и запуск на iOS
npm run ios
```

## Зависимости

- React Native 0.74.6
- react-native-webrtc 124.0.0
- React Navigation v6
- Zustand для state management
- @react-native-async-storage/async-storage
- react-native-vector-icons
- react-native-gesture-handler
- react-native-screens

## Лицензия

MIT
