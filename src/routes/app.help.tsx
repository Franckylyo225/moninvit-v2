import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  CreditCard,
  HelpCircle,
  Image,
  MessageCircle,
  Music,
  Search,
  Share,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { whatsappSupportUrl } from "@/lib/support-contact";
import { AccountPage, SideTop, SideBottom, Split, SplitMain } from "@/components/app/account-page";
import {
  Card,
  EmptyState,
  Row,
  SectionLabel,
  WhatsAppCard,
  v3Input,
} from "@/components/app/account-ui";
import { Chip } from "@/components/editor/v3/ui";

export const Route = createFileRoute("/app/help")({
  head: () => ({
    meta: [{ title: "Aide — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: HelpPage,
});

const CATEGORIES = [
  {
    key: "creation",
    label: "Création",
    Icon: Sparkles,
    faqs: [
      {
        q: "Comment créer mon invitation ?",
        a: "Depuis « Mes événements », touchez « Créer un nouvel événement », choisissez le type d'événement et renseignez les informations de base. Ouvrez ensuite « Ma page », puis « Modifier », pour personnaliser les textes, les couleurs et les photos.",
      },
      {
        q: "Puis-je modifier le thème et les couleurs ?",
        a: "Oui. Dans « Ma page », touchez « Modifier » : dans l'onglet Style, choisissez un modèle, puis réglez les couleurs et les polices. L'aperçu se met à jour en direct.",
      },
      {
        q: "Quelle taille d'image utiliser ?",
        a: "JPEG ou PNG, en paysage (16:9 ou 4:3), d'au moins 1200 px de large. Le système compresse automatiquement pour un affichage rapide sur mobile.",
      },
      {
        q: "Comment gérer les blocs (histoire, galerie, dress code) ?",
        a: "Dans l'éditeur, l'onglet Sections affiche ou masque chaque bloc. Une ligne « À compléter » ouvre directement son réglage. Vous pouvez aussi toucher un bloc dans l'aperçu pour l'ouvrir.",
      },
    ],
  },
  {
    key: "publication",
    label: "Publication",
    Icon: Image,
    faqs: [
      {
        q: "Comment publier mon invitation ?",
        a: "Dans « Ma page », touchez « Publier ». Choisissez votre offre (Standard ou Premium), réglez le paiement : le lien public est créé aussitôt.",
      },
      {
        q: "L'invitation reste-t-elle modifiable après ?",
        a: "Oui, vous pouvez continuer à modifier le contenu. Les modifications sont appliquées en temps réel sur la page partagée.",
      },
      {
        q: "Puis-je repasser en brouillon ?",
        a: "Oui, le lien public devient inaccessible. Republiez à tout moment pour le réactiver.",
      },
    ],
  },
  {
    key: "partage",
    label: "Partage",
    Icon: Share,
    faqs: [
      {
        q: "Comment partager mon invitation ?",
        a: "Copiez le lien public depuis « Partager ». Envoyez-le par WhatsApp, SMS, e-mail ou sur les réseaux sociaux. Les invités n'ont pas besoin de compte.",
      },
      {
        q: "Comment connaître le nombre de vues ?",
        a: "La page « Statistiques » affiche les vues, confirmations, refus et réponses en attente, en temps réel.",
      },
    ],
  },
  {
    key: "rsvp",
    label: "Invités",
    Icon: Users,
    faqs: [
      {
        q: "Comment ajouter des invités ?",
        a: "Dans l'onglet « Invités », touchez « Ajouter » ou importez un fichier CSV. Renseignez le nom, le téléphone et le nombre de places.",
      },
      {
        q: "Les invités peuvent-ils confirmer en ligne ?",
        a: "Oui, via le formulaire RSVP sur la page publique. Vous recevez une notification et les statistiques se mettent à jour.",
      },
      {
        q: "Comment exporter la liste ?",
        a: "Depuis l'onglet « Invités », touchez « Exporter ». Le fichier contient les noms, les réponses et les numéros.",
      },
    ],
  },
  {
    key: "musique",
    label: "Musique",
    Icon: Music,
    faqs: [
      {
        q: "Comment ajouter une musique d'ambiance ?",
        a: "La musique est proposée pour les mariages. Dans l'éditeur, activez « Musique d'ambiance » et choisissez un morceau. La lecture démarre manuellement sur la page publique.",
      },
    ],
  },
  {
    key: "compte",
    label: "Compte",
    Icon: ShieldCheck,
    faqs: [
      {
        q: "Comment confirmer mon email ?",
        a: "Un code est envoyé à l'inscription. Regardez dans les courriers indésirables, ou touchez « Renvoyer un code ».",
      },
      {
        q: "Mot de passe oublié ?",
        a: "Sur la page de connexion, touchez « Mot de passe oublié ». Vous recevrez un lien par e-mail.",
      },
      {
        q: "Mon compte est-il sécurisé ?",
        a: "Oui : chiffrement SSL, authentification sécurisée, et règles de sécurité au niveau de la base de données.",
      },
    ],
  },
  {
    key: "paiement",
    label: "Paiement",
    Icon: CreditCard,
    faqs: [
      {
        q: "Quels sont les tarifs ?",
        a: "Mariage : 19 500 F (Standard) ou 29 500 F (Premium). Autres événements, entreprise comprise : 4 500 F ou 7 500 F. Les tarifs incluent la publication et la gestion des invités.",
      },
      {
        q: "Comment obtenir une facture ?",
        a: "Après paiement, téléchargez la facture PDF depuis « Facturation et reçus », dans votre profil.",
      },
      {
        q: "Les paiements sont-ils sécurisés ?",
        a: "Les transactions sont traitées par des prestataires certifiés. Nous ne stockons jamais les numéros de carte.",
      },
    ],
  },
  {
    key: "mobile",
    label: "Mobile",
    Icon: Smartphone,
    faqs: [
      {
        q: "MonInvit fonctionne-t-il sur mobile ?",
        a: "Oui, l'application est responsive et fonctionne sur tous les navigateurs modernes (Chrome, Safari, Samsung Internet, Opera Mini).",
      },
      {
        q: "Images qui ne s'affichent pas ?",
        a: "Les images trop lourdes peuvent poser problème. Notre outil compresse automatiquement. Si le problème persiste, essayez une image plus légère.",
      },
    ],
  },
];

function HelpPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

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
    <AccountPage
      title="Aide"
      subtitle="Une question ? Écrivez-nous sur WhatsApp, ou trouvez la réponse ci-dessous."
    >
      <Split>
        <SideTop>
          <div className="mt-5">
            <WhatsAppCard
              href={whatsappSupportUrl(email)}
              title="Écrire sur WhatsApp"
              text="Le plus rapide pour joindre l'équipe MonInvit."
            />
          </div>
        </SideTop>
        <SplitMain>
          <SectionLabel>Questions fréquentes</SectionLabel>
          <div className="relative">
            <Search
              size={19}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-v3-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : publication, invités…"
              aria-label="Rechercher dans l'aide"
              className={`${v3Input} pr-12 pl-11 font-medium [&::-webkit-search-cancel-button]:hidden`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Effacer la recherche"
                className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-pilule text-v3-muted"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
            <Chip active={activeCategory === null} onClick={() => setActiveCategory(null)}>
              Tout
            </Chip>
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.key}
                active={activeCategory === cat.key}
                onClick={() => setActiveCategory((p) => (p === cat.key ? null : cat.key))}
              >
                <cat.Icon size={15} strokeWidth={2} />
                {cat.label}
              </Chip>
            ))}
          </div>

          {normalizedQuery && (
            <p className="mt-3 px-1 text-[13.5px] text-v3-muted" role="status">
              {totalFaqs} résultat{totalFaqs > 1 ? "s" : ""} pour « {query.trim()} »
            </p>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {filteredCategories.length === 0 ? (
              <EmptyState
                icon={<HelpCircle size={26} strokeWidth={1.7} />}
                title="Aucune réponse trouvée"
                text="Reformulez votre recherche, ou posez directement votre question sur WhatsApp."
              />
            ) : (
              filteredCategories.map((cat) => (
                <section
                  key={cat.key}
                  className="overflow-hidden rounded-[22px] border border-v3-border bg-white"
                >
                  <div className="flex items-center gap-3 px-4 pt-4 pb-1">
                    <span className="grid size-9 place-items-center rounded-[12px] bg-v3-bg">
                      <cat.Icon size={17} strokeWidth={1.8} />
                    </span>
                    <h2 className="text-[15px] font-bold">{cat.label}</h2>
                  </div>
                  <div className="[&>*+*]:border-t [&>*+*]:border-v3-border">
                    {cat.faqs.map((faq) => (
                      <details
                        key={faq.q}
                        className="group"
                        open={!!normalizedQuery && totalFaqs <= 3}
                      >
                        <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 px-4 py-3 text-[15px] leading-[1.35] font-semibold [&::-webkit-details-marker]:hidden">
                          <span className="flex-1">{faq.q}</span>
                          <ChevronDown
                            size={18}
                            className="shrink-0 text-v3-muted transition-transform duration-200 group-open:rotate-180"
                          />
                        </summary>
                        <p className="px-4 pb-4 text-[14.5px] leading-[1.55] text-v3-muted">
                          {faq.a}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        </SplitMain>
        <SideBottom>
          <SectionLabel>Toujours bloqué ?</SectionLabel>
          <Card>
            <Row
              icon={<MessageCircle size={18} strokeWidth={1.8} />}
              label="Écrire au support"
              hint="Par message, réponse sous 24 h ouvrées"
              to="/app/support"
            />
          </Card>
        </SideBottom>
      </Split>
    </AccountPage>
  );
}
