export interface Features {
  /** Shipping labels as a PDF: the page, and the links to it. */
  labels: boolean;
}

/** Turns finished parts of the app on or off. A page that is off is "not found". */
export const FEATURES: Features = {
  labels: false,
};
