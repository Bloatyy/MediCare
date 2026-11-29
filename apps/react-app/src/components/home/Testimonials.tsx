import { Quote, Star } from 'lucide-react';

import { TESTIMONIALS } from '../../data/testimonials';
import { Container } from '../layout/Container';
import { Section } from '../layout/Section';
import { SectionHeading } from '../ui/SectionHeading';

export function Testimonials() {
  return (
    <Section id="testimonials" labelledBy="testimonials-title">
      <Container>
        <SectionHeading
          id="testimonials-title"
          eyebrow="Testimonials"
          title="What our customers say"
          description="Care that shows up in the small details, from the first search to the doorstep."
          align="center"
        />

        <ul className="mc-testimonials">
          {TESTIMONIALS.map((item, index) => (
            <li
              className="mc-testimonial"
              key={item.id}
              data-reveal
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <Quote className="mc-testimonial__quote-icon" size={40} aria-hidden="true" />
              <span className="mc-testimonial__stars" role="img" aria-label="Rated 5 out of 5">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} size={16} aria-hidden="true" />
                ))}
              </span>
              <blockquote className="mc-testimonial__text">{item.quote}</blockquote>
              <span className="mc-testimonial__author">
                <span className="mc-testimonial__avatar" aria-hidden="true">
                  {item.role.charAt(0)}
                </span>
                <span>
                  <span className="mc-testimonial__name">{item.name}</span>
                  <span className="mc-testimonial__role">{item.role}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
