import type { RouteObject } from 'react-router';
import { AppShell } from '../layout/AppShell';
import { EventsPage } from '../pages/EventsPage';
import { ExplorePage } from '../pages/ExplorePage';
import { HangoutPage } from '../pages/HangoutPage';
import { HomePage } from '../pages/HomePage';
import { MessagesPage } from '../pages/MessagesPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RouteErrorPage } from '../pages/RouteErrorPage';

/** Application routes. All pages render inside AppShell. */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Page errors render inside the shell so navigation stays usable.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'explore', element: <ExplorePage /> },
          { path: 'hangout', element: <HangoutPage /> },
          { path: 'events', element: <EventsPage /> },
          { path: 'messages', element: <MessagesPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
