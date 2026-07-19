import { useApp } from '../context/AppContext';
import { getColors, getGradients } from '../utils/theme';
import { useMemo } from 'react';

export const useTheme = () => {
  const { isDark } = useApp();

  const theme = useMemo(() => {
    const colors = getColors(isDark);
    const gradients = getGradients(colors, isDark);
    return { colors, gradients, isDark };
  }, [isDark]);

  return theme;
};
