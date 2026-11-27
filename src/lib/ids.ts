import "server-only";
import { customAlphabet } from "nanoid";

/** IDs longos e imprevisíveis: a URL do resultado funciona como chave de acesso. */
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const newAnalysisId = customAlphabet(alphabet, 24);
