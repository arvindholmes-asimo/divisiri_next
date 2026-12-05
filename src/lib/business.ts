import catalog from "../../catalog/catalog.json";

/**
 * Marks a fact that only the business can supply. The legal pages show it highlighted, and
 * scripts/build-images.sh refuses to build while any remain. Replace each one below with the
 * real value, then build.
 */
export const TODO = "[to be filled]";

/** Every seller detail that the legal pages and footer print. This is the only place to edit. */
export const business = {
  legalName: catalog.company.name,
  manufacturer: catalog.company.manufacturer,
  entityType: TODO, // for example "Private Limited Company"
  registeredAddress: TODO,
  gstin: TODO,
  fssaiNumber: TODO, // 14-digit FSSAI licence or registration number
  fssaiType: TODO, // for example "State licence" or "Central licence"
  supportEmail: TODO,
  supportPhone: TODO,
  supportHours: TODO, // for example "Mon to Sat, 10am to 6pm IST"
  grievanceName: TODO,
  grievanceEmail: TODO,
  grievancePhone: TODO,
  courtsCity: TODO, // city whose courts hear disputes
  shipsTo: TODO, // for example "all serviceable pincodes in India"
  processingDays: TODO, // working days to dispatch an order
  deliveryDays: TODO, // typical days in transit
  shippingCharges: TODO, // for example "Free above ₹499, otherwise ₹60"
  courier: TODO,
  cancelBeforeDispatch: TODO, // how long a customer may cancel, for example "until the order is dispatched"
  returnWindowDays: TODO, // days after delivery to report a problem
  returnShippingPaidBy: TODO, // who pays return shipping when the product is faulty
  openedProductsReturnable: TODO, // "can" or "cannot" be returned once opened, with any condition
  refundDays: TODO, // working days to refund after the return is received
} as const;

/** Names of the details still marked as to be filled. */
export function missingBusinessFields(details: Readonly<Record<string, string>> = business): string[] {
  return Object.entries(details)
    .filter(([, value]) => value === TODO)
    .map(([key]) => key);
}
