import { useEffect, useRef } from 'react';

// A custom hook (a function that uses other hooks). Used by every navbar dropdown:
// returns a ref to put on the dropdown's wrapper, and calls onOutside when the user
// clicks anywhere outside it, so open menus close like they do in real apps.
export function useClickOutside(onOutside) {
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        onOutside();
      }
    }
    document.addEventListener('mousedown', handleClick);
    // cleanup: remove the listener when the component goes away
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onOutside]);

  return ref;
}
