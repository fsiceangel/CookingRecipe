import { Box, Typography } from '@mui/material';
import { StarEmptyIcon, StarHalfIcon, StarIcon } from '../../shared/icons';

interface Props {
  value: number;
  label: string;
  compact?: boolean;
}

export function DifficultyMeter({ value, label, compact = false }: Props) {
  const clamped = Math.max(0, Math.min(5, value));
  const stars = Array.from({ length: 5 }, (_, index) => {
    const threshold = index + 1;
    if (clamped >= threshold) return 'full';
    if (clamped >= threshold - 0.5) return 'half';
    return 'empty';
  });

  return (
    <Box
      aria-label={`${label} ${clamped}/5`}
      title={`${label} ${clamped}/5`}
      sx={theme => ({
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 0.45 : 0.75,
        px: compact ? 1 : 1.25,
        py: compact ? 0.35 : 0.5,
        borderRadius: 100,
        bgcolor: theme.surfaces.surfaceContainer,
        color: 'text.secondary',
        flexShrink: 0,
      })}
    >
      <Box
        aria-hidden="true"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          color: 'warning.main',
          lineHeight: 0,
        }}
      >
        {stars.map((kind, index) => {
          const sx = { fontSize: compact ? 14 : 16 };
          if (kind === 'full') return <StarIcon key={index} sx={sx} />;
          if (kind === 'half') return <StarHalfIcon key={index} sx={sx} />;
          return <StarEmptyIcon key={index} sx={{ ...sx, opacity: 0.45 }} />;
        })}
      </Box>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: 'text.secondary',
          fontSize: compact ? '0.72rem' : '0.78rem',
          lineHeight: 1,
        }}
      >
        {clamped}/5
      </Typography>
    </Box>
  );
}
