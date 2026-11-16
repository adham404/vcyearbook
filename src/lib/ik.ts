import { buildSrc, type Transformation } from "@imagekit/javascript";

export const IK_ENDPOINT = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "";

export const CREST = "/vcyearbook/site/crest.png";
export const CAMPUS = "/vcyearbook/site/campus.jpg";

export function ikUrl(src: string, transformation: Transformation[] = []): string {
  return buildSrc({ urlEndpoint: IK_ENDPOINT, src, transformation });
}
