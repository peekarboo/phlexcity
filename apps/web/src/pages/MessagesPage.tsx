import { MessageCircle } from 'lucide-react';
import { EmptyState } from '../components/ui';
import { Page } from '../layout/Page';

export function MessagesPage() {
  return (
    <Page
      eyebrow="Inbox"
      title="Messages"
      description="Conversations with the people you meet in the city."
    >
      <EmptyState
        icon={<MessageCircle />}
        title="No conversations"
        description="Direct and group messages are on the roadmap. Your conversations will appear here."
      />
    </Page>
  );
}
