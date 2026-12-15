import { googleMapsUrl, openStreetMapUrl } from './maps';

describe('maps links', () => {
  it('encodes the address so special characters cannot alter the URL', () => {
    const url = googleMapsUrl(' Av. 9 de Octubre #123 & Pichincha ');
    expect(url).toBe(
      'https://www.google.com/maps/search/?api=1&query=Av.%209%20de%20Octubre%20%23123%20%26%20Pichincha',
    );
    expect(openStreetMapUrl('Calle 1')).toBe(
      'https://www.openstreetmap.org/search?query=Calle%201',
    );
  });
});
