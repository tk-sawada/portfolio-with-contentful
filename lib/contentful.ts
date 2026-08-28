import { createClient } from "contentful";
import { getContentfulAccessToken, getContentfulSpaceId } from "./env";

export const contentfulClient = createClient({
  space: getContentfulSpaceId(),
  accessToken: getContentfulAccessToken(),
});
