import { Navigate } from 'react-router-dom';
import { HOME_PATH } from '@/lib/homePage';

/** Legacy home route — the overview dashboard is the product home page. */
export default function Home() {
  return <Navigate to={HOME_PATH} replace />;
}
