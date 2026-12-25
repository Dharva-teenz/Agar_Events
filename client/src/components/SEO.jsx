import { useEffect } from 'react';
import { resolveSeo, SITE_NAME } from '../lib/seo.js';

function getSingleNode(selector, createNode) {
  const nodes = [...document.head.querySelectorAll(selector)];
  const node = nodes[0] || createNode();

  nodes.slice(1).forEach(duplicate => duplicate.remove());

  return node;
}

function meta(key, value, attribute = 'name') {
  const selector = `meta[${attribute}="${key}"]`;

  if (value === undefined || value === null || value === '') {
    document.head.querySelectorAll(selector).forEach(node => {
      node.remove();
    });
    return;
  }

  const node = getSingleNode(selector, () => {
    const element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
    return element;
  });

  node.setAttribute('content', String(value));
}

export function applySeo(seo) {
  if (typeof document === 'undefined' || !seo) return;

  document.title = seo.title;

  meta('description', seo.description);
  meta('robots', seo.robots);

  meta('og:site_name', SITE_NAME, 'property');
  meta('og:type', 'website', 'property');
  meta('og:locale', seo.locale || 'en_IN', 'property');
  meta('og:title', seo.title, 'property');
  meta('og:description', seo.description, 'property');
  meta('og:url', seo.canonical, 'property');
  meta('og:image', seo.image, 'property');
  meta('og:image:alt', seo.imageAlt, 'property');

  meta('twitter:card', 'summary_large_image');
  meta('twitter:title', seo.title);
  meta('twitter:description', seo.description);
  meta('twitter:image', seo.image);
  meta('twitter:image:alt', seo.imageAlt);

  const canonical = getSingleNode(
    'link[rel="canonical"]',
    () => {
      const element = document.createElement('link');
      element.setAttribute('rel', 'canonical');
      document.head.appendChild(element);
      return element;
    },
  );

  canonical.setAttribute('href', seo.canonical);

  // Manage only this application's SEO scripts.
  // Leave unrelated JSON-LD scripts untouched.
  const selector = 'script[data-agar-seo]';

  if (!seo.jsonLd) {
    document.head.querySelectorAll(selector).forEach(script => {
      script.remove();
    });
    return;
  }

  const script = getSingleNode(selector, () => {
    const element = document.createElement('script');
    element.setAttribute('data-agar-seo', '');
    document.head.appendChild(element);
    return element;
  });

  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(seo.jsonLd).replace(
    /</g,
    '\\u003c',
  );
}

export default function SEO({
  pathname,
  data,
  event,
  confirmedMissing = false,
}) {
  useEffect(() => {
    const seo = resolveSeo(pathname, data, {
      event,
      confirmedMissing,
    });

    applySeo(seo);
  }, [pathname, data, event, confirmedMissing]);

  return null;
}