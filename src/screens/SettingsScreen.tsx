/**
 * SecureM5 - SettingsScreen
 *
 * Application settings: server, theme, device name, storage
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Icon';

import { colors } from '../theme';
import { useAppStore } from '../store/useAppStore';
import { ServerUrlInput } from '../components/ServerUrlInput';

export function SettingsScreen() {
  const { settings, updateSettings, localDevice, setLocalDevice } = useAppStore();

  const [serverHistory] = useState<string[]>([
    '192.168.1.100:3001',
    '10.0.2.2:3001',
    'localhost:3001',
  ]);

  const handleServerSave = async (url: string) => {
    // Add ws:// prefix if missing
    const fullUrl = url.startsWith('ws://') ? url : `ws://${url}`;
    updateSettings({ signalingServerUrl: fullUrl });
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    updateSettings({ theme });
  };

  const handleDeviceRename = () => {
    // Could open modal to rename
    Alert.alert('Поддержка', 'Изменение имени устройства будет в будущих версиях');
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Сброс настроек',
      'Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Сбросить',
          style: 'destructive',
          onPress: () => {
            useAppStore.getState().resetSettings();
          },
        },
      ],
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Настройки</Text>

      {/* Signaling Server */}
      <Text style={styles.section}>Signaling Сервер</Text>
      <ServerUrlInput
        initialValue={settings.signalingServerUrl}
        onSave={handleServerSave}
        history={serverHistory}
      />

      {/* Theme */}
      <Text style={styles.section}>Внешний вид</Text>
      <View style={styles.card}>
        <SettingRow
          icon="theme-light-dark"
          label="Тема"
          value={settings.theme === 'system' ? 'Системная' : settings.theme === 'dark' ? 'Тёмная' : 'Светлая'}
        >
          <View style={styles.themeSegments}>
            {(['light', 'dark', 'system'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.themeSegment, settings.theme === t && styles.themeSegmentActive]}
                onPress={() => handleThemeChange(t)}
              >
                <Text style={[styles.themeSegmentText, settings.theme === t && styles.themeSegmentTextActive]}>
                  {t === 'light' ? 'Светлая' : t === 'dark' ? 'Тёмная' : 'Система'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SettingRow>
      </View>

      {/* Device */}
      <Text style={styles.section}>Устройство</Text>
      <View style={styles.card}>
        <SettingRow
          icon="cellphone"
          label="Имя устройства"
          value={localDevice?.name || 'Неизвестно'}
        >
          <TouchableOpacity style={styles.editButton} onPress={handleDeviceRename}>
            <Icon name="pencil" size={18} color={colors.dark.primary} />
          </TouchableOpacity>
        </SettingRow>

        <SettingRow
          icon="identifier"
          label="Device ID"
          value={localDevice?.id.substring(0, 12) + '...'}
          copyable
        />
      </View>

      {/* Options */}
      <Text style={styles.section}>Опции</Text>
      <View style={styles.card}>
        <SettingRow
          icon="reload"
          label="Автоматическое переподключение"
          value={settings.autoReconnect ? 'Вкл' : 'Выкл'}
        >
          <Switch
            value={settings.autoReconnect}
            onValueChange={() => updateSettings({ autoReconnect: !settings.autoReconnect })}
            trackColor={{ false: colors.dark.border, true: colors.dark.primary }}
          />
        </SettingRow>

        <SettingRow
          icon="chart-line"
          label="Сбор статистики"
          value={settings.statsCollection ? 'Вкл' : 'Выкл'}
        >
          <Switch
            value={settings.statsCollection}
            onValueChange={() => updateSettings({ statsCollection: !settings.statsCollection })}
            trackColor={{ false: colors.dark.border, true: colors.dark.primary }}
          />
        </SettingRow>
      </View>

      {/* About */}
      <Text style={styles.section}>О приложении</Text>
      <View style={styles.card}>
        <SettingRow icon="information" label="Версия" value="1.0.0" />
        <SettingRow icon="package" label="React Native" value="0.74.6" />
        <SettingRow icon="git" label="WebRTC" value="124.0.0" />
      </View>

      {/* Danger Zone */}
      <Text style={[styles.section, { color: colors.dark.error }]}>Опасная зона</Text>
      <TouchableOpacity style={styles.dangerButton} onPress={handleResetSettings}>
        <Icon name="refresh" size={20} color={colors.dark.error} />
        <Text style={styles.dangerText}>Сбросить настройки</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ============ Setting Row ============

function SettingRow({
  icon,
  label,
  value,
  children,
  copyable,
}: {
  icon: string;
  label: string;
  value: string;
  children?: React.ReactNode;
  copyable?: boolean;
}) {
  const handleCopy = () => {
    // Would need Clipboard API
    Alert.alert('Скопировано', `Скопировано: ${value}`);
  };

  return (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <Icon name={icon as any} size={20} color={colors.dark.textSecondary} />
        <View style={styles.settingTexts}>
          <Text style={styles.settingLabel}>{label}</Text>
          <Text style={styles.settingValue} onPress={copyable ? handleCopy : undefined}>
            {value}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.background,
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.dark.text,
    marginBottom: 24,
  },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark.textSecondary,
    marginTop: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingTexts: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.text,
  },
  settingValue: {
    fontSize: 12,
    color: colors.dark.textSecondary,
    marginTop: 2,
  },
  editButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: colors.dark.surface,
  },
  themeSegments: {
    flexDirection: 'row',
    borderRadius: 8,
    backgroundColor: colors.dark.surface,
    padding: 2,
  },
  themeSegment: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  themeSegmentActive: {
    backgroundColor: colors.dark.primary,
  },
  themeSegmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark.text,
  },
  themeSegmentTextActive: {
    color: '#FFF',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.dark.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.dark.error,
    marginTop: 8,
  },
  dangerText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark.error,
  },
});
