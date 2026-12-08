import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Sparkles,
  Share,
  Users,
  CreditCard,
  ShieldCheck,
  Image,
  Music,
  Smartphone,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/app/help")({
  head: () => ({
    meta: [
      { title: "Aide & FAQ — MonInvit.com" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HelpPage,
});

const CATEGORIES = [
  {
    key: "creation",
    label: "Création & édition",
    Icon: Sparkles,
    faqs: [
      { q: "Comment créer mon invitation ?", a: "Depuis votre tableau de bord, cliquez sur « Nouvel événement », choisissez le type de cérémonie, renseignez les informations de base. Vous accéderez ensuite à l'éditeur visuel pour personnaliser le texte, les couleurs et les photos." },
      { q: "Puis-je modifier le thème et les couleurs ?", a: "Oui. Dans l'éditeur, ouvrez l'onglet « Thème » pour choisir un style, puis « Couleurs » pour régler les couleurs d'accent et de fond. Les modifications sont visibles en temps réel." },
      { q: "Quelle taille d'image utiliser ?", a: "JPEG ou PNG, en paysage (16:9 ou 4:3), d'au moins 1200 px de large. Le système compresse automatiquement pour un affichage rapide sur mobile." },
      { q: "Comment gérer les blocs (story, galerie, programme) ?", a: "Chaque bloc est géré dans l'éditeur inline. Activez ou désactivez les sections, réorganisez-les, et remplissez le contenu directement." },
    ],
  },
  {
    key: "publication",
    label: "Publication & promo",
    Icon: Image,
    faqs: [
      { q: "Comment publier mon invitation ?", a: "Rendez-vous sur « Publier ». Choisissez votre offre (Standard ou Premium), procédez au paiement et cliquez sur « Publier ». Le lien public est généré immédiatement." },
      { q: "L'invitation reste-t-elle modifiable après ?", a: "Oui, vous pouvez continuer à modifier le contenu. Les modifications sont appliquées en temps réel sur la page partagée." },
      { q: "Puis-je repasser en brouillon ?", a: "Oui, le lien public devient inaccessible. Republiez à tout moment pour le réactiver." },
    ],
  },
  {
    key: "partage",
    label: "Liens & partage",
    Icon: Share,
    faqs: [
      { q: "Comment partager mon invitation ?", a: "Copiez le lien public depuis la page « Partage ». Envoyez-le par WhatsApp, SMS, email ou réseaux sociaux. Les invités n'ont pas besoin de compte." },
      { q: "Comment connaître le nombre de vues ?", a: "La page « Statistiques » affiche les vues, confirmations, refus et réponses en attente, en temps réel." },
    ],
  },
  {
    key: "rsvp",
    label: "Invités & RSVP",
    Icon: Users,
    faqs: [
      { q: "Comment ajouter des invités ?", a: "Dans « Liste des invités », cliquez sur « Ajouter » ou importez un fichier CSV. Renseignez nom, téléphone et nombre de places." },
      { q: "Les invités peuvent-ils confirmer en ligne ?", a: "Oui, via le formulaire RSVP sur la page publique. Vous recevez une notification et les statistiques se mettent à jour." },
      { q: "Comment exporter la liste ?", a: "Depuis la liste des invités, cliquez sur « Exporter ». Le fichier contient noms, statuts et numéros." },
    ],
  },
  {
    key: "musique",
    label: "Musique",
    Icon: Music,
    faqs: [
      { q: "Comment ajouter une musique d'ambiance ?", a: "Dans l'éditeur, activez « Musique d'ambiance » et choisissez un morceau. La lecture démarre manuellement sur la page publique." },
    ],
  },
  {
    key: "compte",
    label: "Compte & sécurité",
    Icon: ShieldCheck,
    faqs: [
      { q: "Comment confirmer mon email ?", a: "Un code est envoyé à l'inscription. Vérifiez vos spams ou cliquez « Renvoyer le code » si besoin." },
      { q: "Mot de passe oublié ?", a: "Sur la page de connexion, cliquez « Mot de passe oublié ». Vous recevrez un lien par email." },
      { q: "Mon compte est-il sécurisé ?", a: "Oui : chiffrement SSL, authentification sécurisée, et règles de sécurité au niveau de la base de données." },
    ],
  },
  {
    key: "paiement",
    label: "Paiement",
    Icon: CreditCard,
    faqs: [
      { q: "Quels sont les tarifs ?", a: "Mariage : 9 900 F (Standard) ou 14 900 F (Premium). Autres événements : 3 900 F ou 6 900 F. Les tarifs incluent la publication et la gestion des invités." },
      { q: "Comment obtenir une facture ?", a: "Après paiement, téléchargez la facture PDF depuis la page « Facturation » de votre profil." },
      { q: "Les paiements sont-ils sécurisés ?", a: "Les transactions sont traitées par des prestataires certifiés. Nous ne stockons jamais les numéros de carte." },
    ],
  },
  {
    key: "mobile",
    label: "Mobile",
    Icon: Smartphone,
    faqs: [
      { q: "MonInvit fonctionne-t-il sur mobile ?", a: "Oui, l'application est responsive et fonctionne sur tous les navigateurs modernes (Chrome, Safari, Samsung Internet, Opera Mini)." },
      { q: "Images qui ne s'affichent pas ?", a: "Les images trop lourdes peuvent poser problème. Notre outil compresse automatiquement. Si le problème persiste, essayez une image plus légère." },
    ],
  },
];

function HelpPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      faqs: cat.faqs.filter(
        (faq) =>
          faq.q.toLowerCase().includes(normalizedQuery) ||
          faq.a.toLowerCase().includes(normalizedQuery),
      ),
    })).filter(
      (cat) => cat.faqs.length > 0 && (activeCategory === null || activeCategory === cat.key),
    );
  }, [normalizedQuery, activeCategory]);

  const totalFaqs = useMemo(
    () => filteredCategories.reduce((sum, cat) => sum + cat.faqs.length, 0),
    [filteredCategories],
  );

  return (
    <div className="min-h-dvh bg-greige font-ui text-encre-900">
      <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
          <Link to="/app/profile" className="flex items-center gap-1.5 text-[13px] text-encre-500 transition hover:text-encre-900">
            <ArrowLeft size={16} strokeWidth={1.75} />
            Profil
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pb-10 pt-6">
        <h1 className="font-titre text-[24px] font-semibold">Aide & FAQ</h1>
        <p className="mt-1 text-[13px] text-encre-500">Retrouvez les réponses aux questions fréquentes.</p>

        {/* Search */}
        <div className="relative mt-5">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-encre-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (ex. : publication, RSVP)…"
            className="w-full rounded-champ border border-encre-200 bg-white py-3 pl-10 pr-4 text-[14px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-encre-400 hover:text-encre-900">
              Effacer
            </button>
          )}
        </div>

        {/* Category pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${activeCategory === null ? "bg-framboise-500 text-white" : "bg-white text-encre-600 ring-1 ring-encre-200 hover:bg-encre-50"}`}
          >
            Tout
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory((p) => (p === cat.key ? null : cat.key))}
              className={`flex items-center gap-1.5 rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${activeCategory === cat.key ? "bg-framboise-500 text-white" : "bg-white text-encre-600 ring-1 ring-encre-200 hover:bg-encre-50"}`}
            >
              <cat.Icon size={12} strokeWidth={2} />
              {cat.label}
            </button>
          ))}
        </div>

        {normalizedQuery && (
          <p className="mt-3 text-[12px] text-encre-400">
            {totalFaqs} résultat{totalFaqs > 1 ? "s" : ""} pour « {query} »
          </p>
        )}

        {/* FAQ sections */}
        <div className="mt-5 space-y-4">
          {filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-carte bg-white px-6 py-12 text-center ring-1 ring-encre-100">
              <div className="grid size-14 place-items-center rounded-full bg-encre-50">
                <HelpCircle className="size-6 text-encre-400" strokeWidth={1.75} />
              </div>
              <p className="font-titre text-[18px] font-semibold">Aucune réponse trouvée</p>
              <p className="max-w-xs text-[13px] text-encre-500">Reformulez votre recherche ou contactez le support.</p>
            </div>
          ) : (
            filteredCategories.map((cat) => (
              <section key={cat.key} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
                <div className="mb-3 flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-full bg-encre-50">
                    <cat.Icon size={16} className="text-encre-600" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-[14px] font-bold">{cat.label}</h2>
                </div>
                <Accordion type="multiple" className="w-full">
                  {cat.faqs.map((faq, index) => (
                    <AccordionItem key={`${cat.key}-${index}`} value={`${cat.key}-${index}`}>
                      <AccordionTrigger className="text-[14px] font-bold text-encre-900">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-[13px] leading-relaxed text-encre-500">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            ))
          )}
        </div>

        {/* Contact CTA */}
        <div className="mt-6 rounded-carte bg-framboise-500 p-5 text-white">
          <h3 className="font-titre text-[18px] font-semibold">Vous ne trouvez pas de réponse ?</h3>
          <p className="mt-1 text-[13px] text-white/80">Notre équipe vous répond sous 24h ouvrées.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/app/support"
              className="flex items-center gap-2 rounded-bouton bg-white px-4 py-2.5 text-[13px] font-extrabold text-framboise-500 transition hover:bg-white/90"
            >
              <MessageCircle size={16} />
              Nous écrire
            </Link>
            <a
              href="https://wa.me/2250700000000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-bouton border border-white/30 px-4 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-white/10"
            >
              <MessageCircle size={16} />
              WhatsApp
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
