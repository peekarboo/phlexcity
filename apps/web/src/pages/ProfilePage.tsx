import { Avatar, Badge, Card } from '../components/ui';
import { Page } from '../layout/Page';

export function ProfilePage() {
  return (
    <Page eyebrow="You" title="Profile" description="How other people in the city will see you.">
      <Card
        padding="lg"
        className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left"
      >
        <Avatar name="Guest" size="xl" />
        <div>
          <h2 className="text-2xl font-semibold">Guest explorer</h2>
          <p className="mt-2 max-w-lg text-ink-300">
            Sign-in and profiles are not available yet. You are browsing the Phlexcity foundation as
            a guest.
          </p>
          <Badge className="mt-4">Profiles coming soon</Badge>
        </div>
      </Card>
    </Page>
  );
}
