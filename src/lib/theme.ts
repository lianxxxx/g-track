/** localStorage key for the chosen theme. Dark is the default, so only "light" matters. */
export const THEME_STORAGE_KEY = "g-track-theme";

/* Runs before first paint so a stored light theme doesn't flash dark. */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.dataset.theme="light"}catch{}`;
