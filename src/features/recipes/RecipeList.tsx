import { useMemo, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Catalog, Language, Tag } from '../../domain/schema';
import { tags } from '../../domain/constants';
import { emptyFilters, filterRecipes, localized, type Filters, type Recipe } from '../../domain/recipes';
import { changeFilters } from '../../app/navigation';
import { recipeCount, type Messages } from '../../shared/i18n';
import {
  BakeryIcon,
  CakeIcon,
  CheckIcon,
  CloseIcon,
  DishIcon,
  FilterIcon,
  MenuIcon,
  SearchIcon,
  SortIcon,
} from '../../shared/icons';
import { FilterDrawer } from './FilterDrawer';
import { RecipeCard } from './RecipeCard';

interface Props {
  catalog: Catalog;
  recipes: Recipe[];
  filters: Filters;
  language: Language;
  text: Messages;
}

function tagIcon(tag: Tag | 'all', selected: boolean) {
  if (selected) return <CheckIcon fontSize="small" />;
  if (tag === 'dish') return <DishIcon fontSize="small" />;
  if (tag === 'bakery') return <BakeryIcon fontSize="small" />;
  if (tag === 'dessert') return <CakeIcon fontSize="small" />;
  return <MenuIcon fontSize="small" />;
}

export function RecipeList({ catalog, recipes, filters, language, text }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const filtered = useMemo(() => filterRecipes(recipes, filters, language), [recipes, filters, language]);
  const hasFilters = Boolean(filters.query || filters.tag !== 'all' || filters.ingredients.length);

  const tagCounts = useMemo(() => {
    const counts: Record<Tag | 'all', number> = { all: recipes.length, dish: 0, bakery: 0, dessert: 0 };
    for (const recipe of recipes) {
      for (const tag of recipe.tags) counts[tag] += 1;
    }
    return counts;
  }, [recipes]);

  return (
    <Box sx={{ pt: { xs: 2, sm: 3.5 } }}>
      <Paper
        elevation={0}
        sx={theme => ({
          p: { xs: 2.25, sm: 3.5, md: 4 },
          mb: { xs: 2.5, sm: 3 },
          borderRadius: { xs: '24px', sm: '32px' },
          position: 'relative',
          overflow: 'hidden',
          bgcolor: theme.surfaces.surfaceContainerLow,
          border: '1px solid',
          borderColor: theme.surfaces.outlineVariant,
          backgroundImage: theme.palette.mode === 'dark'
            ? `radial-gradient(circle at 92% 12%, ${alpha(theme.surfaces.primaryContainer, 0.72)} 0%, transparent 50%), radial-gradient(circle at 8% 95%, ${alpha(theme.surfaces.secondaryContainer, 0.42)} 0%, transparent 46%)`
            : `radial-gradient(circle at 92% 12%, ${alpha(theme.surfaces.primaryContainer, 0.9)} 0%, transparent 50%), radial-gradient(circle at 8% 95%, ${alpha(theme.surfaces.secondaryContainer, 0.55)} 0%, transparent 46%)`,
        })}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: { xs: 2, sm: 2.5 } }}>
            <Box>
              <Typography
                component="h1"
                id="page-title"
                variant="h1"
                sx={{
                  fontSize: { xs: '1.65rem', sm: '2.15rem', md: '2.45rem' },
                  color: 'text.primary',
                  mb: 0.75,
                }}
              >
                {text.app}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  maxWidth: 560,
                  fontSize: { xs: '0.875rem', sm: '0.975rem' },
                }}
              >
                {text.subtitle}
              </Typography>
            </Box>
            <Box
              sx={theme => ({
                display: { xs: 'none', sm: 'inline-flex' },
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1,
                borderRadius: 100,
                bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.7 : 0.9),
                border: '1px solid',
                borderColor: theme.surfaces.outlineVariant,
                flexShrink: 0,
              })}
            >
              <MenuIcon fontSize="small" color="primary" />
              <Typography variant="body2" fontWeight={600} color="text.primary">
                {recipeCount(recipes.length, language)}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: { xs: 1, sm: 1.5 }, alignItems: 'stretch' }}>
            <TextField
              fullWidth
              placeholder={text.searchHint}
              value={filters.query}
              onChange={event => changeFilters({ ...filters, query: event.target.value })}
              sx={theme => ({
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'background.paper',
                  borderRadius: '100px',
                  minHeight: { xs: 48, sm: 54 },
                  pl: 1.75,
                  pr: 1,
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 2px 10px rgba(0, 0, 0, 0.28)'
                    : '0 2px 10px rgba(15, 58, 110, 0.06)',
                },
                '& .MuiOutlinedInput-input': {
                  py: { xs: 1.25, sm: 1.5 },
                },
              })}
              slotProps={{
                htmlInput: { 'aria-label': text.search },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: filters.query ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        aria-label={text.clearSearch}
                        onClick={() => changeFilters({ ...filters, query: '' })}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />

            <Button
              variant={filters.ingredients.length > 0 ? 'contained' : 'outlined'}
              onClick={() => setDrawerOpen(true)}
              aria-label={`${text.filters}${filters.ingredients.length ? ` (${filters.ingredients.length})` : ''}`}
              sx={theme => ({
                borderRadius: '100px',
                flexShrink: 0,
                minHeight: { xs: 48, sm: 54 },
                minWidth: { xs: 54, sm: 148 },
                px: { xs: 1.5, sm: 2.5 },
                gap: 1.1,
                ...(filters.ingredients.length === 0
                  ? {
                      bgcolor: 'background.paper',
                      color: 'text.primary',
                      borderColor: theme.surfaces.outlineVariant,
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 2px 10px rgba(0, 0, 0, 0.28)'
                        : '0 2px 10px rgba(15, 58, 110, 0.06)',
                    }
                  : {}),
              })}
            >
              <Badge
                badgeContent={filters.ingredients.length}
                color={filters.ingredients.length > 0 ? 'secondary' : 'primary'}
              >
                <FilterIcon fontSize="small" />
              </Badge>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{text.filters}</Box>
            </Button>
          </Box>
        </Box>
      </Paper>

      <Box
        role="group"
        aria-label={text.all}
        className="hide-scrollbar"
        sx={{
          display: 'flex',
          flexWrap: { xs: 'nowrap', sm: 'wrap' },
          overflowX: { xs: 'auto', sm: 'visible' },
          gap: 1,
          mb: 2,
          pb: { xs: 0.5, sm: 0 },
          mx: { xs: -2, sm: 0 },
          px: { xs: 2, sm: 0 },
        }}
      >
        {(['all', ...tags] as const).map(tag => {
          const selected = filters.tag === tag;
          return (
            <Chip
              key={tag}
              label={`${text[tag]} (${tagCounts[tag]})`}
              icon={tagIcon(tag, selected)}
              aria-pressed={selected}
              onClick={() => changeFilters({ ...filters, tag })}
              color={selected ? 'primary' : 'default'}
              variant={selected ? 'filled' : 'outlined'}
              sx={theme => ({
                height: 42,
                flexShrink: 0,
                px: 0.5,
                bgcolor: selected ? undefined : 'background.paper',
                borderColor: selected ? 'transparent' : theme.surfaces.outlineVariant,
              })}
            />
          );
        })}
      </Box>

      {filters.ingredients.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2 }}>
          {filters.ingredients.map(key => (
            <Chip
              key={key}
              label={localized(catalog.ingredients[key]?.names, language) || key}
              color="primary"
              onDelete={() => changeFilters({ ...filters, ingredients: filters.ingredients.filter(item => item !== key) })}
              sx={{ height: 36 }}
            />
          ))}
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
          mt: 2.5,
          mb: 2.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
          <Typography color="text.secondary" variant="body2" fontWeight={600} role="status">
            {recipeCount(filtered.length, language)}
          </Typography>
          {hasFilters && (
            <Button
              size="small"
              variant="text"
              onClick={() => changeFilters(emptyFilters)}
              startIcon={<CloseIcon sx={{ fontSize: 16 }} />}
              sx={{ minHeight: 34, px: 1.25 }}
            >
              {text.clear}
            </Button>
          )}
        </Box>

        <FormControl size="small" sx={{ minWidth: { xs: 146, sm: 168 } }}>
          <Select
            aria-label={text.sort}
            value={filters.sort}
            onChange={event => changeFilters({ ...filters, sort: event.target.value })}
            startAdornment={
              <InputAdornment position="start" sx={{ ml: 0.5, mr: 0.25, color: 'primary.main' }}>
                <SortIcon fontSize="small" />
              </InputAdornment>
            }
            sx={theme => ({
              fontSize: '0.85rem',
              fontWeight: 500,
              borderRadius: '100px',
              bgcolor: 'background.paper',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.surfaces.outlineVariant },
              '& .MuiSelect-select': { py: 1 },
            })}
          >
            <MenuItem value="default">{text.default}</MenuItem>
            <MenuItem value="difficulty">{text.difficultySort}</MenuItem>
            <MenuItem value="title">{text.titleSort}</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {filtered.length > 0 ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
            gap: { xs: 2, sm: 2.5 },
          }}
        >
          {filtered.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} filters={filters} text={text} />
          ))}
        </Box>
      ) : (
        <Paper
          elevation={0}
          sx={theme => ({
            textAlign: 'center',
            bgcolor: theme.surfaces.surfaceContainerLow,
            border: '1px solid',
            borderColor: theme.surfaces.outlineVariant,
            borderRadius: '28px',
            py: { xs: 6, sm: 8 },
            px: 3,
          })}
        >
          <Box
            sx={theme => ({
              width: 60,
              height: 60,
              borderRadius: '20px',
              bgcolor: theme.surfaces.primaryContainer,
              color: theme.surfaces.onPrimaryContainer,
              display: 'grid',
              placeItems: 'center',
              mx: 'auto',
              mb: 2,
            })}
          >
            <SearchIcon fontSize="large" />
          </Box>
          <Typography variant="h2" sx={{ mb: 1 }}>{text.empty}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 380, mx: 'auto' }}>{text.emptyHint}</Typography>
          <Button variant="contained" onClick={() => changeFilters(emptyFilters)}>{text.clear}</Button>
        </Paper>
      )}

      <FilterDrawer
        open={drawerOpen}
        close={() => setDrawerOpen(false)}
        catalog={catalog}
        filteredRecipes={filtered}
        filters={filters}
        onChange={changeFilters}
        language={language}
        text={text}
      />
    </Box>
  );
}
