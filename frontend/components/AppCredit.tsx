'use client';

import { Box, Typography } from '@mui/material';

export function AppCredit() {
  return (
    <Box
      component="footer"
      sx={{
        py: 1.5,
        textAlign: 'center',
        borderTop: '1px solid rgba(15, 23, 42, 0.06)',
      }}
    >
      <Typography variant="caption" sx={{ color: 'rgba(15, 23, 42, 0.5)', display: 'block' }}>
        Designed and developed by Razi
      </Typography>
      <Typography variant="caption" sx={{ color: 'rgba(15, 23, 42, 0.4)', display: 'block', mt: 0.25 }}>
        University of Wolverhampton, UK
      </Typography>
    </Box>
  );
}
