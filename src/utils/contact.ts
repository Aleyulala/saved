/** #İletişim penceresini her yerden açar: şeritteki #İletişim, mobil menü ve her yorum düğmesi.
    App bu olayı dinler ve sağ kenardaki İletişim penceresini (#ContactForm2Spotlight) açar. */
export const OPEN_CONTACT_EVENT = 'saved:open-contact';
export const openContact = (): void => {
  window.dispatchEvent(new Event(OPEN_CONTACT_EVENT));
};
