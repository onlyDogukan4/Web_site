import { publicReadAdminWrite } from './_public.js';
import { FALLBACK } from '../default-products.js';

export { FALLBACK };
export default publicReadAdminWrite('products', FALLBACK);
