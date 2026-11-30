/** The browser tab's title: what is open (a diagram's name, a drawing's file name) before the app's name. */
export const pageTitle = (name: string) => (name.trim() ? `${name.trim()} · plantline` : "plantline");
