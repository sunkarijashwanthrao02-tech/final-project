import { Hero } from './landing-hero';
import { Clarity, Modules, HowItWorks } from './landing-sections';

/** Public landing page. */
export default function LandingPage(): React.JSX.Element {
  return (
    <>
      <Hero />
      <Clarity />
      <Modules />
      <HowItWorks />
    </>
  );
}
