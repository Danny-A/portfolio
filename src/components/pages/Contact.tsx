import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import Text from '~/components/Text';
import { asMedia } from '~/lib/cms/media';
import type { ContactPage as ContactPageData, SiteSetting } from '~/payload-types';

type Props = {
  page: ContactPageData;
  settings: SiteSetting;
};

export default function ContactPage({ page, settings }: Props) {
  const cv = asMedia(page.cv);

  return (
    <section className="mx-auto max-w-xl px-4">
      <div className="rounded-md bg-white p-8 shadow-elevation-high">
        <Heading as="h1" size="3xl">
          {page.title}
        </Heading>
        <RichText data={page.intro} className="mt-4" />

        <div className="mt-4">
          {settings.email && (
            <>
              <Text size="sm" color="secondary">
                Kom in contact
              </Text>
              <Text>{settings.email.replace('@', '[at]')}</Text>
            </>
          )}
        </div>
        {settings.bookingUrl && (
          <div className="mt-8">
            <Text size="sm" color="secondary">
              Plan een gesprek
            </Text>
            <div className="mt-2">
              <a
                href={settings.bookingUrl}
                className="inline-flex rounded-sm bg-gray-900 px-4 py-2 text-sm text-white transition-colors hover:bg-gray-700"
                target="_blank"
                rel="noreferrer noopener">
                Boek een 15 minuten meeting
              </a>
            </div>
          </div>
        )}

        <div className="mt-4">
          <Text size="sm" color="secondary">
            Online
          </Text>

          {settings.linkedinUrl && (
            <Text>
              <a href={settings.linkedinUrl} className="underline hover:text-gray-200" target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </Text>
          )}

          {cv?.url && (
            <div className="mt-4">
              <Text>
                <a href={cv.url} className="underline hover:text-gray-200" target="_blank" rel="noreferrer noopener">
                  Download CV ↓
                </a>
              </Text>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
