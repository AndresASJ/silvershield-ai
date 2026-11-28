// Identity 3, "Talk it over": two speech bubbles in a tile, you and the person you check with.
// The colors come from globals.css so the mark follows Light and Dark.
export function Logo() {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect className="logo-tile" width="32" height="32" rx="9" />
        <path
          className="logo-back"
          d="M18 14.5h5a3.5 3.5 0 0 1 3.5 3.5v2.5a3.5 3.5 0 0 1-2.5 3.35V27l-3.6-3h-2.4a3.5 3.5 0 0 1-3.5-3.5V18a3.5 3.5 0 0 1 3.5-3.5z"
        />
        <path
          className="logo-front"
          d="M10 6.5h9a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-6l-4 3.5v-3.6a4 4 0 0 1-3-3.9v-3a4 4 0 0 1 4-4z"
        />
      </svg>
      <span className="logo-word">Second Look</span>
    </span>
  );
}
