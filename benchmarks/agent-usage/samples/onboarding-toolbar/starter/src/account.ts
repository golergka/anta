export function onSignOutShortcut(signOut: () => void) {
  const listener = (event: KeyboardEvent) => {
    if (event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault()
      signOut()
    }
  }
  window.addEventListener('keydown', listener)
  return () => window.removeEventListener('keydown', listener)
}
