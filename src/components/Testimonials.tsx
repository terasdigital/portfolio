import { getTestimonials } from "@/lib/testimonials";
import PortfolioImage from "./PortfolioImage";
import TestimonialCarousel from "./TestimonialCarousel";

export default async function Testimonials() {
  const testimonials = await getTestimonials();

  if (!testimonials.length) return null;

  const cards = testimonials.map(({ id, avatar_url, name, role, feedback, project }) => (
    <div className="testimonial-card" key={id}>
      <figure>
        <blockquote>{feedback}</blockquote>
        <figcaption>
          <div className="testimonial-avatar">
            <PortfolioImage src={avatar_url} sizes="44px"
              fallback={<span aria-hidden="true">{name.trim().slice(0, 1).toUpperCase()}</span>} />
          </div>
          <div>
            <strong>{name}</strong>
            {role && <p>{role}</p>}
            {project && <p>{project.title}</p>}
          </div>
        </figcaption>
      </figure>
    </div>
  ));

  return (
    <section id="testimonials" className="section" aria-labelledby="testimonials-title">
      <div className="site-container">
        <div className="section-heading">
          <h2 id="testimonials-title">What clients <em>say</em></h2>
        </div>
        {cards.length === 1 ? cards[0] : (
          <TestimonialCarousel key={testimonials.map(({ id }) => id).join(",")} cards={cards} />
        )}
      </div>
    </section>
  );
}
