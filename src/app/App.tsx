import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  Fab,
  Paper,
  Skeleton,
  ThemeProvider,
  Tooltip,
  Typography,
  useScrollTrigger,
  Zoom,
} from '@mui/material';
import { type Appearance, isAppearance, recipeTheme, THEME_COLORS } from './theme';
import { Header } from './Header';
import { useRoute, restoreList, routeHref } from './navigation';
import { isLanguage, messages } from '../shared/i18n';
import { useStoredState } from '../shared/storage';
import { locale, translateRecipe } from '../domain/recipes';
import { useCatalog } from '../features/recipes/useCatalog';
import { RecipeList } from '../features/recipes/RecipeList';
import type { Language } from '../domain/schema';
import { BookIcon, TopIcon } from '../shared/icons';

const RecipeDetail = lazy(() => import('../features/recipes/RecipeDetail'));

function ScrollTopFab({ label }: { label: string }) {
  const visible = useScrollTrigger({ disableHysteresis: true, threshold: 420 });
  return (
    <Zoom in={visible}>
      <Box
        className="no-print"
        sx={{
          position: 'fixed',
          bottom: { xs: 20, sm: 28 },
          right: { xs: 16, sm: 28 },
          zIndex: 1100,
        }}
      >
        <Tooltip title={label}>
          <Fab
            size="medium"
            color="primary"
            aria-label={label}
            onClick={() => window.scrollTo({
              top: 0,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })}
          >
            <TopIcon />
          </Fab>
        </Tooltip>
      </Box>
    </Zoom>
  );
}

function LoadingSkeleton({ label }: { label: string }) {
  return (
    <Box role="status" aria-label={label} sx={{ py: { xs: 3, sm: 5 } }}>
      <Skeleton variant="rounded" height={124} sx={{ borderRadius: '28px', mb: 3 }} />
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        {[88, 76, 72, 76].map((width, index) => (
          <Skeleton key={index} variant="rounded" width={width} height={40} sx={{ borderRadius: '12px' }} />
        ))}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 2.5,
        }}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} variant="rounded" height={210} sx={{ borderRadius: '24px' }} />
        ))}
      </Box>
    </Box>
  );
}

export default function App() {
  const [language, setLanguage] = useStoredState<Language>('recipe.language', 'cn', isLanguage);
  const [appearance, setAppearance] = useStoredState<Appearance>(
    'recipe.theme',
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
    isAppearance,
  );
  const theme = useMemo(() => recipeTheme(appearance), [appearance]);
  const text = messages[language];
  const route = useRoute();
  const { state, retry } = useCatalog();
  const recipes = useMemo(
    () => (state.status === 'ready' ? state.catalog.recipes.map(source => translateRecipe(source, state.catalog.ingredients, language)) : []),
    [state, language],
  );
  const selected = route.recipeId ? recipes.find(recipe => recipe.id === route.recipeId) : undefined;
  const previousId = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale(language);
    document.documentElement.dataset.theme = appearance;
    document.documentElement.style.colorScheme = appearance;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[appearance]);
    document.title = selected ? `${selected.title} · ${text.app}` : `${text.app} · Cooking Recipe`;
  }, [language, appearance, selected, text.app]);

  useEffect(() => {
    if (state.status !== 'ready') return;
    if (route.recipeId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (previousId.current) {
      restoreList();
    }
    previousId.current = route.recipeId;
  }, [route.recipeId, state.status]);

  const loading = <LoadingSkeleton label={text.loading} />;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
        <Box
          component="a"
          className="skip-link"
          href="#main"
          onClick={event => {
            event.preventDefault();
            document.getElementById('main')?.focus();
          }}
        >
          {text.skip}
        </Box>
        <Header
          language={language}
          onLanguage={setLanguage}
          appearance={appearance}
          onToggle={() => setAppearance(value => (value === 'light' ? 'dark' : 'light'))}
          text={text}
        />
        <Container
          component="main"
          id="main"
          tabIndex={-1}
          maxWidth="lg"
          sx={{ flex: 1, outline: 'none', pb: { xs: 6, sm: 8 } }}
        >
          {state.status === 'loading' && loading}
          {state.status === 'error' && (
            <Alert
              severity="error"
              sx={{ my: 5, borderRadius: '20px', alignItems: 'center' }}
              action={<Button variant="outlined" color="inherit" size="small" onClick={retry}>{text.retry}</Button>}
            >
              <Typography fontWeight={600}>{text.error}</Typography>
              <Typography variant="body2">{text.errorHint}</Typography>
            </Alert>
          )}
          {state.status === 'ready' && (
            route.recipeId ? (
              selected ? (
                <Suspense fallback={loading}>
                  <RecipeDetail key={selected.id} recipe={selected} filters={route.filters} language={language} text={text} />
                </Suspense>
              ) : (
                <Paper
                  elevation={0}
                  sx={currentTheme => ({
                    my: { xs: 4, sm: 7 },
                    py: { xs: 6, sm: 8 },
                    px: 3,
                    textAlign: 'center',
                    borderRadius: '28px',
                    bgcolor: currentTheme.surfaces.surfaceContainerLow,
                    border: '1px solid',
                    borderColor: currentTheme.surfaces.outlineVariant,
                  })}
                >
                  <Box
                    sx={currentTheme => ({
                      width: 64,
                      height: 64,
                      borderRadius: '20px',
                      bgcolor: currentTheme.surfaces.primaryContainer,
                      color: currentTheme.surfaces.onPrimaryContainer,
                      display: 'grid',
                      placeItems: 'center',
                      mx: 'auto',
                      mb: 2.5,
                    })}
                  >
                    <BookIcon fontSize="large" />
                  </Box>
                  <Typography variant="h2" component="h1">{text.notFound}</Typography>
                  <Typography color="text.secondary" sx={{ my: 2, maxWidth: 420, mx: 'auto' }}>{text.notFoundHint}</Typography>
                  <Button component="a" href={routeHref(null, route.filters)} variant="contained" sx={{ mt: 1 }}>
                    {text.back}
                  </Button>
                </Paper>
              )
            ) : (
              <RecipeList catalog={state.catalog} recipes={recipes} filters={route.filters} language={language} text={text} />
            )
          )}
        </Container>
        <Box
          component="footer"
          className="app-footer"
          sx={currentTheme => ({
            borderTop: '1px solid',
            borderColor: currentTheme.surfaces.outlineVariant,
            py: 3,
            mt: 'auto',
          })}
        >
          <Container
            maxWidth="lg"
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              pr: { xs: 8, sm: 10 },
            }}
          >
            <Typography variant="caption" color="text.secondary">{text.footerNote}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.08em' }}>COOKING RECIPE</Typography>
          </Container>
        </Box>
        <ScrollTopFab label={text.backToTop} />
      </Box>
    </ThemeProvider>
  );
}
