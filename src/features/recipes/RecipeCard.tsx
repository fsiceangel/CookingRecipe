import { memo, useMemo } from 'react';
import { Box, Card, CardActionArea, LinearProgress, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { locale, type Filters, type Recipe } from '../../domain/recipes';
import type { Messages } from '../../shared/i18n';
import { ArrowIcon, BakeryIcon, CakeIcon, DishIcon, VideoIcon } from '../../shared/icons';
import { rememberList, routeHref } from '../../app/navigation';
import { readStored } from '../../shared/storage';
import { DifficultyMeter } from './DifficultyMeter';

interface Props {
  recipe: Recipe;
  filters: Filters;
  text: Messages;
}

const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');

export const RecipeCard = memo(function RecipeCard({ recipe, filters, text }: Props) {
  const primaryTag = recipe.tags[0];
  const Icon = recipe.tags.includes('bakery') ? BakeryIcon : recipe.tags.includes('dessert') ? CakeIcon : DishIcon;
  const mainIngredients = recipe.ingredients.filter(ingredient => ingredient.category !== 'seasoning');
  const sourceList = mainIngredients.length ? mainIngredients : recipe.ingredients;
  const preview = sourceList.slice(0, 3);
  const extraCount = Math.max(0, recipe.ingredients.length - preview.length);

  const progress = useMemo(() => {
    const saved = readStored<string[]>(`recipe.progress.${recipe.id}`, [], isStringArray);
    if (!saved.length) return 0;
    const stepPrefix = `step:${recipe.language}:`;
    const completedSteps = saved.filter(item => item.startsWith(stepPrefix)).length;
    if (!completedSteps) return 0;
    return Math.min(100, Math.round((completedSteps / recipe.steps.length) * 100));
  }, [recipe.id, recipe.language, recipe.steps.length]);

  return (
    <Card
      component="article"
      className="recipe-card-item"
      sx={theme => {
        const tagVisual = theme.tagVisuals[primaryTag];
        return {
          height: '100%',
          position: 'relative',
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: theme.surfaces.outlineVariant,
          transition: 'transform 200ms cubic-bezier(0.2, 0, 0, 1), border-color 200ms ease, box-shadow 200ms ease',
          '&:hover': {
            transform: 'translateY(-3px)',
            borderColor: tagVisual.accent,
            boxShadow: theme.palette.mode === 'dark'
              ? '0 10px 28px rgba(0, 0, 0, 0.45)'
              : '0 10px 26px rgba(15, 58, 110, 0.1)',
            '& .recipe-card-arrow': {
              transform: 'translateX(3px)',
            },
          },
        };
      }}
    >
      <CardActionArea
        component="a"
        id={`recipe-${recipe.id}`}
        href={routeHref(recipe.id, filters)}
        onClick={() => rememberList(recipe.id)}
        sx={{
          p: { xs: 2.25, sm: 2.75 },
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
          <Box
            sx={theme => {
              const tagVisual = theme.tagVisuals[primaryTag];
              return {
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                pl: 0.75,
                pr: 1.4,
                py: 0.5,
                borderRadius: 100,
                bgcolor: tagVisual.container,
                color: tagVisual.onContainer,
                border: '1px solid',
                borderColor: tagVisual.border,
              };
            }}
          >
            <Box
              sx={theme => ({
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: alpha(theme.tagVisuals[primaryTag].onContainer, 0.1),
                display: 'grid',
                placeItems: 'center',
              })}
            >
              <Icon sx={{ fontSize: 15 }} />
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.75rem', lineHeight: 1 }}>
              {recipe.tags.map(tag => text[tag]).join(' · ')}
            </Typography>
          </Box>

          <DifficultyMeter value={recipe.difficulty} label={text.difficulty} compact />
        </Box>

        <Typography
          variant="h3"
          component="h2"
          lang={locale(recipe.language)}
          sx={{
            mb: 1.5,
            overflowWrap: 'anywhere',
            fontWeight: 700,
            color: 'text.primary',
          }}
        >
          {recipe.title}
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5, flexGrow: 1, alignContent: 'flex-start' }}>
          {preview.map(ingredient => (
            <Box
              key={ingredient.id}
              lang={locale(recipe.language)}
              sx={theme => ({
                px: 1.15,
                py: 0.35,
                borderRadius: '10px',
                bgcolor: theme.surfaces.surfaceContainerLow,
                color: 'text.secondary',
                fontSize: '0.78rem',
                lineHeight: 1.4,
                border: '1px solid',
                borderColor: alpha(theme.surfaces.outlineVariant, 0.75),
              })}
            >
              {ingredient.name}
            </Box>
          ))}
          {extraCount > 0 && (
            <Box
              sx={theme => ({
                px: 1,
                py: 0.35,
                borderRadius: '10px',
                bgcolor: 'transparent',
                color: 'text.secondary',
                fontSize: '0.76rem',
                lineHeight: 1.4,
                border: '1px dashed',
                borderColor: theme.surfaces.outlineVariant,
              })}
            >
              +{extraCount}
            </Box>
          )}
        </Box>

        {progress > 0 && (
          <Box sx={{ mb: 1.75 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
              <Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>
                {progress === 100 ? text.completed : text.inProgress}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {progress}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={theme => ({
                height: 5,
                borderRadius: 100,
                bgcolor: theme.surfaces.surfaceContainerHigh,
              })}
            />
          </Box>
        )}

        <Box
          sx={theme => ({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            borderTop: '1px solid',
            borderColor: theme.surfaces.outlineVariant,
            pt: 1.5,
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
              {recipe.ingredients.length} {text.ingredients}
              <Box component="span" sx={{ mx: 0.6, opacity: 0.6 }}>·</Box>
              {recipe.steps.length} {text.steps}
            </Typography>
            {recipe.videoLink && (
              <Box
                sx={theme => ({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.35,
                  px: 0.85,
                  py: 0.2,
                  borderRadius: 100,
                  bgcolor: theme.surfaces.secondaryContainer,
                  color: theme.surfaces.onSecondaryContainer,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                })}
              >
                <VideoIcon sx={{ fontSize: 13 }} />
                <span>{text.videoBadge}</span>
              </Box>
            )}
          </Box>

          <Box
            className="recipe-card-arrow"
            sx={theme => ({
              width: 30,
              height: 30,
              borderRadius: '50%',
              bgcolor: theme.surfaces.surfaceContainer,
              color: 'primary.main',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              transition: 'transform 180ms cubic-bezier(0.2, 0, 0, 1)',
            })}
          >
            <ArrowIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>
      </CardActionArea>
    </Card>
  );
});
