import { isoWithOffset } from "./meetings.js";
import { configuredSiteUrl, guestFeeLine, isConfiguredEmail } from "./text.js";

function postalAddress(club) {
  return {
    "@type": "PostalAddress",
    streetAddress: club.venue.street,
    addressLocality: club.venue.locality,
    postalCode: club.venue.eircode,
    addressCountry: "IE",
  };
}

export function buildSchema(club, nextMeeting) {
  const siteUrl = configuredSiteUrl(club.siteUrl);
  const url = siteUrl ?? club.links.meetup;
  const sameAs = [club.links.meetup, club.links.toastmasters, club.links.linkedin].filter(
    (link) => link !== url,
  );

  const organization = {
    "@type": "Organization",
    name: club.name,
    alternateName: club.officialListingName,
    url,
    foundingDate: club.chartered,
    identifier: club.clubNumber,
    description: guestFeeLine(club.fees),
    address: postalAddress(club),
    sameAs,
  };

  const graph = [organization];

  if (nextMeeting) {
    graph.push({
      "@type": "Event",
      name: `${club.name} meeting`,
      description: `${club.agendaIntro} ${guestFeeLine(club.fees)}`,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      inLanguage: "en",
      startDate: isoWithOffset(nextMeeting.start, club.schedule.timezone),
      endDate: isoWithOffset(nextMeeting.end, club.schedule.timezone),
      url,
      organizer: [
        { "@type": "Organization", name: club.name, url },
        {
          "@type": "Person",
          name: club.contact.organiser,
          jobTitle: club.contact.role,
        },
      ],
      location: {
        "@type": "Place",
        name: club.venue.name,
        address: postalAddress(club),
        geo: {
          "@type": "GeoCoordinates",
          latitude: club.venue.lat,
          longitude: club.venue.lon,
        },
      },
      offers: [
        {
          "@type": "Offer",
          name: "First-time guest",
          price: club.fees.firstVisit.amount,
          priceCurrency: "EUR",
          description: club.fees.firstVisit.detail,
        },
        {
          "@type": "Offer",
          name: "Returning guest",
          price: club.fees.laterVisit.amount,
          priceCurrency: "EUR",
          description: club.fees.laterVisit.detail,
        },
      ],
    });
  }

  if (isConfiguredEmail(club.contact.email)) {
    organization.email = club.contact.email.trim();
  }

  graph.push({
    "@type": "FAQPage",
    mainEntity: club.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  });

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
