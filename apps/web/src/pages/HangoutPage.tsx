import { Armchair } from 'lucide-react';
import room from '../assets/hangout-room.svg';
import { Badge, Button, Card } from '../components/ui';
import { Page } from '../layout/Page';

export function HangoutPage() {
  return (
    <Page
      eyebrow="Shared spaces"
      title="Hangout"
      description="Rooms you share with friends: meet as avatars and furnish the space together."
    >
      {/* Placeholder only. The multiplayer world will mount in this region in a later milestone. */}
      <Card padding="lg" className="overflow-hidden">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <img src={room} alt="" className="mx-auto w-full max-w-sm opacity-90" />
          <div>
            <Badge tone="warning" dot>
              Under construction
            </Badge>
            <h2 className="mt-4 text-2xl font-semibold">The world isn’t open yet</h2>
            <p className="mt-3 leading-relaxed text-ink-300">
              Shared rooms, avatars and collaborative furnishing arrive with the multiplayer engine
              in an upcoming milestone. When they do, your hangout will live right here.
            </p>
            <Button
              className="mt-6"
              disabled
              leadingIcon={<Armchair aria-hidden="true" className="size-4" />}
            >
              Enter a room
            </Button>
          </div>
        </div>
      </Card>
    </Page>
  );
}
