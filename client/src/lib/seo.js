import { SEO_ORIGIN } from '../../../shared/seo-discovery.js';

export const SITE_ORIGIN = SEO_ORIGIN.replace(/\/+$/, '');
export const SITE_NAME = 'Agar Events';

const DEFAULT_IMAGE = '/images/agar-events-header-logo.png';

const HOME_DESCRIPTION =
  'Agar Events brings 3+ years of experience in event planning and decoration to weddings, birthdays and family celebrations in Trichy.';

const STATIC = {
  '/': {
    title: 'Best Event Planners in Trichy | Agar Events',
    description: HOME_DESCRIPTION,
    type: 'WebPage',
  },
  '/about': {
    title: 'About Agar Events | Event Management in Trichy',
    description:
      'With over 3 years of experience in event planning and decoration, Agar Events helps clients create memorable celebrations in Trichy.',
    type: 'AboutPage',
  },
  '/services': {
    title: 'Event Planning & Decoration Services in Trichy | Agar Events',
    description:
      'Explore Agar Events’ event planning and decoration services in Trichy. View service details and discuss arrangements for your celebration.',
    type: 'CollectionPage',
  },
  '/gallery': {
    title: 'Event & Wedding Decoration Gallery in Trichy | Agar Events',
    description:
      'Browse published event albums and clearly labelled design inspiration from Agar Events. Explore decoration ideas for celebrations in Trichy.',
    type: 'CollectionPage',
  },
  '/reviews': {
    title: 'Agar Events Reviews | Event Planning in Trichy',
    description:
      'Read published customer feedback about Agar Events in Trichy. Celebrated with us? Share your experience of our event services.',
    type: 'WebPage',
  },
  '/contact': {
    title: 'Contact Agar Events | Event Planners in Trichy',
    description:
      'Contact Agar Events in Trichy to discuss your event date, venue, decoration requirements and celebration arrangements.',
    type: 'ContactPage',
  },
  '/privacy': {
    title: 'Privacy Policy | Agar Events',
    description:
      'Read how Agar Events handles website enquiries, submitted reviews and personal information.',
    type: 'WebPage',
  },
};

const PAGE_LABELS = {
  '/about': 'About',
  '/services': 'Services',
  '/gallery': 'Gallery',
  '/reviews': 'Reviews',
  '/contact': 'Contact',
  '/privacy': 'Privacy Policy',
};

const clean = value =>
  String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();

const excerpt = (value, max = 170) => {
  const text = clean(value);

  if (text.length <= max) return text;

  const shortened = text.slice(0, max - 1);
  const lastSpace = shortened.lastIndexOf(' ');

  return (
    (lastSpace > max / 2
      ? shortened.slice(0, lastSpace)
      : shortened) + '…'
  );
};

const normalizePath = value => {
  const path = String(value || '/').split(/[?#]/)[0];

  return path.replace(/\/+$/, '') || '/';
};

export const canonical = path => {
  const value = String(path || '/');
  const relative = value.startsWith('/') ? value : `/${value}`;

  return SITE_ORIGIN + (relative === '/' ? '/' : relative.replace(/\/$/, ''));
};

export function imageUrl(value) {
  const fallback = canonical(DEFAULT_IMAGE);

  if (typeof value !== 'string' || !value.trim()) {
    return fallback;
  }

  const source = value.trim();

  if (source.startsWith('/') && !source.startsWith('//')) {
    return new URL(source, `${SITE_ORIGIN}/`).href;
  }

  try {
    const url = new URL(source);
    return url.protocol === 'https:' ? url.href : fallback;
  } catch {
    return fallback;
  }
}

const ORGANIZATION_ID = `${canonical('/')}#organization`;
const WEBSITE_ID = `${canonical('/')}#website`;
const CATALOG_ID = `${canonical('/services')}#catalog`;

const servicePath = slug =>
  `/services/${encodeURIComponent(String(slug))}`;

const eventPath = id =>
  `/events/${encodeURIComponent(String(id))}`;

const activeServices = data =>
  (Array.isArray(data?.services) ? data.services : []).filter(
    service =>
      service &&
      service.active !== false &&
      clean(service.slug) &&
      clean(service.title),
  );

// Preserve the existing public API's event eligibility contract.
// Explicitly unpublished/inactive records are additionally excluded.
const publicEvents = data =>
  (Array.isArray(data?.events) ? data.events : []).filter(
    event =>
      event &&
      event._id &&
      !event.isDemo &&
      event.active !== false &&
      event.published !== false &&
      event.isPublished !== false,
  );

const business = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  url: canonical('/'),
  logo: imageUrl(DEFAULT_IMAGE),
  description:
    'Agar Events has over 3 years of experience in event planning and decoration in Trichy (Tiruchirappalli), Tamil Nadu, India.',
  areaServed: {
    '@type': 'City',
    name: 'Tiruchirappalli',
    alternateName: 'Trichy',
  },
};

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: canonical('/'),
  name: SITE_NAME,
  publisher: { '@id': ORGANIZATION_ID },
  inLanguage: 'en-IN',
};

const page = (type, url, title, description) => ({
  '@type': type,
  '@id': `${url}#webpage`,
  url,
  name: title,
  description,
  inLanguage: 'en-IN',
  isPartOf: { '@id': WEBSITE_ID },
  about: { '@id': ORGANIZATION_ID },
});

const crumbs = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: canonical(path),
  })),
});

function serviceEntity(service) {
  const url = canonical(servicePath(service.slug));
  const description = clean(service.description || service.subtitle);

  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: clean(service.title),
    serviceType: clean(service.title),
    url,
    provider: { '@id': ORGANIZATION_ID },
    areaServed: {
      '@type': 'City',
      name: 'Tiruchirappalli',
      alternateName: 'Trichy',
    },
    ...(description ? { description } : {}),
    ...(service.coverImage
      ? { image: imageUrl(service.coverImage) }
      : {}),
  };
}

function serviceCatalog(services) {
  return {
    '@type': 'OfferCatalog',
    '@id': CATALOG_ID,
    name: 'Agar Events Planning and Decoration Services',
    url: canonical('/services'),
    itemListElement: services.map(service => ({
      '@type': 'Offer',
      itemOffered: serviceEntity(service),
    })),
  };
}

function result(
  path,
  entry,
  {
    image,
    imageAlt = 'Agar Events logo',
    robots = 'index, follow',
    extra = [],
    organization = business,
  } = {},
) {
  const url = canonical(path);
  const title = clean(entry.title);
  const description = excerpt(entry.description);

  return {
    title,
    description,
    canonical: url,
    robots,
    image: imageUrl(image),
    imageAlt,
    locale: 'en_IN',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        organization,
        website,
        page(entry.type || 'WebPage', url, title, description),
        ...extra,
      ],
    },
  };
}

function notFound(path, title, description) {
  return {
    ...result(
      path,
      { title, description, type: 'WebPage' },
      { robots: 'noindex, follow' },
    ),
    jsonLd: null,
  };
}

export function resolveSeo(
  pathname,
  data,
  { event, confirmedMissing = false } = {},
) {
  const path = normalizePath(pathname);

  if (path === '/admin' || path.startsWith('/admin/')) {
    return {
      ...result(
        '/admin',
        {
          title: 'Admin | Agar Events',
          description: 'Private Agar Events administration.',
        },
        { robots: 'noindex, nofollow' },
      ),
      jsonLd: null,
    };
  }

  if (STATIC[path]) {
    const extra = [];
    const services = activeServices(data);
    let organization = business;

    if ((path === '/' || path === '/services') && services.length) {
      organization = {
        ...business,
        hasOfferCatalog: { '@id': CATALOG_ID },
      };

      extra.push(serviceCatalog(services));
    }

    if (path === '/services' && services.length) {
      extra.push({
        '@type': 'ItemList',
        name: 'Event Planning Services in Trichy',
        itemListElement: services.map((service, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: clean(service.title),
          url: canonical(servicePath(service.slug)),
        })),
      });
    }

    if (path === '/gallery') {
      const events = publicEvents(data);

      if (events.length) {
        extra.push({
          '@type': 'ItemList',
          name: 'Agar Events Published Albums',
          itemListElement: events.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: clean(item.title),
            url: canonical(eventPath(item._id)),
          })),
        });
      }
    }

    if (path !== '/') {
      extra.push(
        crumbs([
          ['Home', '/'],
          [PAGE_LABELS[path], path],
        ]),
      );
    }

    return result(path, STATIC[path], {
      image: data?.settings?.heroImage,
      imageAlt: data?.settings?.heroImage
        ? 'Agar Events website featured image'
        : 'Agar Events logo',
      organization,
      extra,
    });
  }

  if (/^\/services\/[^/]+$/.test(path)) {
    let slug;

    try {
      slug = decodeURIComponent(path.slice('/services/'.length));
    } catch {
      return notFound(
        path,
        'Service Not Found | Agar Events',
        'This service is not currently available.',
      );
    }

    const service = activeServices(data).find(
      item => item.slug === slug,
    );

    if (service) {
      const name = clean(service.title);
      const locationSuffix =
        /\b(?:Trichy|Tiruchirappalli)\b/i.test(name)
          ? ''
          : ' in Trichy';

      const description = excerpt(
        `${name}${locationSuffix}. ${
          clean(service.description || service.subtitle) ||
          'Explore this service and discuss your event requirements with Agar Events.'
        }`,
      );

      const normalizedServicePath = servicePath(service.slug);
      const url = canonical(normalizedServicePath);
      const entity = serviceEntity(service);

      const seo = result(
        normalizedServicePath,
        {
          title: `${name}${locationSuffix} | Agar Events`,
          description,
          type: 'WebPage',
        },
        {
          image: service.coverImage,
          imageAlt: service.coverImage
            ? `Image for ${name}`
            : 'Agar Events logo',
          extra: [
            entity,
            ...(service.coverImage
              ? [
                  {
                    '@type': 'ImageObject',
                    '@id': `${url}#image`,
                    contentUrl: imageUrl(service.coverImage),
                    name: `Image for ${name}`,
                  },
                ]
              : []),
            crumbs([
              ['Home', '/'],
              ['Services', '/services'],
              [name, normalizedServicePath],
            ]),
          ],
        },
      );

      seo.jsonLd['@graph'][2].mainEntity = {
        '@id': entity['@id'],
      };

      return seo;
    }

    if (confirmedMissing || Array.isArray(data?.services)) {
      return notFound(
        path,
        'Service Not Found | Agar Events',
        'This service is not currently available.',
      );
    }

    return result(path, {
      title: 'Event Services in Trichy | Agar Events',
      description: STATIC['/services'].description,
      type: 'WebPage',
    });
  }

  if (/^\/events\/[^/]+$/.test(path)) {
    let id;

    try {
      id = decodeURIComponent(path.slice('/events/'.length));
    } catch {
      return notFound(
        path,
        'Album Not Found | Agar Events',
        'This event album is not currently available.',
      );
    }

    // Do not reuse a previously loaded album for a different route.
    const suppliedEvent =
      event && String(event._id) === id ? event : null;

    const album =
      suppliedEvent ||
      (Array.isArray(data?.events)
        ? data.events.find(item => String(item._id) === id)
        : null);

    if (album) {
      const unavailable =
        album.active === false ||
        album.published === false ||
        album.isPublished === false;

      if (unavailable) {
        return notFound(
          path,
          'Album Not Found | Agar Events',
          'This event album is not currently available.',
        );
      }

      const name = clean(album.title);
      const description = excerpt(
        `${name} — ${
          album.isDemo ? 'reference design inspiration' : 'published album'
        } from Agar Events in Trichy. ${clean(album.description)}`,
      );

      const normalizedEventPath = eventPath(album._id);
      const url = canonical(normalizedEventPath);

      return result(
        normalizedEventPath,
        {
          title: `${name} | Agar Events Trichy`,
          description,
          type: 'WebPage',
        },
        {
          image: album.coverImage,
          imageAlt: album.coverImage
            ? album.isDemo
              ? `Reference concept image for ${name}`
              : `Cover image for ${name}`
            : 'Agar Events logo',
          robots: album.isDemo ? 'noindex, follow' : 'index, follow',
          extra: [
            {
              '@type': 'CreativeWork',
              '@id': `${url}#work`,
              name,
              description,
              url,
              ...(album.coverImage
                ? { image: imageUrl(album.coverImage) }
                : {}),
            },
            ...(album.coverImage
              ? [
                  {
                    '@type': 'ImageObject',
                    '@id': `${url}#image`,
                    contentUrl: imageUrl(album.coverImage),
                    name,
                    representativeOfPage: true,
                  },
                ]
              : []),
            crumbs([
              ['Home', '/'],
              ['Gallery', '/gallery'],
              [name, normalizedEventPath],
            ]),
          ],
        },
      );
    }

    if (confirmedMissing) {
      return notFound(
        path,
        'Album Not Found | Agar Events',
        'This event album is not currently available.',
      );
    }

    return result(path, {
      title: 'Event Gallery | Agar Events',
      description: STATIC['/gallery'].description,
      type: 'WebPage',
    });
  }

  return notFound(
    path,
    'Page Not Found | Agar Events',
    'This Agar Events page is not available.',
  );
}
