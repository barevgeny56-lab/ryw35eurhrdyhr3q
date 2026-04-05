/**
 * SecureM5 - ServerUrlInput Component
 *
 * Validated URL input for signaling server configuration with history suggestions
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { colors } from '../theme';
import { isValidServerUrl } from '../utils/validators';

interface ServerUrlInputProps {
  /** Initial URL value */
  initialValue?: string;
  /** Called when user saves a valid URL */
  onSave: (url: string) => void;
  /** Previously used URLs for suggestions */
  history?: string[];
  /** Whether the input is editable */
  editable?: boolean;
  /** Error message to display */
  error?: string;
}

export function ServerUrlInput({
  initialValue = '',
  onSave,
  history = [],
  editable = true,
  error,
}: ServerUrlInputProps) {
  const [url, setUrl] = useState(initialValue);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [inputError, setInputError] = useState(error || '');

  const valid = isValidServerUrl(url);

  const handleSave = () => {
    if (!valid) {
      setInputError('Некорректный URL. Должен начинаться с ws:// или wss://');
      return;
    }
    setInputError('');
    onSave(url); // Trimmed URL
  };

  const handleHistorySelect = useCallback(
    (item: string) => {
      setUrl(item);
      setShowSuggestions(false);
      setInputError('');
    },
    [],
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Icon
          name="server"
          size={20}
          color={colors.dark.primary}
        />
        <Text style={styles.title}>Signaling Server</Text>
      </View>

      {/* Input */}
      <View style={styles.inputRow}>
        <View style={[styles.inputContainer, valid && styles.inputValid, inputError && styles.inputError]}>
          <Text style={styles.prefix}>ws://</Text>

          <TextInput
            style={styles.input}
            value={url}
            onChangeText={(text) => {
              setUrl(text);
              if (inputError) setInputError('');
            }}
            onFocus={() => history.length > 0 && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            placeholder="адрес:порт"
            placeholderTextColor={colors.dark.textSecondary}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            editable={editable}
            selectTextOnFocus
          />

          {valid && (
            <Icon
              name="check-circle"
              size={20}
              color={colors.dark.success}
            />
          )}
        </View>
      </View>

      {/* Error Text */}
      {inputError && (
        <Text style={styles.errorText}>{inputError}</Text>
      )}

      {/* History Suggestions */}
      {showSuggestions && history.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Недавние:</Text>
          {history.slice(0, 3).map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionItem}
              onPress={() => handleHistorySelect(item)}
            >
              <Icon
                name="clock-time-three-outline"
                size={16}
                color={colors.dark.textSecondary}
              />
              <Text style={styles.suggestionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, !valid && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={!valid}
      >
        <Text style={styles.saveButtonText}>
          {valid ? 'Сохранить' : 'Введите корректный URL'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ============ Styles ============

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  inputValid: {
    borderColor: colors.dark.success,
  },
  inputError: {
    borderColor: colors.dark.error,
  },
  prefix: {
    color: colors.dark.textSecondary,
    fontSize: 14,
    marginRight: 4,
  },
  input: {
    flex: 1,
    color: colors.dark.text,
    fontSize: 14,
    padding: 8,
  },
  errorText: {
    color: colors.dark.error,
    fontSize: 12,
    marginTop: 4,
  },
  suggestionsContainer: {
    marginTop: 8,
    backgroundColor: colors.dark.card,
    borderRadius: 8,
    padding: 8,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark.textSecondary,
    marginBottom: 4,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 4,
    gap: 8,
  },
  suggestionText: {
    color: colors.dark.primary,
    fontSize: 13,
  },
  saveButton: {
    marginTop: 12,
    backgroundColor: colors.dark.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: colors.dark.textSecondary,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});


