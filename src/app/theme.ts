import { createTheme, alpha } from '@mui/material/styles';
import type { Tag } from '../domain/schema';

export type Appearance = 'light' | 'dark';
export const isAppearance = (value: unknown): value is Appearance => value === 'light' || value === 'dark';

export interface SurfaceTokens {
  surface: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  outline: string;
  outlineVariant: string;
}

export interface TagVisual {
  container: string;
  onContainer: string;
  accent: string;
  border: string;
}

declare module '@mui/material/styles' {
  interface Theme {
    surfaces: SurfaceTokens;
    tagVisuals: Record<Tag, TagVisual>;
  }
  interface ThemeOptions {
    surfaces?: SurfaceTokens;
    tagVisuals?: Record<Tag, TagVisual>;
  }
}

export const THEME_COLORS: Record<Appearance, string> = {
  light: '#f6f9fd',
  dark: '#0f141c',
};

export function recipeTheme(mode: Appearance) {
  const dark = mode === 'dark';

  const surfaces: SurfaceTokens = dark
    ? {
        surface: '#0f141c',
        surfaceContainerLowest: '#0b0f16',
        surfaceContainerLow: '#161d28',
        surfaceContainer: '#1c2533',
        surfaceContainerHigh: '#243042',
        primaryContainer: '#0e4179',
        onPrimaryContainer: '#d6e7ff',
        secondaryContainer: '#144b46',
        onSecondaryContainer: '#cbece8',
        tertiaryContainer: '#3f3014',
        onTertiaryContainer: '#fce3b6',
        outline: '#7f90a8',
        outlineVariant: '#2d394b',
      }
    : {
        surface: '#f6f9fd',
        surfaceContainerLowest: '#ffffff',
        surfaceContainerLow: '#eff4fb',
        surfaceContainer: '#e6eef8',
        surfaceContainerHigh: '#dce6f4',
        primaryContainer: '#d6e7ff',
        onPrimaryContainer: '#001c3b',
        secondaryContainer: '#cbece8',
        onSecondaryContainer: '#042522',
        tertiaryContainer: '#fef0d5',
        onTertiaryContainer: '#382400',
        outline: '#718096',
        outlineVariant: '#d4dfee',
      };

  const tagVisuals: Record<Tag, TagVisual> = dark
    ? {
        dish: {
          container: '#123a68',
          onContainer: '#a8d0ff',
          accent: '#9ac7ff',
          border: alpha('#9ac7ff', 0.24),
        },
        bakery: {
          container: '#443210',
          onContainer: '#f9ce82',
          accent: '#f9ce82',
          border: alpha('#f9ce82', 0.24),
        },
        dessert: {
          container: '#2f2557',
          onContainer: '#cec0ff',
          accent: '#c6b7ff',
          border: alpha('#c6b7ff', 0.24),
        },
      }
    : {
        dish: {
          container: '#d8e9ff',
          onContainer: '#0b3d75',
          accent: '#1a5fa8',
          border: alpha('#1a5fa8', 0.18),
        },
        bakery: {
          container: '#fdebc8',
          onContainer: '#6b4306',
          accent: '#a3660a',
          border: alpha('#a3660a', 0.18),
        },
        dessert: {
          container: '#e8e1ff',
          onContainer: '#3e277a',
          accent: '#5d42b0',
          border: alpha('#5d42b0', 0.18),
        },
      };

  const primaryMain = dark ? '#9ac7ff' : '#1a5fa8';
  const primaryContrast = dark ? '#002f5f' : '#ffffff';
  const secondaryMain = dark ? '#8bd6ce' : '#2b6e68';
  const secondaryContrast = dark ? '#003733' : '#ffffff';

  return createTheme({
    surfaces,
    tagVisuals,
    palette: {
      mode,
      primary: {
        main: primaryMain,
        contrastText: primaryContrast,
        light: surfaces.primaryContainer,
        dark: dark ? '#74b2ff' : '#134b87',
      },
      secondary: {
        main: secondaryMain,
        contrastText: secondaryContrast,
        light: surfaces.secondaryContainer,
        dark: dark ? '#6ac0b7' : '#1f534e',
      },
      warning: {
        main: dark ? '#f9ce82' : '#c77c06',
      },
      success: {
        main: dark ? '#8bd6ce' : '#1f6f5b',
      },
      background: {
        default: surfaces.surface,
        paper: dark ? surfaces.surfaceContainerLow : surfaces.surfaceContainerLowest,
      },
      text: {
        primary: dark ? '#e9f0fa' : '#16202e',
        secondary: dark ? '#b3c1d4' : '#4c5b70',
      },
      divider: surfaces.outlineVariant,
    },
    typography: {
      fontFamily: 'Roboto, "Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      h1: {
        fontSize: '2.5rem',
        lineHeight: 1.2,
        fontWeight: 700,
        letterSpacing: '-0.025em',
      },
      h2: {
        fontSize: '1.5rem',
        lineHeight: 1.32,
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      h3: {
        fontSize: '1.175rem',
        lineHeight: 1.4,
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      subtitle1: {
        fontSize: '1rem',
        lineHeight: 1.55,
        fontWeight: 500,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.75,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.6,
      },
      caption: {
        fontSize: '0.75rem',
        lineHeight: 1.4,
        letterSpacing: '0.02em',
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
        letterSpacing: '0.005em',
      },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 100,
            minHeight: 44,
            paddingInline: 20,
            transition: 'background-color 180ms cubic-bezier(0.2, 0, 0, 1), border-color 180ms cubic-bezier(0.2, 0, 0, 1), transform 140ms cubic-bezier(0.2, 0, 0, 1)',
            '&:active': {
              transform: 'scale(0.98)',
            },
          },
          sizeSmall: {
            minHeight: 36,
            paddingInline: 14,
          },
          containedPrimary: {
            backgroundColor: primaryMain,
            color: primaryContrast,
            '&:hover': {
              backgroundColor: dark ? '#b2d5ff' : '#144d8a',
            },
          },
          outlined: {
            borderColor: surfaces.outlineVariant,
            '&:hover': {
              borderColor: primaryMain,
              backgroundColor: alpha(primaryMain, 0.07),
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            minWidth: 44,
            minHeight: 44,
            transition: 'background-color 180ms cubic-bezier(0.2, 0, 0, 1)',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            fontWeight: 500,
            transition: 'background-color 180ms cubic-bezier(0.2, 0, 0, 1), border-color 180ms cubic-bezier(0.2, 0, 0, 1)',
            '&.MuiChip-filled.MuiChip-colorPrimary': {
              backgroundColor: surfaces.primaryContainer,
              color: surfaces.onPrimaryContainer,
              '& .MuiChip-icon': { color: 'inherit' },
              '&:hover, &.Mui-focusVisible': {
                backgroundColor: dark ? '#16508f' : '#c3ddff',
              },
            },
          },
          outlined: {
            borderColor: surfaces.outlineVariant,
          },
          label: {
            paddingInline: 12,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: surfaces.outlineVariant,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: surfaces.outline,
            },
          },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 24,
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            height: 3,
            borderRadius: '3px 3px 0 0',
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 48,
            fontWeight: 600,
            textTransform: 'none',
          },
        },
      },
      MuiFab: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: dark
              ? '0 4px 16px rgba(0, 0, 0, 0.48)'
              : '0 4px 16px rgba(15, 58, 110, 0.18)',
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            backgroundColor: dark ? '#e9f0fa' : '#1b2636',
            color: dark ? '#16202e' : '#f6f9fd',
          },
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          '*': { boxSizing: 'border-box' },
          html: {
            scrollPaddingTop: 88,
            WebkitFontSmoothing: 'antialiased',
          },
          'a, button, input': { WebkitTapHighlightColor: 'transparent' },
          '::selection': {
            background: surfaces.primaryContainer,
            color: surfaces.onPrimaryContainer,
          },
          ':focus-visible': {
            outline: `3px solid ${primaryMain}`,
            outlineOffset: 2,
          },
        },
      },
    },
  });
}
