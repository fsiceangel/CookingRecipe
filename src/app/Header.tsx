import { useState, type MouseEvent } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
  useScrollTrigger,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Language } from '../domain/schema';
import type { Messages } from '../shared/i18n';
import { BookIcon, CheckIcon, ExpandIcon, LanguageIcon, MoonIcon, SunIcon } from '../shared/icons';
import type { Appearance } from './theme';

interface Props {
  language: Language;
  onLanguage: (language: Language) => void;
  appearance: Appearance;
  onToggle: () => void;
  text: Messages;
}

const LANGUAGE_OPTIONS: { code: Language; label: string; short: string }[] = [
  { code: 'cn', label: '中文', short: '中' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fr', label: 'Français', short: 'FR' },
];

export function Header({ language, onLanguage, appearance, onToggle, text }: Props) {
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 12 });
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const currentLang = LANGUAGE_OPTIONS.find(option => option.code === language) ?? LANGUAGE_OPTIONS[0];

  function handleOpenMenu(event: MouseEvent<HTMLElement>) {
    setMenuAnchor(event.currentTarget);
  }

  function handleSelectLanguage(next: Language) {
    onLanguage(next);
    setMenuAnchor(null);
  }

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      className="app-header"
      sx={theme => ({
        bgcolor: scrolled
          ? alpha(theme.surfaces.surfaceContainer, 0.92)
          : alpha(theme.surfaces.surface, 0.88),
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderColor: scrolled ? theme.surfaces.outlineVariant : 'transparent',
        boxShadow: scrolled
          ? theme.palette.mode === 'dark'
            ? '0 2px 12px rgba(0, 0, 0, 0.35)'
            : '0 2px 12px rgba(15, 58, 110, 0.08)'
          : 'none',
        transition: 'background-color 200ms ease, border-color 200ms ease, box-shadow 200ms ease',
      })}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: { xs: 0.75, sm: 1.5 }, minHeight: { xs: 64, sm: 72 } }}>
          <Box
            component="a"
            href="#/"
            aria-label={text.app}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              color: 'text.primary',
              textDecoration: 'none',
              flex: 1,
              minWidth: 0,
              borderRadius: '16px',
              py: 0.5,
              pr: 1,
            }}
          >
            <Box
              sx={theme => ({
                width: { xs: 40, sm: 44 },
                height: { xs: 40, sm: 44 },
                borderRadius: '14px',
                bgcolor: theme.surfaces.primaryContainer,
                color: theme.surfaces.onPrimaryContainer,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                boxShadow: theme.palette.mode === 'dark'
                  ? 'inset 0 0 0 1px rgba(154, 199, 255, 0.18)'
                  : 'inset 0 0 0 1px rgba(26, 95, 168, 0.14)',
              })}
            >
              <BookIcon fontSize="small" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="span"
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  lineHeight: 1.25,
                  letterSpacing: '-0.015em',
                }}
              >
                {text.app}
              </Typography>
              <Typography
                component="span"
                sx={{
                  display: { xs: 'block', sm: 'none' },
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  lineHeight: 1.25,
                }}
              >
                {text.appShort}
              </Typography>
              <Typography
                component="span"
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  fontSize: '0.675rem',
                  fontWeight: 600,
                  letterSpacing: '0.16em',
                  color: 'text.secondary',
                  mt: 0.15,
                }}
              >
                COOKING RECIPE
              </Typography>
            </Box>
          </Box>

          <Tooltip title={appearance === 'light' ? text.dark : text.light}>
            <IconButton
              onClick={onToggle}
              aria-label={appearance === 'light' ? text.dark : text.light}
              sx={theme => ({
                color: 'text.primary',
                bgcolor: theme.surfaces.surfaceContainerLow,
                border: '1px solid',
                borderColor: theme.surfaces.outlineVariant,
                '&:hover': {
                  bgcolor: theme.surfaces.surfaceContainerHigh,
                },
              })}
            >
              {appearance === 'light' ? <MoonIcon fontSize="small" /> : <SunIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Button
            onClick={handleOpenMenu}
            aria-label={text.language}
            aria-haspopup="menu"
            aria-expanded={Boolean(menuAnchor)}
            variant="outlined"
            startIcon={<LanguageIcon fontSize="small" />}
            endIcon={<ExpandIcon fontSize="small" />}
            sx={theme => ({
              minHeight: 44,
              minWidth: { xs: 78, sm: 118 },
              px: { xs: 1.5, sm: 2 },
              color: 'text.primary',
              bgcolor: theme.surfaces.surfaceContainerLow,
              borderColor: theme.surfaces.outlineVariant,
              fontSize: '0.875rem',
              '&:hover': {
                bgcolor: theme.surfaces.surfaceContainerHigh,
                borderColor: theme.surfaces.outline,
              },
              '& .MuiButton-startIcon': { mr: 0.75, color: 'primary.main' },
              '& .MuiButton-endIcon': { ml: 0.25 },
            })}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{currentLang.label}</Box>
            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>{currentLang.short}</Box>
          </Button>

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                elevation: 3,
                sx: theme => ({
                  mt: 1,
                  minWidth: 152,
                  borderRadius: '18px',
                  bgcolor: theme.surfaces.surfaceContainerLow,
                  border: '1px solid',
                  borderColor: theme.surfaces.outlineVariant,
                  p: 0.5,
                }),
              },
            }}
          >
            {LANGUAGE_OPTIONS.map(option => {
              const selected = option.code === language;
              return (
                <MenuItem
                  key={option.code}
                  selected={selected}
                  onClick={() => handleSelectLanguage(option.code)}
                  sx={{ borderRadius: '12px', py: 1 }}
                >
                  <ListItemIcon sx={{ minWidth: 32, color: selected ? 'primary.main' : 'transparent' }}>
                    <CheckIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={option.label} slotProps={{ primary: { fontWeight: selected ? 600 : 400 } }} />
                </MenuItem>
              );
            })}
          </Menu>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
