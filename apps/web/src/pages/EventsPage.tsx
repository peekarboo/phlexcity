import { CalendarDays } from 'lucide-react';
import { EmptyState } from '../components/ui';
import { Page } from '../layout/Page';

export function EventsPage() {
  return (
    <Page
      eyebrow="Happening"
      title="Events"
      description="What’s on around the city, and who’s going."
    >
      <EmptyState
        icon={<CalendarDays />}
        title="No events yet"
        description="Event listings, tickets and event communities are planned for a later milestone."
      />
    </Page>
  );
}
