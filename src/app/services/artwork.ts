export interface Member { _id: string; userName: string; email?: string; role?: string; likes?: string[]; }
export interface Reply { _id: string; userId?: Member; reply: string; }
export interface ArtComment { _id: string; userId?: Member; comment: string; hide?: boolean; replies?: Reply[]; }
export interface Artwork {
  _id: string; name: string; description: string; images: string[]; publicImagesIds?: string[];
  hide?: boolean; likes?: string[]; comments?: ArtComment[];
}
export function imageAtWidth(url: string | undefined, width: number): string {
  return (url || '').replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/)/, '$1c_limit,w_'+width+',q_auto,f_auto/$2');
}
