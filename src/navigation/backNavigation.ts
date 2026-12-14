/** Local screen transitions are independent of authentication and never sign a user out. */
export type AppScreen = 'landing' | 'profile' | 'registrations' | 'feedback';
export interface BackNavigationState {
  screen: AppScreen;
  hasVertical: boolean;
}
export function backNavigation(state: BackNavigationState): BackNavigationState | null {
  if (state.screen === 'registrations' || state.screen === 'feedback') return {screen: 'profile', hasVertical: state.hasVertical};
  if (state.screen === 'profile') return {screen: 'landing', hasVertical: state.hasVertical};
  if (state.hasVertical) return {screen: 'landing', hasVertical: false};
  return null; // Root screen: allow Android's usual app-exit behavior.
}
