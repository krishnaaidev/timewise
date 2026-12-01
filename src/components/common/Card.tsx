import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useThemeStore } from '../../stores/useThemeStore';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'surface' | 'accent';
}

export const Card: React.FC<CardProps> = ({ children, style, variant = 'default' }) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const { colors } = currentTheme;

  const bg =
    variant === 'surface'
      ? colors.surfaceLight
      : variant === 'accent'
      ? `${colors.primary}12`
      : colors.card;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: bg,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
});
