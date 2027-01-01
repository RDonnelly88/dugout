import { useMutation } from "@tanstack/react-query";

import { fetchPicture } from "@/lib/api";

/** Draws one of the app's pictures when asked, as each is made for whoever's sharing it. */
export const usePicture = () => useMutation({ mutationFn: fetchPicture });
