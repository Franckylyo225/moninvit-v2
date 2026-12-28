/**
 * Téléphones d'entrée de gamme (4 Go de mémoire ou moins, le cas de beaucoup de
 * Tecno, Infinix et Itel) ou économiseur de données actif : on leur épargne le
 * décor coûteux, jamais le contenu.
 *
 * La mémoire n'est annoncée que par les navigateurs Chromium ; un iPhone, qui ne
 * la donne pas, n'est donc jamais classé modeste.
 */
export const LIGHT_DEVICE_SCRIPT =
  "try{var n=navigator,c=n.connection||{};if(n.deviceMemory<=4||c.saveData||/2g|3g/.test(c.effectiveType||''))document.documentElement.classList.add('light-device')}catch(e){}";

/** Vrai dès que le script d'en-tête a classé l'appareil. */
export function isLightDevice(): boolean {
  return (
    typeof document !== "undefined" && document.documentElement.classList.contains("light-device")
  );
}
