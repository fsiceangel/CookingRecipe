import { useMemo, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { Catalog, Language } from '../../domain/schema';
import { categories } from '../../domain/constants';
import { availableIngredients, localized, normalizeSearch, type Filters, type Recipe } from '../../domain/recipes';
import type { Messages } from '../../shared/i18n';
import { CheckIcon, CloseIcon, ExpandIcon, SearchIcon } from '../../shared/icons';

interface Props {
  open: boolean;
  close: () => void;
  catalog: Catalog;
  filteredRecipes: Recipe[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  language: Language;
  text: Messages;
}

export function FilterDrawer({ open, close, catalog, filteredRecipes, filters, onChange, language, text }: Props) {
  const [query, setQuery] = useState('');
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));

  const ingredients = useMemo(() => availableIngredients(catalog, language), [catalog, language]);
  const visible = useMemo(
    () => ingredients.filter(ingredient => normalizeSearch(ingredient.name).includes(normalizeSearch(query))),
    [ingredients, query],
  );

  // Compute matching recipe count per ingredient in a single pass over currently filtered recipes.
  const ingredientCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const recipe of filteredRecipes) {
      const uniqueKeys = new Set(recipe.ingredients.map(entry => entry.key));
      for (const key of uniqueKeys) {
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return counts;
  }, [filteredRecipes]);

  function toggle(key: string) {
    onChange({
      ...filters,
      ingredients: filters.ingredients.includes(key)
        ? filters.ingredients.filter(value => value !== key)
        : [...filters.ingredients, key],
    });
  }

  return (
    <Drawer
      anchor={isPhone ? 'bottom' : 'right'}
      open={open}
      onClose={close}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': 'filter-heading',
          sx: currentTheme => ({
            width: isPhone ? '100%' : { sm: 410, md: 448 },
            maxHeight: isPhone ? '88dvh' : '100dvh',
            borderRadius: isPhone ? '28px 28px 0 0' : '28px 0 0 28px',
            bgcolor: currentTheme.surfaces.surfaceContainerLow,
            display: 'flex',
            flexDirection: 'column',
          }),
        },
      }}
    >
      {isPhone && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.5, pb: 0.5 }}>
          <Box
            aria-hidden="true"
            sx={currentTheme => ({
              width: 36,
              height: 4,
              borderRadius: 100,
              bgcolor: currentTheme.surfaces.outline,
              opacity: 0.45,
            })}
          />
        </Box>
      )}

      <Box sx={{ px: 3, pt: isPhone ? 1.5 : 3, pb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography id="filter-heading" component="h2" variant="h2" sx={{ fontSize: '1.35rem' }}>
            {text.filters}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {text.filterHint}
          </Typography>
        </Box>
        <IconButton aria-label={text.close} onClick={close}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ px: 3, pb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder={text.ingredientSearch}
          value={query}
          onChange={event => setQuery(event.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '100px',
              bgcolor: 'background.paper',
            },
          }}
          slotProps={{
            htmlInput: { 'aria-label': text.ingredientSearch },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="primary" />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton size="small" aria-label={text.clearSearch} onClick={() => setQuery('')}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />

        {filters.ingredients.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
            {filters.ingredients.map(key => (
              <Chip
                key={key}
                size="small"
                color="primary"
                label={localized(catalog.ingredients[key]?.names, language) || key}
                onDelete={() => toggle(key)}
              />
            ))}
          </Box>
        )}
      </Box>

      <Box sx={{ overflowY: 'auto', flex: 1, px: 3, pb: 2 }}>
        {visible.length === 0 && (
          <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
            {text.noIngredients}
          </Typography>
        )}
        {categories.map(category => {
          const group = visible.filter(ingredient => ingredient.category === category);
          if (!group.length) return null;
          const selectedInGroup = group.filter(item => filters.ingredients.includes(item.key)).length;
          return (
            <Accordion
              key={`${category}-${Boolean(query)}`}
              defaultExpanded={category !== 'seasoning' || Boolean(query) || selectedInGroup > 0}
              disableGutters
              elevation={0}
              sx={currentTheme => ({
                bgcolor: 'transparent',
                '&::before': { display: 'none' },
                borderBottom: '1px solid',
                borderColor: currentTheme.surfaces.outlineVariant,
              })}
            >
              <AccordionSummary expandIcon={<ExpandIcon />} sx={{ px: 0, minHeight: 52 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography fontWeight={600} variant="body2">{text[category]}</Typography>
                  {selectedInGroup > 0 && (
                    <Box
                      component="span"
                      sx={currentTheme => ({
                        px: 0.9,
                        py: 0.15,
                        borderRadius: 100,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        bgcolor: currentTheme.surfaces.primaryContainer,
                        color: currentTheme.surfaces.onPrimaryContainer,
                      })}
                    >
                      {selectedInGroup}
                    </Box>
                  )}
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 0, pb: 2, display: 'flex', flexWrap: 'wrap', gap: 0.85 }}>
                {group.map(ingredient => {
                  const selected = filters.ingredients.includes(ingredient.key);
                  const count = ingredientCounts.get(ingredient.key) ?? 0;
                  return (
                    <Chip
                      key={ingredient.key}
                      label={`${ingredient.name} · ${count}`}
                      onClick={() => toggle(ingredient.key)}
                      aria-pressed={selected}
                      icon={selected ? <CheckIcon fontSize="small" /> : undefined}
                      color={selected ? 'primary' : 'default'}
                      variant={selected ? 'filled' : 'outlined'}
                      sx={{
                        height: 38,
                        bgcolor: selected ? undefined : 'background.paper',
                        opacity: !selected && count === 0 ? 0.5 : 1,
                      }}
                    />
                  );
                })}
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Box>

      <Box
        sx={currentTheme => ({
          px: 3,
          py: 2,
          pb: isPhone ? 'max(16px, env(safe-area-inset-bottom))' : 2.5,
          borderTop: '1px solid',
          borderColor: currentTheme.surfaces.outlineVariant,
          bgcolor: currentTheme.surfaces.surfaceContainer,
          display: 'flex',
          gap: 1.5,
          alignItems: 'center',
        })}
      >
        <Button
          variant="outlined"
          onClick={() => onChange({ ...filters, ingredients: [] })}
          disabled={!filters.ingredients.length}
        >
          {text.clear}
        </Button>
        <Button variant="contained" onClick={close} sx={{ flex: 1 }}>
          {text.done} ({filteredRecipes.length})
        </Button>
      </Box>
    </Drawer>
  );
}
