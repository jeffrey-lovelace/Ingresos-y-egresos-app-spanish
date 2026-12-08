import { useContext } from "react";
import { ThemeContext } from "../theme/ThemeContext";

/** Theme tokens (t), shared styles (s), darkMode flag and categoryColor(). */
export const useTheme = () => useContext(ThemeContext);
