import { permanentRedirect } from 'next/navigation';

/** The orb is called Nex now; old links land on /nex. */
export default function NoriRedirect() {
  permanentRedirect('/nex');
}
