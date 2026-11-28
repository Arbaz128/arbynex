// Real, approved testimonials only. The block renders only when at least one
// entry has approved: true. Never add sample quotes here.

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  company: string;
  approved: boolean;
};

export const testimonials: Testimonial[] = [];

export function approvedTestimonials(): Testimonial[] {
  return testimonials.filter((t) => t.approved);
}
