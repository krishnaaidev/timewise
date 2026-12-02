import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { LiveMotionPreset } from '../../types/theme';

interface CharacterThemeBadgeProps {
  id: LiveMotionPreset;
}

export const CharacterThemeBadge: React.FC<CharacterThemeBadgeProps> = ({ id }) => {
  switch (id) {
    case 'spiderman':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="16" fill="#E11D48" stroke="#1E3A8A" strokeWidth="2" />
          <Polygon points="8,14 16,17 11,22" fill="#FFFFFF" />
          <Polygon points="28,14 20,17 25,22" fill="#FFFFFF" />
        </Svg>
      );
    case 'marvel':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="16" fill="#991B1B" stroke="#FBBF24" strokeWidth="2" />
          <Circle cx="18" cy="18" r="7" fill="#38BDF8" />
        </Svg>
      );
    case 'doraemon':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="16" fill="#0284C7" />
          <Circle cx="18" cy="20" r="11" fill="#FFFFFF" />
          <Circle cx="18" cy="16" r="3" fill="#EF4444" />
          <Circle cx="18" cy="30" r="4" fill="#FACC15" />
        </Svg>
      );
    case 'sinchan':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="15" fill="#FDBA74" />
          <Path d="M6,14 Q18,4 30,14 Z" fill="#18181B" />
          <Line x1="9" y1="16" x2="15" y2="15" stroke="#18181B" strokeWidth="2.5" />
          <Line x1="21" y1="15" x2="27" y2="16" stroke="#18181B" strokeWidth="2.5" />
        </Svg>
      );
    case 'oggy':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Polygon points="6,16 4,4 14,12" fill="#2563EB" />
          <Polygon points="30,16 32,4 22,12" fill="#2563EB" />
          <Circle cx="18" cy="20" r="13" fill="#2563EB" />
          <Circle cx="18" cy="22" r="5" fill="#EF4444" />
        </Svg>
      );
    case 'cinderella':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Path d="M6,26 L10,12 L18,20 L26,12 L30,26 Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.5" />
          <Circle cx="18" cy="8" r="2.5" fill="#FDE047" />
        </Svg>
      );
    case 'barbie':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Path d="M18,30 C18,30 6,21 6,13 C6,8 10,6 13.5,6 C16,6 17.5,8 18,9.5 C18.5,8 20,6 22.5,6 C26,6 30,8 30,13 C30,21 18,30 18,30 Z" fill="#EC4899" />
        </Svg>
      );
    case 'batman':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="16" fill="#F59E0B" />
          <Path d="M18,8 L20,12 L22,8 L22,15 L29,18 L24,25 L18,29 L12,25 L7,18 L14,15 L14,8 L16,12 Z" fill="#090A0F" />
        </Svg>
      );
    case 'harry_potter':
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="12" cy="18" r="6" fill="none" stroke="#FBBF24" strokeWidth="2.2" />
          <Circle cx="24" cy="18" r="6" fill="none" stroke="#FBBF24" strokeWidth="2.2" />
          <Line x1="18" y1="18" x2="18" y2="18" stroke="#FBBF24" strokeWidth="2" />
          <Polygon points="19,5 15,11 19,11 17,15 22,9 18,9" fill="#FDE047" />
        </Svg>
      );
    default:
      // Wednesday
      return (
        <Svg width="36" height="36" viewBox="0 0 36 36">
          <Circle cx="18" cy="18" r="15" fill="#18181F" stroke="#8B5CF6" strokeWidth="1.8" />
          <Path d="M21,9 A9,9 0 1,0 26,23 A7,7 0 1,1 21,9 Z" fill="#E4E4E7" />
        </Svg>
      );
  }
};
