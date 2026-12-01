import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeStore } from '../../stores/useThemeStore';

interface BadgeProps {
  label: string;
  color?: string;
  variant?: 'solid' | 'subtle' | 'outline';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  color,
  variant = 'subtle',
  size = 'sm',
}) => {
  const currentTheme = useThemeStore((s) => s.currentTheme);
  const badgeColor = color || currentTheme.colors.primary;

  const isSubtle = variant === 'subtle';
  const isOutline = variant === 'outline';

  const backgroundColor = isOutline
    ? 'transparent'
    : isSubtle
    ? `${badgeColor}22`
    : badgeColor;

  const textColor = isOutline || isSubtle ? badgeColor : '#FFFFFF';
  const borderColor = isOutline ? badgeColor : 'transparent';

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        {
          backgroundColor,
          borderColor,
          borderWidth: isOutline ? 1 : 0,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeSm: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontWeight: '600',
  },
  textSm: {
    fontSize: 11,
  },
  textMd: {
    fontSize: 13,
  },
});
