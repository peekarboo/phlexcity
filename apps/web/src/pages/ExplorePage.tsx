import { Compass, Search } from 'lucide-react';
import { EmptyState, Input } from '../components/ui';
import { Page } from '../layout/Page';

export function ExplorePage() {
  return (
    <Page
      eyebrow="Discover"
      title="Explore"
      description="Discover public spaces, people and the communities forming across the city."
    >
      <Input
        label="Search Phlexcity"
        hideLabel
        placeholder="Search spaces, people and communities"
        leadingIcon={<Search className="size-4" />}
        hint="Search becomes available when discovery launches."
        disabled
        className="max-w-xl"
      />
      <EmptyState
        icon={<Compass />}
        title="Nothing to explore yet"
        description="Public spaces and communities will appear here once the city opens its doors."
      />
    </Page>
  );
}
