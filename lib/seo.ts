import { clinic } from "@/lib/data/clinic";
import { doctors } from "@/lib/data/doctors";
import { services } from "@/lib/data/services";
import { faqs } from "@/lib/data/faqs";
import type { Doctor, Faq, Post, Service } from "@/lib/api/types";
import { absoluteUrl, fullAddress } from "@/lib/utils";

const address = {
  "@type": "PostalAddress",
  streetAddress: clinic.address.street,
  addressLocality: clinic.address.city,
  addressRegion: clinic.address.state,
  postalCode: clinic.address.zip,
  addressCountry: "US",
};

export function medicalClinicJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": absoluteUrl("/#clinic"),
    name: clinic.name,
    description: `${clinic.specialty} in North Austin. ${clinic.tagline}`,
    url: absoluteUrl("/"),
    telephone: clinic.phone,
    faxNumber: clinic.fax,
    email: clinic.email,
    address,
    geo: { "@type": "GeoCoordinates", latitude: 30.3194, longitude: -97.7289 },
    medicalSpecialty: ["PrimaryCare", "InternalMedicine", "FamilyMedicine"],
    availableLanguage: clinic.languages,
    priceRange: "$$",
    foundingDate: String(clinic.founded),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: clinic.rating.value,
      reviewCount: clinic.rating.count,
      bestRating: 5,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:30",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "08:00",
        closes: "13:00",
      },
    ],
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${clinic.name}, ${fullAddress()}`,
    )}`,
    makesOffer: services.slice(0, 6).map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "MedicalProcedure", name: service.name },
    })),
  };
}

export function physicianJsonLd(doctor: Doctor) {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": absoluteUrl(`/doctors/${doctor.slug}#physician`),
    name: doctor.name,
    medicalSpecialty: doctor.specialty,
    description: doctor.bio[0],
    url: absoluteUrl(`/doctors/${doctor.slug}`),
    telephone: clinic.phone,
    address,
    worksFor: { "@type": "MedicalClinic", name: clinic.name, url: absoluteUrl("/") },
    knowsLanguage: doctor.languages,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: doctor.rating.value,
      reviewCount: doctor.rating.count,
      bestRating: 5,
    },
    memberOf: { "@type": "Organization", name: doctor.boardCertification },
  };
}

export function serviceJsonLd(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "@id": absoluteUrl(`/services/${service.slug}#procedure`),
    name: service.name,
    description: service.summary,
    url: absoluteUrl(`/services/${service.slug}`),
    procedureType: "https://schema.org/NoninvasiveProcedure",
    howPerformed: service.overview.join(" "),
    preparation: service.preparation.join(" "),
    provider: {
      "@type": "MedicalClinic",
      name: clinic.name,
      url: absoluteUrl("/"),
      address,
    },
  };
}

export function faqJsonLd(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; href: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function articleJsonLd(post: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Person", name: post.author, jobTitle: post.authorRole },
    publisher: { "@type": "Organization", name: clinic.name },
    mainEntityOfPage: absoluteUrl(`/resources/${post.slug}`),
  };
}

export function allFaqs() {
  return faqs;
}

export function allDoctorSlugs() {
  return doctors.map((doctor) => doctor.slug);
}
