import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  LinearProgress,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { type Filters, type Recipe, locale } from '../../domain/recipes';
import type { Language } from '../../domain/schema';
import type { Messages } from '../../shared/i18n';
import {
  BackIcon,
  BakeryIcon,
  CakeIcon,
  CheckCircleIcon,
  CheckIcon,
  ChecklistIcon,
  DishIcon,
  NotesIcon,
  PrintIcon,
  ResetIcon,
  ShareIcon,
  StepsIcon,
  VideoIcon,
} from '../../shared/icons';
import { useStoredState } from '../../shared/storage';
import { routeHref } from '../../app/navigation';
import { DifficultyMeter } from './DifficultyMeter';

interface Props {
  recipe: Recipe;
  filters: Filters;
  language: Language;
  text: Messages;
}

type MobileSection = 'all' | 'ingredients' | 'steps' | 'notes';

const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

export default function RecipeDetail({ recipe, filters, language, text }: Props) {
  useEffect(() => {
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [recipe.id]);

  // RecipeDetail is keyed by recipe ID. Step text is part of the key so edited steps do not remain checked.
  const [checked, setChecked] = useStoredState<string[]>(`recipe.progress.${recipe.id}`, [], isStringArray);
  const [mobileSection, setMobileSection] = useState<MobileSection>('all');
  const [copied, setCopied] = useState(false);

  const ingredientIds = useMemo(() => recipe.ingredients.map(entry => `ingredient:${entry.id}`), [recipe.ingredients]);
  const stepIds = useMemo(() => recipe.steps.map((step, index) => `step:${recipe.language}:${index}:${step}`), [recipe.steps, recipe.language]);

  const prepared = ingredientIds.filter(id => checked.includes(id)).length;
  const completed = stepIds.filter(id => checked.includes(id)).length;
  const ingredientPercent = recipe.ingredients.length ? Math.round((prepared / recipe.ingredients.length) * 100) : 0;
  const stepPercent = recipe.steps.length ? Math.round((completed / recipe.steps.length) * 100) : 0;
  const allDone = completed === recipe.steps.length && recipe.steps.length > 0;
  const nextStepIndex = stepIds.findIndex(id => !checked.includes(id));

  const primaryTag = recipe.tags[0];

  function toggle(id: string) {
    setChecked(previous => (previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]));
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Clipboard API may be unavailable in insecure contexts.
    }
  }

  function renderTagIcon(tag: Recipe['tags'][number]) {
    if (tag === 'bakery') return <BakeryIcon sx={{ fontSize: 15 }} />;
    if (tag === 'dessert') return <CakeIcon sx={{ fontSize: 15 }} />;
    return <DishIcon sx={{ fontSize: 15 }} />;
  }

  const showIngredients = mobileSection === 'all' || mobileSection === 'ingredients';
  const showSteps = mobileSection === 'all' || mobileSection === 'steps';
  const showNotes = mobileSection === 'all' || mobileSection === 'notes';

  return (
    <Box sx={{ py: { xs: 2, sm: 3.5 } }}>
      <Box
        className="no-print"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1,
          mb: 2.5,
          flexWrap: 'wrap',
        }}
      >
        <Button
          component="a"
          href={routeHref(null, filters)}
          variant="text"
          startIcon={<BackIcon />}
          sx={{ px: 1.5, color: 'text.primary' }}
        >
          {text.back}
        </Button>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={text.share}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => { void handleCopyLink(); }}
              startIcon={<ShareIcon fontSize="small" />}
              aria-label={text.share}
              sx={{ minHeight: 40, px: { xs: 1.5, sm: 2 } }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{text.share}</Box>
            </Button>
          </Tooltip>
          <Tooltip title={text.print}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => window.print()}
              startIcon={<PrintIcon fontSize="small" />}
              aria-label={text.print}
              sx={{ minHeight: 40, px: { xs: 1.5, sm: 2 } }}
            >
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{text.print}</Box>
            </Button>
          </Tooltip>
        </Box>
      </Box>

      {recipe.language !== language && (
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: '18px' }}>
          {text.fallback}
        </Alert>
      )}

      <Paper
        component="header"
        elevation={0}
        sx={theme => {
          const tagVisual = theme.tagVisuals[primaryTag];
          return {
            p: { xs: 2.5, sm: 3.5, md: 4 },
            mb: { xs: 2.5, md: 3.5 },
            borderRadius: { xs: '24px', sm: '32px' },
            bgcolor: theme.surfaces.surfaceContainerLow,
            border: '1px solid',
            borderColor: theme.surfaces.outlineVariant,
            backgroundImage: theme.palette.mode === 'dark'
              ? `radial-gradient(circle at 95% 15%, ${alpha(tagVisual.container, 0.7)} 0%, transparent 52%)`
              : `radial-gradient(circle at 95% 15%, ${alpha(tagVisual.container, 0.85)} 0%, transparent 52%)`,
          };
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {recipe.tags.map(tag => (
            <Box
              key={tag}
              sx={theme => {
                const visual = theme.tagVisuals[tag];
                return {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.4,
                  py: 0.55,
                  borderRadius: 100,
                  bgcolor: visual.container,
                  color: visual.onContainer,
                  border: '1px solid',
                  borderColor: visual.border,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                };
              }}
            >
              {renderTagIcon(tag)}
              <span>{text[tag]}</span>
            </Box>
          ))}
          <DifficultyMeter value={recipe.difficulty} label={text.difficulty} />
        </Box>

        <Typography
          id="page-title"
          tabIndex={-1}
          component="h1"
          variant="h1"
          lang={locale(recipe.language)}
          sx={{
            fontSize: { xs: '1.85rem', sm: '2.4rem', md: '2.75rem' },
            maxWidth: 880,
            overflowWrap: 'anywhere',
            outline: 'none !important',
            mb: 2,
          }}
        >
          {recipe.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
            <Box
              sx={theme => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.65,
                borderRadius: '12px',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: theme.surfaces.outlineVariant,
              })}
            >
              <ChecklistIcon sx={{ fontSize: 17, color: 'primary.main' }} />
              <Typography variant="body2" fontWeight={600}>
                {recipe.ingredients.length} {text.ingredients}
              </Typography>
            </Box>
            <Box
              sx={theme => ({
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.65,
                borderRadius: '12px',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: theme.surfaces.outlineVariant,
              })}
            >
              <StepsIcon sx={{ fontSize: 17, color: 'primary.main' }} />
              <Typography variant="body2" fontWeight={600}>
                {recipe.steps.length} {text.steps}
              </Typography>
            </Box>
          </Box>

          {recipe.videoLink && (
            <Button
              className="no-print"
              component="a"
              href={recipe.videoLink}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<VideoIcon />}
              variant="contained"
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              {text.video}
            </Button>
          )}
        </Box>
      </Paper>

      <Paper
        className="no-print"
        component="nav"
        aria-label={text.ready}
        elevation={0}
        sx={theme => ({
          display: { xs: 'block', md: 'none' },
          position: 'sticky',
          top: { xs: 68, sm: 76 },
          zIndex: 100,
          mb: 2.5,
          borderRadius: '18px',
          bgcolor: alpha(theme.surfaces.surfaceContainer, 0.94),
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid',
          borderColor: theme.surfaces.outlineVariant,
          overflow: 'hidden',
        })}
      >
        <Tabs
          value={mobileSection}
          onChange={(_event, value: MobileSection) => setMobileSection(value)}
          variant="scrollable"
          scrollButtons={false}
          sx={{
            minHeight: 48,
            '& .MuiTab-root': {
              minWidth: 'auto',
              px: { xs: 1.75, sm: 2.25 },
              fontSize: { xs: '0.84rem', sm: '0.9rem' },
            },
          }}
        >
          <Tab value="all" label={text.overview} />
          <Tab value="ingredients" label={`${text.ingredients} (${prepared}/${recipe.ingredients.length})`} />
          <Tab value="steps" label={`${text.steps} (${completed}/${recipe.steps.length})`} />
          {recipe.notes.length > 0 && <Tab value="notes" label={text.notes} />}
        </Tabs>
      </Paper>

      <Box
        className="recipe-layout"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '356px minmax(0, 1fr)' },
          gap: { xs: 2.5, md: 3.5 },
          alignItems: 'start',
        }}
      >
        <Paper
          component="section"
          className="print-show"
          id="ingredients"
          elevation={0}
          sx={theme => ({
            display: { xs: showIngredients ? 'block' : 'none', md: 'block' },
            position: { md: 'sticky' },
            top: { md: 92 },
            maxHeight: { md: 'calc(100dvh - 116px)' },
            overflowY: { md: 'auto' },
            p: { xs: 2.25, sm: 3 },
            borderRadius: '26px',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: theme.surfaces.outlineVariant,
            scrollMarginTop: 120,
          })}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.25 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChecklistIcon color="primary" fontSize="small" />
              <Typography component="h2" variant="h2" sx={{ fontSize: '1.3rem' }}>
                {text.ingredients}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              className="no-print"
              role="status"
              sx={theme => ({
                px: 1.15,
                py: 0.4,
                borderRadius: 100,
                bgcolor: prepared === recipe.ingredients.length
                  ? theme.surfaces.secondaryContainer
                  : theme.surfaces.surfaceContainer,
                color: prepared === recipe.ingredients.length
                  ? theme.surfaces.onSecondaryContainer
                  : 'text.secondary',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
              })}
            >
              {prepared}/{recipe.ingredients.length} {text.prepared}
            </Typography>
          </Box>

          <LinearProgress
            className="no-print"
            variant="determinate"
            value={ingredientPercent}
            aria-label={text.prepared}
            sx={theme => ({
              height: 5,
              borderRadius: 100,
              mb: 2,
              bgcolor: theme.surfaces.surfaceContainerHigh,
            })}
          />

          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {recipe.ingredients.map((ingredient, index) => {
              const isChecked = checked.includes(ingredientIds[index]);
              return (
                <Box
                  component="li"
                  key={ingredient.id}
                  sx={theme => ({
                    borderBottom: index < recipe.ingredients.length - 1 ? '1px solid' : 'none',
                    borderColor: alpha(theme.surfaces.outlineVariant, 0.75),
                    py: 0.35,
                  })}
                >
                  <FormControlLabel
                    sx={theme => ({
                      m: 0,
                      width: '100%',
                      alignItems: 'center',
                      borderRadius: '14px',
                      px: 0.75,
                      transition: 'background-color 150ms ease',
                      '&:hover': { bgcolor: theme.surfaces.surfaceContainerLow },
                      '.MuiFormControlLabel-label': { flex: 1, minWidth: 0, py: 1 },
                    })}
                    control={
                      <Checkbox
                        checked={isChecked}
                        onChange={() => toggle(ingredientIds[index])}
                        size="small"
                        sx={{ ml: -0.75, mr: 0.5 }}
                      />
                    }
                    label={
                      <Box
                        lang={locale(recipe.language)}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          gap: 1.25,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            textDecoration: isChecked ? 'line-through' : 'none',
                            color: isChecked ? 'text.secondary' : 'text.primary',
                            opacity: isChecked ? 0.65 : 1,
                          }}
                        >
                          {ingredient.name}
                        </Typography>
                        {ingredient.amount && (
                          <Typography
                            variant="caption"
                            sx={theme => ({
                              px: 1,
                              py: 0.25,
                              borderRadius: '8px',
                              bgcolor: isChecked ? 'transparent' : theme.surfaces.surfaceContainer,
                              color: isChecked ? 'text.secondary' : 'primary.main',
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                              opacity: isChecked ? 0.65 : 1,
                            })}
                          >
                            {ingredient.amount}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </Box>
              );
            })}
          </Box>
        </Paper>

        <Box>
          <Paper
            elevation={0}
            className="no-print"
            sx={theme => ({
              display: { xs: showSteps ? 'block' : 'none', md: 'block' },
              p: { xs: 2.25, sm: 2.75 },
              mb: 2.5,
              borderRadius: '24px',
              bgcolor: allDone ? theme.surfaces.secondaryContainer : theme.surfaces.primaryContainer,
              color: allDone ? theme.surfaces.onSecondaryContainer : theme.surfaces.onPrimaryContainer,
              transition: 'background-color 240ms ease, color 240ms ease',
            })}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {allDone && <CheckCircleIcon fontSize="small" />}
                <Typography fontWeight={700} variant="subtitle1">
                  {allDone ? text.finished : text.progress}
                </Typography>
              </Box>
              <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {completed}/{recipe.steps.length} · {stepPercent}%
              </Typography>
            </Box>

            <LinearProgress
              variant="determinate"
              value={stepPercent}
              color={allDone ? 'secondary' : 'primary'}
              aria-label={text.progress}
              sx={theme => ({
                height: 8,
                borderRadius: 100,
                mb: 1.5,
                bgcolor: alpha(
                  allDone ? theme.surfaces.onSecondaryContainer : theme.surfaces.onPrimaryContainer,
                  0.14,
                ),
              })}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                color="inherit"
                startIcon={<ResetIcon fontSize="small" />}
                onClick={() => setChecked([])}
                disabled={!checked.length}
                sx={{ minHeight: 34, px: 1.5 }}
              >
                {text.reset}
              </Button>
            </Box>
          </Paper>

          <Box
            component="section"
            className="print-show"
            id="steps"
            sx={{
              display: { xs: showSteps ? 'block' : 'none', md: 'block' },
              scrollMarginTop: 120,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <StepsIcon color="primary" fontSize="small" />
              <Typography component="h2" variant="h2" sx={{ fontSize: '1.35rem' }}>
                {text.steps}
              </Typography>
            </Box>

            <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {recipe.steps.map((step, index) => {
                const done = checked.includes(stepIds[index]);
                const isNext = index === nextStepIndex;
                return (
                  <Paper
                    component="li"
                    elevation={0}
                    key={stepIds[index]}
                    sx={theme => ({
                      mb: 1.75,
                      borderRadius: '22px',
                      bgcolor: done ? theme.surfaces.surfaceContainerLow : 'background.paper',
                      border: '1.5px solid',
                      borderColor: isNext
                        ? 'primary.main'
                        : done
                          ? alpha(theme.palette.secondary.main, 0.45)
                          : theme.surfaces.outlineVariant,
                      boxShadow: isNext
                        ? theme.palette.mode === 'dark'
                          ? '0 4px 18px rgba(0, 0, 0, 0.35)'
                          : '0 4px 18px rgba(26, 95, 168, 0.1)'
                        : 'none',
                      transition: 'border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease',
                    })}
                  >
                    <FormControlLabel
                      sx={{
                        width: '100%',
                        m: 0,
                        p: { xs: 2, sm: 2.5 },
                        gap: { xs: 1.5, sm: 2 },
                        alignItems: 'flex-start',
                        '.MuiFormControlLabel-label': { flex: 1, minWidth: 0 },
                      }}
                      control={
                        <Checkbox
                          checked={done}
                          onChange={() => toggle(stepIds[index])}
                          aria-label={`${text.steps} ${index + 1}`}
                          data-step={index + 1}
                          icon={
                            <Box
                              className="step-number"
                              sx={theme => ({
                                width: 38,
                                height: 38,
                                borderRadius: '13px',
                                bgcolor: isNext ? 'primary.main' : theme.surfaces.surfaceContainer,
                                color: isNext ? 'primary.contrastText' : 'text.primary',
                                display: 'grid',
                                placeItems: 'center',
                                fontSize: '0.95rem',
                                fontWeight: 700,
                                fontVariantNumeric: 'tabular-nums',
                              })}
                            >
                              {index + 1}
                            </Box>
                          }
                          checkedIcon={
                            <Box
                              className="step-number"
                              sx={theme => ({
                                width: 38,
                                height: 38,
                                borderRadius: '13px',
                                bgcolor: theme.surfaces.secondaryContainer,
                                color: theme.surfaces.onSecondaryContainer,
                                display: 'grid',
                                placeItems: 'center',
                              })}
                            >
                              <CheckIcon fontSize="small" />
                            </Box>
                          }
                          sx={{ p: 0.25 }}
                        />
                      }
                      label={
                        <Box sx={{ pt: 0.35 }}>
                          {isNext && (
                            <Typography
                              variant="caption"
                              className="no-print"
                              sx={theme => ({
                                display: 'inline-block',
                                mb: 0.75,
                                px: 1,
                                py: 0.2,
                                borderRadius: 100,
                                bgcolor: theme.surfaces.primaryContainer,
                                color: theme.surfaces.onPrimaryContainer,
                                fontWeight: 700,
                              })}
                            >
                              {text.nextStep}
                            </Typography>
                          )}
                          <Typography
                            lang={locale(recipe.language)}
                            sx={{
                              fontSize: { xs: '0.975rem', sm: '1.025rem' },
                              lineHeight: 1.8,
                              color: done ? 'text.secondary' : 'text.primary',
                              opacity: done ? 0.72 : 1,
                            }}
                          >
                            {step}
                          </Typography>
                        </Box>
                      }
                    />
                  </Paper>
                );
              })}
            </Box>
          </Box>

          {recipe.notes.length > 0 && (
            <Paper
              component="section"
              className="print-show"
              id="notes"
              elevation={0}
              sx={theme => ({
                display: { xs: showNotes ? 'block' : 'none', md: 'block' },
                p: { xs: 2.5, sm: 3 },
                mt: 3,
                bgcolor: theme.surfaces.tertiaryContainer,
                color: theme.surfaces.onTertiaryContainer,
                borderRadius: '26px',
                scrollMarginTop: 120,
              })}
            >
              <Typography variant="h3" component="h2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, fontWeight: 700 }}>
                <NotesIcon />
                {text.notes}
              </Typography>
              {recipe.notes.map((note, index) => (
                <Typography
                  key={index}
                  lang={locale(recipe.language)}
                  variant="body2"
                  sx={{
                    fontSize: '0.95rem',
                    lineHeight: 1.75,
                    mb: index < recipe.notes.length - 1 ? 1.25 : 0,
                  }}
                >
                  {note}
                </Typography>
              ))}
            </Paper>
          )}
        </Box>
      </Box>

      <Snackbar
        open={copied}
        autoHideDuration={2400}
        onClose={() => setCopied(false)}
        message={text.copied}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
