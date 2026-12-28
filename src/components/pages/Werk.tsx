import ExperienceBlock from '~/components/Experience';
import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import type { Work, WorkPage } from '~/payload-types';

type Props = {
  page: WorkPage;
  work: Work[];
};

export default function WerkPage({ page, work }: Props) {
  return (
    <div className="mx-auto max-w-xl px-4">
      <div className="flex flex-col gap-8">
        <Heading as="h1" size="3xl">
          {page.title}
        </Heading>

        {page.intro && (
          <div className="rounded-md bg-white p-8 shadow-elevation-high">
            <RichText data={page.intro} />
          </div>
        )}

        {work.map(item => (
          <ExperienceBlock
            key={item.id}
            role={item.role}
            location={item.location}
            startdate={item.startDate}
            enddate={item.endDate}
            title={item.company}
            description={item.description}
            technologies={item.technologies}
          />
        ))}
      </div>
    </div>
  );
}
