// The one door of the helper, as Vercel wants it. Everything happens in lib/helper.js.
import { answer } from "../lib/helper.js";

const reply = request => answer(request, process.env);
export const POST = reply;
export const OPTIONS = reply;
export const GET = reply; // answers "no", so an open address shows nothing
