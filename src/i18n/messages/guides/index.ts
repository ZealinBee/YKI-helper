import type { Locale } from "../../config";
import en from "./en";
import fi from "./fi";
import ru from "./ru";
import uk from "./uk";
import et from "./et";
import ar from "./ar";
import fa from "./fa";
import so from "./so";
import zh from "./zh";
import vi from "./vi";

const messages: Record<Locale, typeof en> = { en, fi, ru, uk, et, ar, fa, so, zh, vi };

export default messages;
