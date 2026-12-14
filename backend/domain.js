import { z } from 'zod';
export const credentials = z.object({email:z.string().email().max(254).transform(s=>s.toLowerCase()),password:z.string().min(12).max(72)});
const photo = z.string().max(1400000).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/);
export const reportInput = z.object({
 title:z.string().trim().min(5).max(120),
 description:z.string().trim().min(10).max(2000),
 latitude:z.number().min(-90).max(90),
 longitude:z.number().min(-180).max(180),
 photo:photo.optional()
});
export const updateInput=z.object({status:z.enum(['in_progress','resolved']),note:z.string().trim().min(3).max(500),photo:photo.optional()});
export const allowedTransition=(from,to)=>({reported:['assigned'],assigned:['in_progress'],in_progress:['resolved'],resolved:[]}[from]||[]).includes(to);
export const isObjectId=s=>typeof s==='string'&&/^[a-f0-9]{24}$/i.test(s);
