/**
 * Booking search / book forms → Agilysys room search.
 * Defaults: TorquaySIT, arrival today, departure tomorrow, 2 adults, 0 children.
 * URL includes nights; children only when > 0:
 *   ...&adults=2&nights=1&children=1
 */

const BOOKING_BASE = "https://spend.onagilysys.sg/room";
const DEFAULT_TENANT = "20127";
const DEFAULT_PROPERTY = "TorquaySIT";
const DEFAULT_ADULTS = 2;
const DEFAULT_CHILDREN = 0;

const pad = (n) => String(n).padStart(2, "0");

const toYmd = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const startOfLocalDay = (date = new Date()) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const nightsBetween = (arrivalYmd, departureYmd) => {
  const arrival = new Date(`${arrivalYmd}T00:00:00`);
  const departure = new Date(`${departureYmd}T00:00:00`);
  const ms = departure.getTime() - arrival.getTime();
  return Math.max(1, Math.round(ms / 86400000));
};

const guestsLabel = (adults, children) => {
  const adultPart = adults === 1 ? "1 adult" : `${adults} adults`;
  if (children <= 0) return adultPart;
  const childPart = children === 1 ? "1 child" : `${children} children`;
  return `${adultPart}, ${childPart}`;
};

export function init(root = document) {
  root.querySelectorAll("[data-booking]").forEach((form) => {
    initForm(form);
  });
}

function initForm(form) {
  const arrival = startOfLocalDay();
  const departure = addDays(arrival, 1);
  const adults = Number(form.getAttribute("data-booking-adults")) || DEFAULT_ADULTS;
  const children = Number(form.getAttribute("data-booking-children") ?? DEFAULT_CHILDREN);
  const propertyId =
    form.getAttribute("data-booking-property") || DEFAULT_PROPERTY;
  const tenantId =
    form.getAttribute("data-booking-tenant") || DEFAULT_TENANT;

  form.dataset.bookingArrival = toYmd(arrival);
  form.dataset.bookingDeparture = toYmd(departure);
  form.dataset.bookingAdults = String(adults);
  form.dataset.bookingChildren = String(Math.max(0, children));
  form.dataset.bookingProperty = propertyId;
  form.dataset.bookingTenant = tenantId;

  const guestsValue = form.querySelector("[data-booking-guests-value]");
  if (guestsValue) {
    guestsValue.textContent = guestsLabel(adults, children);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const arrivalDate = form.dataset.bookingArrival;
    const departureDate = form.dataset.bookingDeparture;
    const childCount = Number(form.dataset.bookingChildren) || 0;
    const url = new URL(BOOKING_BASE);
    url.searchParams.set("tenantId", form.dataset.bookingTenant);
    url.searchParams.set("propertyId", form.dataset.bookingProperty);
    url.searchParams.set("arrivalDate", arrivalDate);
    url.searchParams.set("departureDate", departureDate);
    url.searchParams.set("adults", form.dataset.bookingAdults);
    url.searchParams.set("nights", String(nightsBetween(arrivalDate, departureDate)));
    if (childCount > 0) {
      url.searchParams.set("children", String(childCount));
    }
    window.location.assign(url.toString());
  });
}
