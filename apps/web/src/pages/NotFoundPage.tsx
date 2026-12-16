import { MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState, buttonClasses } from '../components/ui';
import { Page } from '../layout/Page';

export function NotFoundPage() {
  return (
    <Page title="Page not found">
      <EmptyState
        icon={<MapPin />}
        title="This street doesn’t exist"
        description="The page you’re looking for isn’t on the map. Check the address or head back home."
        action={
          <Link to="/" className={buttonClasses()}>
            Back to Home
          </Link>
        }
      />
    </Page>
  );
}
