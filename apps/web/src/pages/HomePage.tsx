import { ArrowRight, Armchair, CalendarDays, Compass, MessageCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import skyline from '../assets/city-skyline.svg';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardTitle,
  Modal,
  buttonClasses,
} from '../components/ui';
import { SystemStatusCard } from '../features/system-status/SystemStatusCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const districts = [
  {
    to: '/explore',
    title: 'Explore',
    icon: Compass,
    text: 'Find public spaces, people and the communities forming around them.',
  },
  {
    to: '/hangout',
    title: 'Hangout',
    icon: Armchair,
    text: 'Shared 2D rooms where avatars meet and friends furnish together.',
  },
  {
    to: '/events',
    title: 'Events',
    icon: CalendarDays,
    text: 'Event listings and the communities that gather around them.',
  },
  {
    to: '/messages',
    title: 'Messages',
    icon: MessageCircle,
    text: 'Keep conversations going after you leave a room.',
  },
];

const roadmap = [
  ['Multiplayer rooms', 'An authoritative real-time engine for shared rooms and avatars.'],
  ['Collaborative furnishing', 'Place and arrange furniture together, with history and undo.'],
  ['Event communities', 'Rooms and groups connected to real-world events.'],
  ['Accounts & messaging', 'Profiles, direct and group conversations.'],
] as const;

export function HomePage() {
  useDocumentTitle('Home');
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  return (
    <div className="flex flex-col gap-10">
      <section
        aria-labelledby="home-title"
        className="relative overflow-hidden rounded-[2rem] border border-ink-700 bg-gradient-to-br from-ink-850 via-ink-900 to-ink-950 px-6 py-10 shadow-card sm:px-10 sm:py-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-10 size-72 rounded-full bg-flare-500/15 blur-3xl"
        />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <Badge tone="brand" dot>
              Welcome to Phlexcity
            </Badge>
            <h1
              id="home-title"
              className="mt-5 text-4xl leading-[1.05] font-bold sm:text-5xl lg:text-6xl"
            >
              A city of shared spaces, <span className="text-gradient">built together.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
              Step into rooms with friends, make spaces your own and find the communities around the
              events you love. The city is under construction: this is its foundation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/explore" className={buttonClasses({ size: 'lg' })}>
                Start exploring
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Button
                variant="secondary"
                size="lg"
                leadingIcon={<Sparkles aria-hidden="true" className="size-4" />}
                onClick={() => setRoadmapOpen(true)}
              >
                What’s coming
              </Button>
            </div>
          </div>
          <img
            src={skyline}
            alt=""
            className="mx-auto w-full max-w-sm drop-shadow-[0_20px_40px_rgba(139,92,246,0.35)]"
          />
        </div>
      </section>

      <section aria-labelledby="districts-title" className="flex flex-col gap-4">
        <h2 id="districts-title" className="text-2xl font-semibold">
          Around the city
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {districts.map(({ to, title, icon: Icon, text }) => (
            <li key={to}>
              <Card as="article" interactive className="h-full">
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300"
                >
                  <Icon className="size-5" />
                </span>
                <CardTitle>
                  <Link
                    to={to}
                    className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
                  >
                    {title}
                  </Link>
                </CardTitle>
                <CardDescription>{text}</CardDescription>
                <Badge className="mt-4">Coming soon</Badge>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <SystemStatusCard />
        <Card as="section" aria-labelledby="about-title">
          <CardTitle as="h2">
            <span id="about-title">About this build</span>
          </CardTitle>
          <CardDescription>
            This is the application foundation: navigation, design system, API client and a NestJS
            backend with health, validation and logging. Product features ship in later milestones.
          </CardDescription>
        </Card>
      </div>

      <Modal
        open={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
        title="What’s coming to Phlexcity"
        description="Planned for upcoming milestones."
        footer={<Button onClick={() => setRoadmapOpen(false)}>Got it</Button>}
      >
        <ol className="flex flex-col gap-4">
          {roadmap.map(([title, text], index) => (
            <li key={title} className="flex gap-3">
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-500/20 font-display text-sm font-semibold text-brand-200"
              >
                {index + 1}
              </span>
              <div>
                <p className="font-medium text-white">{title}</p>
                <p className="text-ink-300">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}
