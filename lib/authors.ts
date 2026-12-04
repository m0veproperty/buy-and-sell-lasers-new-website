import {absoluteUrl, assetUrl} from './site.ts';

export const karolina = {
  id: 'karolina-nowak',
  name: 'Karolina Nowak',
  path: '/authors/karolina-nowak',
  image: '/images/authors/karolina-nowak.webp',
  role: 'Marketing and Brand Manager',
  biography: "Karolina Nowak is the Marketing and Brand Manager at Buy and Sell Lasers. She graduated from De Montfort University with a master’s degree in Computer Sciences and has since pursued a range of interests in laser and IPL technology.",
};

export function authorSchema() {
  return {
    '@type': 'Person', '@id': absoluteUrl(karolina.path) + '#person',
    name: karolina.name, url: absoluteUrl(karolina.path), image: assetUrl(karolina.image),
    jobTitle: karolina.role, description: karolina.biography,
    worksFor: {'@id': absoluteUrl('/') + '#organization'},
    alumniOf: {'@type': 'CollegeOrUniversity', name: 'De Montfort University'},
    hasCredential: {'@type': 'EducationalOccupationalCredential', name: 'Master’s degree in Computer Sciences', credentialCategory: 'Master’s degree'},
  };
}
