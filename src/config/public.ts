type PublicConfig = {
  bookingUrl?: string;
  contactEmail?: string;
};

const bookingUrl = URL.parse(process.env.NEXT_PUBLIC_BOOKING_URL?.trim() ?? "");
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

export const publicConfig: PublicConfig = {
  bookingUrl:
    bookingUrl?.protocol === "https:" || bookingUrl?.protocol === "http:"
      ? bookingUrl.href
      : undefined,
  contactEmail:
    contactEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
      ? contactEmail
      : undefined,
};
