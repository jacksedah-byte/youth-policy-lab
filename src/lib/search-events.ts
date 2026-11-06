/** Open the global command palette from anywhere. */
export const SEARCH_EVENT = "open-lab-search";

export function openGlobalSearch() {
  window.dispatchEvent(new Event(SEARCH_EVENT));
}
