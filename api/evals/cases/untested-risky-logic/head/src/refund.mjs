// A booking is refunded in cents. Cancelling more than 14 days ahead refunds all of it, between 14
// and 3 days ahead half of it, later than that nothing. A fee is never refunded.
export const refund = (booking, cancelledAt) => {
  const days = Math.floor((booking.startsAt - cancelledAt) / 86_400_000);
  const refundable = booking.paidCents - booking.feeCents;
  if (days > 14) return refundable;
  if (days >= 3) return Math.floor(refundable / 2);
  return 0;
};
