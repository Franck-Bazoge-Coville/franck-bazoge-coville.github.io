/**
 * Everything personal in one place.
 * cv: set it to the PDF's path (the PDF lives in public/cv/) and every CV button comes back.
 * While it is null, no CV link is shown anywhere.
 */
export const SITE = {
  name: 'Franck Bazoge-Coville', // keep the same spelling as the CV, LinkedIn and GitHub
  email: 'franck.bazogecoville.pro@gmail.com',
  linkedin: 'https://www.linkedin.com/in/franck-bazoge-coville-127158456/',
  linkedinLabel: 'linkedin.com/in/franck-bazoge-coville',
  cv: '/cv/Franck-Bazoge-Coville-CV.pdf',
  github: 'https://github.com/Franck-Bazoge-Coville',
  photo: null, // portrait for the ID card, about 3.5:4.5 (e.g. '/assets/franck.webp'). While it is null, engraved initials are shown.
  updated: 'December 2026',
};

export const mailto = `mailto:${SITE.email}`;
