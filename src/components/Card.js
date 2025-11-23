import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function Card({ children, style }) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return <View style={[styles.card, style]}>{children}</View>;
}

const getStyles = (theme) => StyleSheet.create({
  card: {
    // --- FIX: Access the color from theme.colors ---
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    marginVertical: 10,
  },
});