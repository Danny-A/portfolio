import AvailabilityBadge from '~/components/AvailabilityBadge';
import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import Text from '~/components/Text';
import type { Home, SiteSetting } from '~/payload-types';

type Props = {
  page: Home;
  settings: SiteSetting;
};

export default function HomePage({ page, settings }: Props) {
  return (
    <section className="mx-auto max-w-xl px-4">
      <div className="flex flex-col gap-4 rounded-md bg-white p-8 shadow-elevation-high">
        {settings.availableFrom && <AvailabilityBadge availableFrom={settings.availableFrom} />}
        {page.title && (
          <Heading as="h1" size="3xl">
            {page.title}
          </Heading>
        )}
        {page.subtitle && (
          <Heading as="h2" size="2xl" color="secondary">
            {page.subtitle}
          </Heading>
        )}

        <RichText data={page.intro} />

        {page.stack && page.stack.length > 0 && (
          <span>
            <Text color="secondary" size="sm">
              Huidige stack:
            </Text>
            <Text>{page.stack.join(', ')}</Text>
          </span>
        )}

        {settings.workArea && (
          <span>
            <Text color="secondary" size="sm">
              Werkgebied:
            </Text>
            <Text>{settings.workArea}</Text>
          </span>
        )}

        {settings.availableFor && (
          <span>
            <Text color="secondary" size="sm">
              Beschikbaar voor:
            </Text>
            <Text>{settings.availableFor}</Text>
          </span>
        )}
      </div>
    </section>
  );
}
