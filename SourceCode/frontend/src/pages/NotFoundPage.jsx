import { Link as RouterLink } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import PageHeader from '../components/PageHeader';

// Olmayan bir adrese gidilirse gösterilen sayfa
export default function NotFoundPage() {
  return (
    <>
      <PageHeader crumb="404" title="Page not found" subtitle="The page you are looking for may have moved or never existed." />
      <Button variant="contained" component={RouterLink} to="/">Back to home</Button>
      <Typography sx={{ mt: 2 }} />
    </>
  );
}
