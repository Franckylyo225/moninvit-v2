/**
 * Les navigateurs intégrés aux applications (Facebook, Instagram, TikTok…).
 * Google y refuse la connexion, et ils ne partagent pas la mémoire du vrai
 * navigateur du téléphone.
 */
export interface InAppBrowser {
  app: string;
  android: boolean;
}

const APPS: Array<[RegExp, string]> = [
  [/Instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB|FBIOS/i, "Facebook"],
  [/musical_ly|Bytedance|TikTok/i, "TikTok"],
  [/Snapchat/i, "Snapchat"],
  [/LinkedInApp/i, "LinkedIn"],
];

export function inAppBrowser(
  ua = typeof navigator === "undefined" ? "" : navigator.userAgent,
): InAppBrowser | null {
  const hit = APPS.find(([re]) => re.test(ua));
  return hit ? { app: hit[1], android: /Android/i.test(ua) } : null;
}

/**
 * Android sait ouvrir une adresse dans le navigateur du téléphone. L'adresse
 * peut porter un « # » : Android ne lit que le dernier.
 */
export function androidBrowserUrl(url: string): string {
  return `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
}
