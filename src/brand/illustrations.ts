// The illustration registry: a name, its two files and its real size. Swapping
// a picture is a one-line change here. Files are self-hosted (bundled by Vite);
// originals and the brief live in docs/illustration/ and ILLUSTRATION-BRIEF.md.
import homeInviteLamps240 from "../assets/illustrations/home-invite-lamps-240.webp";
import homeInviteLamps480 from "../assets/illustrations/home-invite-lamps-480.webp";

export interface IllustrationFiles {
  /** [url, width in px], smallest first. */
  files: [string, number][];
  width: number;
  height: number;
}

export const ILLUSTRATIONS = {
  "home-invite-lamps": {
    files: [
      [homeInviteLamps240, 240],
      [homeInviteLamps480, 480],
    ],
    width: 480,
    height: 480,
  },
} satisfies Record<string, IllustrationFiles>;

export type IllustrationName = keyof typeof ILLUSTRATIONS;
