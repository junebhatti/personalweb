/**
 * Everything on /projects. The home page reads the same list for its
 * "projects" line, so a project added here shows up in both places.
 */
export interface Project {
  title: string;
  /** One line, short enough to sit beside the title. */
  description: string;
  href?: string;
  /** Month it shipped, shown at the end of the row. */
  date?: string;
  /** Small square picture for the home page's open projects list (public/home/). */
  img?: string;
  /** Also listed under "recent projects" on the home page. */
  recent?: boolean;
}

/** Each group is a band with its projects under it. */
export const projectGroups: { label: string; projects: Project[] }[] = [
  {
    label: 'current',
    projects: [
      {
        title: 'Growth & Strategy at Novig',
        description: 'data analysis, creator partnerships, CRM, lifecycle, more',
        href: 'https://novig.com',
      },
      {
        title: 'Personal Newsletter',
        description: 'got sick of 5-10 newsletters spamming me, so I built my own',
        href: '/brief',
        img: '/home/brief.jpg',
      },
      {
        title: 'This website',
        description: 'my writing, notes, and interests',
      },
    ],
  },
  {
    label: '2026',
    projects: [
      {
        title: 'Resolutions 2027',
        description: 'where our heads are at for 2027, in people’s own words',
        href: 'https://resolutions2027.vercel.app',
        date: 'Dec',
        img: '/home/resolutions.webp',
        recent: true,
      },
      {
        title: 'NYC Turnover',
        description: 'I love food, and got curious which spots last and which keep flipping',
        href: 'https://half-life-nyc.vercel.app',
        date: 'Oct',
        img: '/home/turnover.jpg',
      },
      {
        title: 'Personal Dashboard',
        description: 'tasks, calendar, health, food, notes, flashcards, all in one place',
        date: 'Jul',
      },
      {
        title: 'PodNotes',
        description: 'one place to take notes on whatever podcast I’m listening to',
        date: 'Apr',
      },
    ],
  },
  {
    label: 'videos',
    projects: [
      {
        title: 'YouTube',
        description: 'videos I’ve made',
        href: '/videos',
        img: '/home/video.jpg',
      },
    ],
  },
];

export const isExternal = (href: string) => href.startsWith('http');
