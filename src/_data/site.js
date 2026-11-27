// Everything about you lives here. Change a value, rebuild, and every page picks it up.
// Contact fields that are empty strings are hidden on the site.
export default {
  name: 'Zawar',
  role: 'Full-stack developer',
  tagline: 'I build web apps, mobile apps and AI tools that people actually use.',
  location: 'Lahore, Pakistan',
  city: 'Lahore',
  timezone: 'Asia/Karachi',
  availability: 'Open to freelance projects and full-time roles',

  // Public origin of the deployed site (used for canonical links and social cards).
  origin: 'https://zawar-portfolio-two.vercel.app',

  // Contact channels. Leave a value empty to hide it.
  email: '',
  phone: '',
  linkedin: '',
  cv: '', // e.g. '/assets/zawar-cv.pdf'
  github: 'https://github.com/xzawar',
  githubHandle: 'xzawar',

  nav: [
    { label: 'Work', url: '/work' },
    { label: 'Services', url: '/#services' },
    { label: 'About', url: '/about' },
    { label: 'Contact', url: '/contact' },
  ],
};
