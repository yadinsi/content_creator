import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ReactNode } from 'react';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Content Platform
          </Typography>
          <Button
            color="inherit"
            component={RouterLink}
            to="/"
          >
            Content Editor
          </Button>
          <Button
            color="inherit"
            component={RouterLink}
            to="/my-content"
          >
            My Content
          </Button>
          <Button
            color="inherit"
            component={RouterLink}
            to="/settings"
          >
            Settings
          </Button>
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{ p: 3 }}>
        {children}
      </Box>
    </Box>
  );
}; 