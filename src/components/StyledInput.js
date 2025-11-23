import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function StyledInput({ iconName, ...props }) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <View style={styles.inputContainer}>
      {iconName && <MaterialCommunityIcons name={iconName} size={22} color={theme.colors.secondaryText} style={styles.icon} />}
      <TextInput
        style={styles.input}
        placeholderTextColor={theme.colors.secondaryText}
        {...props}
      />
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginVertical: 10,
    width: '100%',
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    color: theme.colors.text,
    fontSize: 16,
    fontFamily: 'Poppins_400Regular',
  },
});