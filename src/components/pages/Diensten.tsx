import Link from 'next/link';

import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import Text from '~/components/Text';
import type { ServicesPage, SiteSetting } from '~/payload-types';

type Props = {
  page: ServicesPage;
  settings: SiteSetting;
};

export default function DienstenPage({ page, settings }: Props) {
  return (
    <div className="mx-auto max-w-xl px-4">
      <div className="flex flex-col gap-8">
        <div className="rounded-md bg-white p-8 shadow-elevation-high">
          <Heading as="h1" size="3xl">
            {page.title}
          </Heading>
          <RichText data={page.intro} className="mt-4" />
        </div>

        {page.services?.map(service => (
          <section key={service.id} className="rounded-md bg-white p-8 shadow-elevation-high">
            <Heading as="h2" size="2xl">
              {service.title}
            </Heading>
            <Text className="mt-4">{service.description}</Text>
            <div className="mt-4 flex flex-wrap gap-2">
              {service.tags?.map(tag => (
                <span key={tag} className="rounded-sm bg-gray-100 px-2 py-1 text-xs text-gray-600">
                  {tag}
                </span>
              ))}
            </div>
          </section>
        ))}

        <div className="rounded-md bg-white p-8 shadow-elevation-high">
          <span>
            <Text color="secondary" size="sm">
              Beschikbaar voor
            </Text>
            <Text>{settings.availableFor}</Text>
          </span>
          <div className="mt-6">
            <Link href="/contact" className="underline hover:text-gray-500">
              Plan een gesprek →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
