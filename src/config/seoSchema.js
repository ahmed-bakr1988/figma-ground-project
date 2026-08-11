/**
 * ================================
 * Schema.org Structured Data للـ SEO
 * ================================
 * 
 * هذا الملف يولّد Schema Markup بتنسيق JSON-LD
 * لتحسين ظهور الموقع في نتائج البحث
 */

import companyInfo from './companyInfo';

/**
 * Organization Schema
 * Note: مدمج الآن مع LocalBusiness لتجنب التكرار
 */
export const getOrganizationSchema = (locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${companyInfo.urls.website}/#organization`,
  name: companyInfo.name[locale],
  alternateName: companyInfo.name.brand,
  url: companyInfo.urls.website,
  logo: {
    '@type': 'ImageObject',
    url: companyInfo.urls.logo,
    width: 512,
    height: 512,
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: companyInfo.contact.phone.shortDisplay,
      contactType: 'customer service',
      availableLanguage: ['Arabic', 'English'],
      areaServed: 'EG',
    },
  ],
  sameAs: Object.values(companyInfo.social),
});

/**
 * LocalBusiness Schema - للأعمال المحلية
 * تم دمج خصائص Organization الهامة هنا لتقديم كيان واحد قوي
 */
export const getLocalBusinessSchema = (locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${companyInfo.urls.website}/#localbusiness`,
  name: companyInfo.name[locale],
  alternateName: companyInfo.name.brand,
  image: {
    '@type': 'ImageObject',
    url: companyInfo.urls.logo,
    width: 512,
    height: 512,
  },
  url: companyInfo.urls.website,
  telephone: companyInfo.contact.phone.shortDisplay,
  email: companyInfo.contact.email.primary,
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: companyInfo.contact.address.street[locale],
    addressLocality: companyInfo.contact.address.city[locale],
    addressRegion: companyInfo.contact.address.region[locale],
    postalCode: companyInfo.contact.address.postalCode,
    addressCountry: 'EG',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: companyInfo.contact.address.geo.latitude,
    longitude: companyInfo.contact.address.geo.longitude,
  },
  openingHoursSpecification: companyInfo.contact.hours.schema.map((schedule) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: schedule.dayOfWeek,
    opens: schedule.opens,
    closes: schedule.closes,
  })),
  // وتمت إزالة AggregateRating لعدم وجود مراجعات مرئية على الموقع حالياً
  // Google Policy: Reviews must be visible to users to use AggregateRating
  areaServed: companyInfo.serviceAreas.map((area) => ({
    '@type': 'City',
    name: area[locale],
  })),
  sameAs: Object.values(companyInfo.social),
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: companyInfo.contact.phone.shortDisplay,
      contactType: 'customer service',
      availableLanguage: ['Arabic', 'English'],
      areaServed: 'EG',
    },
    {
      '@type': 'ContactPoint',
      telephone: companyInfo.contact.phone.shortDisplay,
      contactType: 'sales',
      availableLanguage: ['Arabic', 'English'],
      areaServed: 'EG',
    },
  ],
});

/**
 * Service Schema - لصفحات الخدمات
 */
export const getServiceSchema = (serviceId, locale = 'ar') => {
  const service = companyInfo.services.find((s) => s.id === serviceId);
  if (!service) return null;

  const serviceUrl = `${companyInfo.urls.website}/services/${serviceId}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': serviceUrl,
    url: serviceUrl,
    name: service.name[locale],
    description: service.description[locale],
    provider: {
      '@id': `${companyInfo.urls.website}/#localbusiness`,
      '@type': 'Organization',
      name: companyInfo.name[locale],
      url: companyInfo.urls.website,
    },
    areaServed: {
      '@type': 'Country',
      name: locale === 'ar' ? 'مصر' : 'Egypt',
    },
    serviceType: service.name.en,
  };
};

/**
 * جميع خدمات الشركة Schema
 */
export const getAllServicesSchema = (locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${companyInfo.urls.website}/services`,
  name: locale === 'ar' ? 'خدمات الحماية من الصواعق والتأريض' : 'Lightning Protection & Earthing Services',
  provider: {
    '@type': 'Organization',
    name: companyInfo.name[locale],
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: locale === 'ar' ? 'خدماتنا' : 'Our Services',
    itemListElement: companyInfo.services.map((service, index) => ({
      '@type': 'Offer',
      position: index + 1,
      itemOffered: {
        '@type': 'Service',
        url: `${companyInfo.urls.website}/services/${service.id}`,
        name: service.name[locale],
        description: service.description[locale],
      },
    })),
  },
});

/**
 * FAQ Schema - للأسئلة الشائعة
 * (url اختياري للسماح بمعرّف فريد لكل صفحة تحتوي أسئلة شائعة)
 */
export const getFAQSchema = (faqs, locale = 'ar', url = `${companyInfo.urls.website}/faq`) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': url,
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
});

/**
 * Article Schema - لمقالات المدونة (BlogPosting)
 * يدعم قراءة الحقول المرسلة من BlogPostPage مع تراجع آمن للقيم البديلة
 */
export const getArticleSchema = (article, locale = 'ar') => {
  const articleUrl =
    article.url || (article.slug ? `${companyInfo.urls.website}/blog/${article.slug}` : companyInfo.urls.website);
  const publishedAt = article.publishedAt || article.datePublished || article.date;
  const updatedAt = article.updatedAt || article.dateModified || article.modifiedDate || publishedAt;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': articleUrl,
    headline: article.title,
    description: article.excerpt || article.description,
    image: article.image,
    datePublished: publishedAt,
    dateModified: updatedAt,
    author: {
      '@type': 'Person',
      name: article.author || companyInfo.name[locale],
      ...(article.authorRole ? { jobTitle: article.authorRole } : {}),
      ...(article.authorAvatar ? { image: article.authorAvatar } : {}),
    },
    publisher: {
      '@type': 'Organization',
      name: companyInfo.name[locale],
      logo: {
        '@type': 'ImageObject',
        url: companyInfo.urls.logo,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    ...(article.category ? { articleSection: article.category } : {}),
    ...(Array.isArray(article.tags) ? { keywords: article.tags.join(', ') } : {}),
    inLanguage: locale === 'ar' ? 'ar-EG' : 'en-US',
    isPartOf: {
      '@id': `${companyInfo.urls.website}/#website`,
    },
  };
};

/**
 * BreadcrumbList Schema
 */
export const getBreadcrumbSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

/**
 * WebSite Schema - للبحث في الموقع
 */
export const getWebSiteSchema = (locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${companyInfo.urls.website}/#website`,
  url: companyInfo.urls.website,
  name: companyInfo.name[locale],
  alternateName: companyInfo.name.brand,
  description: companyInfo.description.short[locale],
  image: companyInfo.urls.ogImage,
  publisher: {
    '@id': `${companyInfo.urls.website}/#localbusiness`,
  },
  inLanguage: locale === 'ar' ? 'ar-EG' : 'en-US',
});

/**
 * WebPage Schema - لأي صفحة
 */
export const getWebPageSchema = (page, locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': page.url,
  url: page.url,
  name: page.title,
  description: page.description,
  isPartOf: {
    '@id': `${companyInfo.urls.website}/#website`,
  },
  about: {
    '@id': `${companyInfo.urls.website}/#localbusiness`,
  },
  inLanguage: locale === 'ar' ? 'ar-EG' : 'en-US',
  datePublished: page.publishedAt,
  dateModified: page.updatedAt,
});

/**
 * Product Schema
 * تمت إزالة التقييمات (AggregateRating) لعدم وجود مراجعات مرئية
 */
export const getProductReviewSchema = (locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: locale === 'ar' ? 'خدمات الحماية من الصواعق' : 'Lightning Protection Services',
  description: companyInfo.description.short[locale],
  brand: {
    '@type': 'Brand',
    name: companyInfo.name.brand,
  },
});

export const getProductCatalogSchema = (products, locale = 'ar') => ({
  '@context': 'https://schema.org',
  '@type': 'OfferCatalog',
  '@id': `${companyInfo.urls.website}/products#catalog`,
  name: locale === 'ar' ? 'كتالوج منتجات الحماية من الصواعق والتأريض' : 'Lightning Protection and Grounding Product Catalog',
  itemListElement: products.map((product, index) => ({
    '@type': 'Offer',
    position: index + 1,
    itemOffered: {
      '@type': 'Product',
      name: product.name,
      description: product.description,
      category: product.category,
      brand: {
        '@type': 'Brand',
        name: companyInfo.name.brand,
      },
    },
  })),
});

/**
 * دمج جميع الـ Schema في كائن واحد
 * تم تحديثه لإرجاع LocalBusiness فقط (بدلاً من Organization + LocalBusiness) لمنع التكرار
 */
export const getFullSchema = (locale = 'ar') => [
  getLocalBusinessSchema(locale),
  getWebSiteSchema(locale),
];

export default {
  getOrganizationSchema,
  getLocalBusinessSchema,
  getServiceSchema,
  getAllServicesSchema,
  getFAQSchema,
  getArticleSchema,
  getBreadcrumbSchema,
  getWebSiteSchema,
  getWebPageSchema,
  getProductReviewSchema,
  getProductCatalogSchema,
  getFullSchema,
};
