// src/modules/bookings/booking.access.ts
// Resource ownership rules in ONE place.
// Every role sees only the bookings that belong to them:
//   ADMIN      → all bookings
//   CUSTOMER   → bookings they created
//   TECHNICIAN → bookings assigned to them
//   STAFF      → bookings where they do the pickup or the delivery
import type { Prisma } from "../../generated/prisma/client.js";
import type { Role } from "../../generated/prisma/enums.js";

export interface CurrentUser {
  id: string;
  role: Role;
}

export function bookingAccessFilter(user: CurrentUser): Prisma.BookingWhereInput {
  switch (user.role) {
    case "ADMIN":
      return {};
    case "CUSTOMER":
      return { customerId: user.id };
    case "TECHNICIAN":
      return { technicianId: user.id };
    case "STAFF":
      return { OR: [{ pickup: { staffId: user.id } }, { delivery: { staffId: user.id } }] };
  }
}
