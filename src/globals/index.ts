import { intro, pageGlobal, title } from './page';

export const Home = pageGlobal('home', 'Home', [
  { name: 'title', type: 'text', required: true },
  { name: 'subtitle', type: 'text', localized: true },
  intro,
  { name: 'stack', type: 'text', hasMany: true },
]);

export const ServicesPage = pageGlobal('services-page', 'Services page', [
  title,
  intro,
  {
    name: 'services',
    type: 'array',
    fields: [
      { name: 'title', type: 'text', required: true, localized: true },
      { name: 'description', type: 'textarea', required: true, localized: true },
      { name: 'tags', type: 'text', hasMany: true },
    ],
  },
]);

export const WorkPage = pageGlobal('work-page', 'Work page', [title, intro]);

export const BlogPage = pageGlobal('blog-page', 'Blog page', [title, intro]);

export const ContactPage = pageGlobal('contact-page', 'Contact page', [
  title,
  intro,
  { name: 'cv', type: 'upload', relationTo: 'media' },
]);
