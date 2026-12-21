/** OpenStreetMap embed and direction links for the venue. No API key. */

export function osmEmbedUrl(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  const bbox = [
    longitude - 0.0075,
    latitude - 0.0045,
    longitude + 0.0075,
    latitude + 0.0045,
  ]
    .map((value) => value.toFixed(5))
    .join("%2C");
  const marker = `${latitude.toFixed(7)}%2C${longitude.toFixed(7)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`;
}

export function osmPlaceUrl(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
}

export function directionsUrl(venue) {
  const destination = `${venue.alsoKnownAs}, ${venue.street}, ${venue.locality}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
