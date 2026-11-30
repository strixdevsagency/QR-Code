import { HomeStudio } from '../components/HomeStudio';
import { FaqSchema } from '../components/seo/FaqSchema';
import { FAQS } from '../constants/faqs';

export default function HomePage() {
  return (
    <>
      <FaqSchema faqs={FAQS} />
      <HomeStudio />
    </>
  );
}
